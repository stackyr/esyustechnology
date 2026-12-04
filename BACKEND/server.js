import express from 'express';
import { normalizeEmbedImageUrl, deepNormalizeImageUrls } from './utils/imageUtils.js';
import cors from 'cors';
import dotenv from 'dotenv';
import http from 'node:http';
import crypto, { randomUUID } from 'node:crypto';
import { Server as SocketIOServer } from 'socket.io';
import {
  connectMongoDB,
  ensureMongoConnection,
  isMongoConnected,
  getAdminCredentials,
  authenticateAdmin,
  updateAdminCredentials,
  getBrandData,
  updateBrandData,
  getLandingPageData,
  updateLandingPageData,
  getInquiriesData,
  createInquiryData,
  updateInquiryData,
  deleteInquiryData,
  getServicesData,
  createServiceData,
  updateServiceData,
  deleteServiceData,
  getProductsData,
  createProductData,
  updateProductData,
  deleteProductData,
  getFaqsData,
  createFaqData,
  updateFaqData,
  deleteFaqData,
  sanitizePayload,
  getDB
} from './db/mongodb.js';

dotenv.config();

const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');
const server = http.createServer(app);

// Safe URL & Error Helpers
function sanitizeExternalUrl(url) {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return trimmed;
    }
  } catch {}
  return '';
}

function sendSafeError(res, err, fallbackMessage = 'Internal server error', status = 500) {
  console.error('[API ERROR]', err?.message || err);
  const code = err?.statusCode || status;
  const msg = code < 500 ? (err?.message || fallbackMessage) : fallbackMessage;
  return res.status(code).json({ success: false, error: msg });
}

// Lightweight Sliding-Window Rate Limiter (Zero Dependencies)
function createRateLimiter({ windowMs, max, message }) {
  const hits = new Map();
  let lastPrune = Date.now();
  return (req, res, next) => {
    const now = Date.now();
    if (now - lastPrune > windowMs) {
      for (const [k, entry] of hits.entries()) {
        if (now > entry.resetAt) hits.delete(k);
      }
      lastPrune = now;
    }
    const ip = req.ip || req.headers['x-forwarded-for'] || 'unknown';
    let entry = hits.get(ip);
    if (!entry || now > entry.resetAt) {
      entry = { count: 1, resetAt: now + windowMs };
      hits.set(ip, entry);
      return next();
    }
    entry.count += 1;
    if (entry.count > max) {
      return res.status(429).json({
        success: false,
        error: message || 'Too many requests. Please wait a moment and try again.'
      });
    }
    return next();
  };
}

const apiLimiter = createRateLimiter({ windowMs: 60 * 1000, max: 240 });
const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: 'Too many authentication attempts. Please wait 15 minutes and try again.'
});
const inquiryLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 25,
  message: 'Too many inquiry submissions. Please wait a few minutes before submitting again.'
});

// URL Normalizer: Supports both /api/* and /* (critical for Vercel serverless rewrites)
app.use((req, res, next) => {
  if (!req.url.startsWith('/api') && !req.url.startsWith('/socket.io')) {
    req.url = '/api' + (req.url.startsWith('/') ? req.url : '/' + req.url);
  }
  next();
});

// Security Headers & Anti-Cache / Connection Assurance for all API responses
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('X-XSS-Protection', '0');
  next();
});

app.use('/api', apiLimiter, async (req, res, next) => {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.set('Pragma', 'no-cache');
  res.set('Expires', '0');
  try {
    await ensureMongoConnection(3500);
  } catch (e) {
    // continue
  }
  next();
});

const PORT = process.env.PORT || 5000;

// ==========================================
// PRODUCTION-GRADE CORS & ORIGIN MANAGEMENT
// ==========================================
const parseOrigins = () => {
  const list = [];
  if (process.env.CLIENT_URL) list.push(process.env.CLIENT_URL);
  if (process.env.FRONTEND_URL) list.push(process.env.FRONTEND_URL);
  if (process.env.VERCEL_URL) {
    const vUrl = process.env.VERCEL_URL.startsWith('http')
      ? process.env.VERCEL_URL
      : `https://${process.env.VERCEL_URL}`;
    list.push(vUrl);
  }
  if (process.env.ALLOWED_ORIGINS) {
    process.env.ALLOWED_ORIGINS.split(',').forEach(o => list.push(o.trim()));
  }
  return list.map(o => o.trim().replace(/\/+$/, '')).filter(Boolean);
};

const configuredOrigins = parseOrigins();

const corsOptions = {
  origin: (origin, callback) => {
    // 1. Allow non-browser requests (mobile apps, server-to-server, curl, Postman)
    if (!origin) return callback(null, true);

    const cleanOrigin = origin.trim().replace(/\/+$/, '');

    // 2. Exact match in user-configured origins
    if (configuredOrigins.includes(cleanOrigin)) {
      return callback(null, true);
    }

    // 3. Always allow standard localhost development ports
    if (/^http:\/\/(localhost|127\.0\.0\.1|0\.0\.0\.0)(:\d+)?$/.test(cleanOrigin)) {
      return callback(null, true);
    }

    // 4. Automatically allow all Vercel deployment domains (*.vercel.app)
    // This allows production, staging, and every git branch/preview URL to work immediately without manual CORS updates
    try {
      const parsed = new URL(cleanOrigin);
      if (parsed.hostname.endsWith('.vercel.app')) {
        return callback(null, true);
      }
    } catch (e) {}

    // 5. Allow custom production domains defined for Esyus
    if (/^(https?:\/\/)?([a-z0-9-]+\.)*esyustechnology\.com$/i.test(cleanOrigin)) {
      return callback(null, true);
    }

    // 6. If ALLOW_ALL_ORIGINS is explicitly enabled
    if (process.env.ALLOW_ALL_ORIGINS === 'true') {
      return callback(null, true);
    }

    // 7. Reject unknown cross-origin callers
    console.warn(`[CORS] Blocked disallowed origin: ${origin}`);
    return callback(null, false);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS', 'HEAD'],
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'X-Requested-With',
    'Accept',
    'Origin',
    'Cache-Control',
    'Pragma',
    'Expires',
    'If-Modified-Since',
    'If-None-Match',
    'X-CSRF-Token',
    'X-Api-Version'
  ],
  exposedHeaders: ['Content-Range', 'X-Content-Range'],
  maxAge: 86400 // Cache preflight requests for 24 hours
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));
app.use(express.json({ limit: '512kb' }));

// ==========================================
// REAL-TIME WEBSOCKET & SSE LIVE SYNC ENGINE
// ==========================================
const io = new SocketIOServer(server, {
  cors: corsOptions,
  pingTimeout: 30000,
  pingInterval: 15000,
  transports: ['websocket', 'polling']
});

// Real-Time Server-Sent Events (SSE) Client Pool
const sseClients = new Set();

app.get('/api/live-stream', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.flushHeaders();

  sseClients.add(res);
  res.write(`data: ${JSON.stringify({ event: 'connected', time: Date.now() })}\n\n`);

  req.on('close', () => {
    sseClients.delete(res);
  });
});

function broadcastLiveSync(event, payload) {
  try {
    // 1. WebSocket emit to all connected clients
    io.emit(event, payload);
    io.emit('live_sync_update', { event, payload, timestamp: Date.now() });

    // 2. Server-Sent Events broadcast
    const sseMsg = `data: ${JSON.stringify({ event, payload, timestamp: Date.now() })}\n\n`;
    for (const client of sseClients) {
      try {
        client.write(sseMsg);
      } catch (e) {
        sseClients.delete(client);
      }
    }
  } catch (err) {
    console.error('[LIVE SYNC ERROR] Broadcast failed:', err);
  }
}

io.on('connection', (socket) => {
  console.log(`[SOCKET CONNECTED] Client: ${socket.id}`);

  socket.on('disconnect', () => {
    console.log(`[SOCKET DISCONNECTED] Client: ${socket.id}`);
  });

  // Client requests immediate full catalog synchronization
  socket.on('request_sync', async () => {
    try {
      const [brand, landingPage, services, products, faqs] = await Promise.all([
        getBrandData(),
        getLandingPageData(),
        getServicesData(),
        getProductsData(),
        getFaqsData()
      ]);
      socket.emit('sync_all', { brand, landingPage, services, products, faqs });
    } catch (err) {
      console.error('Socket request_sync error:', err);
    }
  });
});

// Initialize MongoDB Connection (MERN Stack)
connectMongoDB();

// Health Check
app.get('/api/health', async (req, res) => {
  await ensureMongoConnection();
  res.json({
    status: 'ok',
    service: 'Esyus MERN Stack Backend API Server',
    stack: 'MongoDB + Express + React + Node.js',
    mongoConnected: isMongoConnected(),
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

// ==========================================
// UNIFIED BOOTSTRAP ENDPOINT (Ultra-Fast 1-Shot Catalog Load)
// ==========================================
app.get('/api/bootstrap', async (req, res) => {
  try {
    await ensureMongoConnection(10000);
    const [brand, landingPage, services, products, faqs] = await Promise.all([
      getBrandData(),
      getLandingPageData(),
      getServicesData(),
      getProductsData(),
      getFaqsData()
    ]);
    res.json({
      success: true,
      data: {
        brand,
        landingPage,
        services,
        products,
        faqs,
        mongoConnected: isMongoConnected()
      }
    });
  } catch (err) {
    console.warn('[Bootstrap Fallback] Serving local DB defaults due to:', err.message);
    const local = getDB();
    res.json({
      success: true,
      data: {
        brand: local.brand,
        landingPage: local.landingPage,
        services: local.services || [],
        products: local.products || [],
        faqs: local.faqs || [],
        mongoConnected: false,
        fallback: true
      }
    });
  }
});

// ==========================================
// 0. ADMIN AUTHENTICATION & SECURITY (HMAC-SHA256 Signed Tokens)
// ==========================================
const TOKEN_SIGNING_SECRET = (() => {
  if (process.env.ADMIN_SECRET && process.env.ADMIN_SECRET.trim().length >= 16) {
    return process.env.ADMIN_SECRET.trim();
  }
  const seed = process.env.MONGODB_URI || 'esyus_runtime_key_material_v1';
  return crypto.createHmac('sha256', 'esyus_server_token_domain_2027').update(seed).digest('hex');
})();

const TOKEN_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

function signAdminToken(username) {
  const payload = Buffer.from(JSON.stringify({
    u: username,
    r: 'Super Administrator',
    iat: Date.now(),
    exp: Date.now() + TOKEN_TTL_MS,
    jti: randomUUID().slice(0, 8)
  })).toString('base64url');
  const sig = crypto.createHmac('sha256', TOKEN_SIGNING_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyAdminToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  if (!payload || !sig) return null;

  try {
    const expected = crypto.createHmac('sha256', TOKEN_SIGNING_SECRET).update(payload).digest('base64url');
    const a = Buffer.from(sig, 'utf8');
    const b = Buffer.from(expected, 'utf8');
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!decoded || decoded.r !== 'Super Administrator' || !decoded.exp || Date.now() > decoded.exp) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

const requireAdminAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;
  const token = (authHeader || '').replace(/^Bearer\s+/i, '').trim();
  const verified = verifyAdminToken(token);

  if (verified) {
    req.admin = verified;
    return next();
  }

  return res.status(401).json({
    success: false,
    error: 'Unauthorized: Valid Admin session token required. Please log in.'
  });
};

// Overview Metrics (Protected)
app.get('/api/overview', requireAdminAuth, async (req, res) => {
  try {
    const inquiries = await getInquiriesData();
    const services = await getServicesData();
    const products = await getProductsData();
    const faqs = await getFaqsData();
    const brand = await getBrandData();

    const newInquiries = inquiries.filter(i => (i.status || 'new') === 'new').length;
    res.json({
      success: true,
      data: {
        totalInquiries: inquiries.length,
        newInquiries,
        inProgressInquiries: inquiries.filter(i => i.status === 'in_progress').length,
        resolvedInquiries: inquiries.filter(i => i.status === 'resolved').length,
        totalServices: services.length,
        totalProducts: products.length,
        totalFaqs: faqs.length,
        brandName: brand?.name || 'Esyus Technology',
        mongoConnected: isMongoConnected()
      }
    });
  } catch (err) {
    return sendSafeError(res, err, 'Failed to fetch overview metrics');
  }
});

app.post('/api/admin/login', authLimiter, async (req, res) => {
  try {
    const { username, password } = req.body || {};
    const admin = await authenticateAdmin(username, password);

    if (admin) {
      const token = signAdminToken(admin.username);
      return res.json({
        success: true,
        message: 'Admin authentication successful',
        token,
        admin
      });
    }

    return res.status(401).json({
      success: false,
      error: 'Invalid admin credentials. Please verify your username and password.'
    });
  } catch (err) {
    return sendSafeError(res, err, 'Authentication service unavailable');
  }
});

// GET current admin credentials & profile
app.get('/api/admin/credentials', requireAdminAuth, async (req, res) => {
  try {
    const admin = await getAdminCredentials();
    if (!admin) {
      return res.status(404).json({ success: false, error: 'Admin profile not found' });
    }
    res.json({
      success: true,
      data: {
        username: admin.username,
        role: 'Super Administrator',
        name: admin.name || 'Sayantan Ghosh',
        email: admin.email || 'admin@esyustechnology.com'
      }
    });
  } catch (err) {
    return sendSafeError(res, err, 'Failed to load admin profile');
  }
});

// PUT update admin credentials (requires current password)
app.put('/api/admin/credentials', requireAdminAuth, authLimiter, async (req, res) => {
  try {
    const { currentPassword, newUsername, newPassword, name, email } = req.body || {};

    if (!currentPassword) {
      return res.status(400).json({
        success: false,
        error: 'Current password is required to change administrator credentials.'
      });
    }

    const updated = await updateAdminCredentials({
      currentPassword,
      newUsername,
      newPassword,
      name,
      email
    });

    const rotatedToken = signAdminToken(updated.username);

    res.json({
      success: true,
      message: 'Admin credentials updated successfully.',
      token: rotatedToken,
      data: updated
    });
  } catch (err) {
    return sendSafeError(res, err, 'Failed to update admin credentials', 400);
  }
});

app.get('/api/admin/verify', (req, res) => {
  const authHeader = req.headers.authorization;
  const token = (authHeader || '').replace(/^Bearer\s+/i, '').trim();
  const verified = verifyAdminToken(token);
  if (verified) {
    return res.json({ success: true, valid: true, username: verified.u, role: verified.r });
  }
  return res.status(401).json({ success: false, valid: false });
});

// ==========================================
// 1. BRAND & COMPANY INFO (MERN MONGOOSE)
// ==========================================
app.get('/api/brand', async (req, res) => {
  try {
    const brand = await getBrandData();
    res.json({ success: true, data: brand });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.put('/api/brand', requireAdminAuth, async (req, res) => {
  try {
    const cleanBody = sanitizePayload(deepNormalizeImageUrls(req.body || {}));
    const updated = await updateBrandData(cleanBody);
    broadcastLiveSync('brand_updated', updated);
    res.json({ success: true, message: 'Brand details updated successfully in MongoDB', data: updated });
  } catch (err) {
    return sendSafeError(res, err, 'Failed to update brand details');
  }
});

// ==========================================
// 1.5. LANDING PAGE & IMAGES (CUSTOMIZE ALL)
// ==========================================
app.get('/api/landing-page', async (req, res) => {
  try {
    const data = await getLandingPageData();
    res.json({ success: true, data });
  } catch (err) {
    return sendSafeError(res, err, 'Failed to fetch landing page data');
  }
});

app.put('/api/landing-page', requireAdminAuth, async (req, res) => {
  try {
    const cleanBody = sanitizePayload(deepNormalizeImageUrls(req.body || {}));
    if (cleanBody?.footer?.logoUrl) {
      cleanBody.footer.logoUrl = sanitizeExternalUrl(cleanBody.footer.logoUrl) || '/logo-horizontal-white.png';
    }
    const updated = await updateLandingPageData(cleanBody);
    broadcastLiveSync('landing_page_updated', updated);
    res.json({ success: true, message: 'Landing page copy & image links updated successfully', data: updated });
  } catch (err) {
    return sendSafeError(res, err, 'Failed to update landing page');
  }
});

// ==========================================
// 2. CONTACT INQUIRIES (MAIN FOCUS - MERN)
// ==========================================
app.get('/api/inquiries', requireAdminAuth, async (req, res) => {
  try {
    const { status, search } = req.query;
    const inquiries = await getInquiriesData({ status, search });
    res.json({
      success: true,
      count: inquiries.length,
      data: inquiries
    });
  } catch (err) {
    return sendSafeError(res, err, 'Failed to fetch inquiries');
  }
});

app.post('/api/inquiries', inquiryLimiter, async (req, res) => {
  try {
    const { name, mobile, email, address, subject, message, type } = req.body || {};

    const cleanName = String(name || '').trim().slice(0, 120);
    const cleanMobile = String(mobile || '').trim().slice(0, 30);
    const cleanEmail = String(email || '').trim().slice(0, 160);
    const cleanAddress = String(address || '').trim().slice(0, 300);
    const cleanSubject = String(subject || 'General Inquiry').trim().slice(0, 200);
    const cleanMessage = String(message || '').trim().slice(0, 3000);

    if (!cleanEmail && !cleanMobile && !cleanName) {
      return res.status(400).json({
        success: false,
        error: 'Please provide at least a contact name, email, or mobile number.'
      });
    }

    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({
        success: false,
        error: 'Please provide a valid email address.'
      });
    }

    const validTypes = ['enquiry', 'subscription', 'feedback', 'general'];
    const resolvedType = validTypes.includes(type)
      ? type
      : (cleanSubject.includes('Subscription') ? 'subscription' : 'enquiry');

    const newInquiry = {
      id: `inq-${Date.now()}-${randomUUID().slice(0, 6)}`,
      name: cleanName || 'Anonymous Visitor',
      mobile: cleanMobile,
      email: cleanEmail,
      address: cleanAddress,
      subject: cleanSubject || 'General Inquiry',
      message: cleanMessage,
      type: resolvedType,
      status: 'new',
      notes: '',
      createdAt: new Date()
    };

    const saved = await createInquiryData(newInquiry);
    console.log(`[INQUIRY REGISTERED] Subject: ${saved.subject}`);
    broadcastLiveSync('inquiry_received', saved);

    res.status(201).json({
      success: true,
      message: 'Inquiry received and registered successfully',
      data: saved
    });
  } catch (err) {
    return sendSafeError(res, err, 'Failed to register inquiry');
  }
});

app.patch('/api/inquiries/:id', requireAdminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body || {};
    const validStatuses = ['new', 'in_progress', 'resolved', 'archived'];
    const patch = {};
    if (status !== undefined) {
      if (!validStatuses.includes(status)) {
        return res.status(400).json({ success: false, error: 'Invalid inquiry status value' });
      }
      patch.status = status;
    }
    if (notes !== undefined) {
      patch.notes = String(notes).slice(0, 2000);
    }

    const updated = await updateInquiryData(id, patch);
    if (!updated) {
      return res.status(404).json({ success: false, error: 'Inquiry not found' });
    }

    broadcastLiveSync('inquiries_updated', updated);

    res.json({
      success: true,
      message: 'Inquiry updated successfully',
      data: updated
    });
  } catch (err) {
    return sendSafeError(res, err, 'Failed to update inquiry');
  }
});

app.delete('/api/inquiries/:id', requireAdminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    await deleteInquiryData(id);
    broadcastLiveSync('inquiries_updated', { id, deleted: true });
    res.json({ success: true, message: 'Inquiry deleted successfully' });
  } catch (err) {
    return sendSafeError(res, err, 'Failed to delete inquiry');
  }
});

// ==========================================
// 3. SERVICES (MERN MONGOOSE)
// ==========================================
app.get('/api/services', async (req, res) => {
  try {
    const services = await getServicesData();
    res.json({ success: true, count: services.length, data: services });
  } catch (err) {
    return sendSafeError(res, err, 'Failed to fetch services');
  }
});

app.post('/api/services', requireAdminAuth, async (req, res) => {
  try {
    const { title, category, shortDesc, fullDesc, badge, iconName, features, techStack, isComingSoon, actionUrl, image } = req.body || {};
    if (!title) {
      return res.status(400).json({ success: false, error: 'Service title is required' });
    }

    const validCategories = ['web', 'desktop', 'android', 'custom'];
    const cleanCategory = (category || 'web').toLowerCase().trim();
    const finalCategory = validCategories.includes(cleanCategory) ? cleanCategory : 'web';

    const id = req.body.id || title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || `srv-${Date.now()}`;
    const newService = {
      id,
      title: String(title).trim(),
      category: finalCategory,
      shortDesc: String(shortDesc || '').trim(),
      fullDesc: String(fullDesc || '').trim(),
      badge: badge || 'Core Service',
      iconName: iconName || 'Globe',
      isComingSoon: Boolean(isComingSoon),
      actionUrl: sanitizeExternalUrl(actionUrl),
      image: sanitizeExternalUrl(normalizeEmbedImageUrl(String(image || '').trim())),
      features: Array.isArray(features) ? features : (typeof features === 'string' ? features.split('\n').filter(Boolean) : []),
      techStack: Array.isArray(techStack) ? techStack : (typeof techStack === 'string' ? techStack.split(',').map(s => s.trim()).filter(Boolean) : [])
    };

    const saved = await createServiceData(newService);
    const allServices = await getServicesData();
    broadcastLiveSync('services_updated', allServices);
    res.status(201).json({ success: true, message: 'Service added successfully', data: saved });
  } catch (err) {
    return sendSafeError(res, err, 'Failed to create service');
  }
});

app.put('/api/services/:id', requireAdminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const body = sanitizePayload(req.body || {});
    const updates = {
      ...body,
      isComingSoon: body.isComingSoon !== undefined ? Boolean(body.isComingSoon) : undefined,
      features: Array.isArray(body.features) ? body.features : (typeof body.features === 'string' ? body.features.split('\n').filter(Boolean) : body.features),
      techStack: Array.isArray(body.techStack) ? body.techStack : (typeof body.techStack === 'string' ? body.techStack.split(',').map(s => s.trim()).filter(Boolean) : body.techStack)
    };
    if (updates.isComingSoon === undefined) delete updates.isComingSoon;
    if (updates.actionUrl !== undefined) updates.actionUrl = sanitizeExternalUrl(updates.actionUrl);
    if (updates.logo) updates.logo = sanitizeExternalUrl(normalizeEmbedImageUrl(updates.logo));
    if (updates.image) updates.image = sanitizeExternalUrl(normalizeEmbedImageUrl(updates.image));
    const updated = await updateServiceData(id, updates);
    if (!updated) return res.status(404).json({ success: false, error: 'Service not found' });
    const allServices = await getServicesData();
    broadcastLiveSync('services_updated', allServices);
    res.json({ success: true, message: 'Service updated successfully', data: updated });
  } catch (err) {
    return sendSafeError(res, err, 'Failed to update service');
  }
});

app.delete('/api/services/:id', requireAdminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    await deleteServiceData(id);
    const allServices = await getServicesData();
    broadcastLiveSync('services_updated', allServices);
    res.json({ success: true, message: 'Service deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ==========================================
// 4. PRODUCTS & SPECS (MERN MONGOOSE)
// ==========================================
app.get('/api/products', async (req, res) => {
  try {
    const products = await getProductsData();
    res.json({ success: true, count: products.length, data: products });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/products', requireAdminAuth, async (req, res) => {
  try {
    const {
      name, category, platform, version, size, tagline, description,
      highlights, chips, downloadFile, downloadUrl, isComingSoon,
      badge, isFeatured, accentColor, logo, image
    } = req.body;
    if (!name) {
      return res.status(400).json({ success: false, error: 'Product name is required' });
    }

    const id = req.body.id || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || `prod-${Date.now()}`;
    const newProduct = {
      id,
      name: name.trim(),
      category: (category || 'Desktop Billing').trim(),
      platform: (platform || 'Windows 10 / 11').trim(),
      version: (version || 'v1.0.0').trim(),
      size: (size || '25.0 MB').trim(),
      isFeatured: !!isFeatured,
      tagline: (tagline || '').trim(),
      description: (description || '').trim(),
      highlights: Array.isArray(highlights) ? highlights : (typeof highlights === 'string' ? highlights.split('\n').filter(Boolean) : []),
      chips: Array.isArray(chips) ? chips : (typeof chips === 'string' ? chips.split(',').map(s => s.trim()).filter(Boolean) : []),
      downloadFile: (() => {
        const isAndroid = (platform || '').toLowerCase().includes('android');
        let f = (downloadFile || '').trim();
        if (isAndroid && f.toLowerCase().endsWith('.exe')) f = f.replace(/\.exe$/i, '.apk');
        if (!f) f = isAndroid ? `${name.replace(/\s+/g, '')}.apk` : `${name.replace(/\s+/g, '')}-Setup.exe`;
        return f;
      })(),
      downloadUrl: sanitizeExternalUrl(downloadUrl),
      isComingSoon: isComingSoon !== undefined ? Boolean(isComingSoon) : true,
      accentColor: accentColor || 'from-blue-600 to-indigo-700',
      badge: badge || 'Desktop App',
      logo: sanitizeExternalUrl(normalizeEmbedImageUrl(String(logo || '').trim())),
      image: sanitizeExternalUrl(normalizeEmbedImageUrl(String(image || '').trim()))
    };

    const saved = await createProductData(newProduct);
    const allProducts = await getProductsData();
    broadcastLiveSync('products_updated', allProducts);
    res.status(201).json({ success: true, message: 'Product added successfully', data: saved });
  } catch (err) {
    return sendSafeError(res, err, 'Failed to create product');
  }
});

app.put('/api/products/:id', requireAdminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const body = sanitizePayload(req.body || {});
    const updates = {
      ...body,
      highlights: Array.isArray(body.highlights) ? body.highlights : (typeof body.highlights === 'string' ? body.highlights.split('\n').filter(Boolean) : body.highlights),
      chips: Array.isArray(body.chips) ? body.chips : (typeof body.chips === 'string' ? body.chips.split(',').map(s => s.trim()).filter(Boolean) : body.chips),
      isComingSoon: body.isComingSoon !== undefined ? Boolean(body.isComingSoon) : undefined
    };
    if (updates.isComingSoon === undefined) delete updates.isComingSoon;
    if (updates.downloadUrl !== undefined) updates.downloadUrl = sanitizeExternalUrl(updates.downloadUrl);
    if (updates.logo) updates.logo = sanitizeExternalUrl(normalizeEmbedImageUrl(updates.logo));
    if (updates.image) updates.image = sanitizeExternalUrl(normalizeEmbedImageUrl(updates.image));
    if (updates.platform && updates.downloadFile) {
      const isAndroid = updates.platform.toLowerCase().includes('android');
      if (isAndroid && updates.downloadFile.toLowerCase().endsWith('.exe')) {
        updates.downloadFile = updates.downloadFile.replace(/\.exe$/i, '.apk');
      }
    }
    const updated = await updateProductData(id, updates);
    if (!updated) return res.status(404).json({ success: false, error: 'Product not found' });
    const allProducts = await getProductsData();
    broadcastLiveSync('products_updated', allProducts);
    res.json({ success: true, message: 'Product updated successfully', data: updated });
  } catch (err) {
    return sendSafeError(res, err, 'Failed to update product');
  }
});

app.delete('/api/products/:id', requireAdminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    await deleteProductData(id);
    const allProducts = await getProductsData();
    broadcastLiveSync('products_updated', allProducts);
    res.json({ success: true, message: 'Product deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ==========================================
// 5. FAQS (MERN MONGOOSE)
// ==========================================
app.get('/api/faqs', async (req, res) => {
  try {
    const faqs = await getFaqsData();
    res.json({ success: true, count: faqs.length, data: faqs });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/faqs', requireAdminAuth, async (req, res) => {
  try {
    const { q, a } = req.body;
    if (!q || !a) {
      return res.status(400).json({ success: false, error: 'Both Question and Answer are required' });
    }

    const newFaq = {
      id: `faq-${Date.now()}`,
      q: q.trim(),
      a: a.trim()
    };

    const saved = await createFaqData(newFaq);
    const allFaqs = await getFaqsData();
    broadcastLiveSync('faqs_updated', allFaqs);
    res.status(201).json({ success: true, message: 'FAQ added successfully', data: saved });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.put('/api/faqs/:id', requireAdminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { q, a } = req.body;
    const updated = await updateFaqData(id, { q, a });
    if (!updated) return res.status(404).json({ success: false, error: 'FAQ not found' });
    const allFaqs = await getFaqsData();
    broadcastLiveSync('faqs_updated', allFaqs);
    res.json({ success: true, message: 'FAQ updated successfully', data: updated });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.delete('/api/faqs/:id', requireAdminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    await deleteFaqData(id);
    const allFaqs = await getFaqsData();
    broadcastLiveSync('faqs_updated', allFaqs);
    res.json({ success: true, message: 'FAQ deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ==========================================
// 6. SYSTEM RESET & EXPORT
// ==========================================
app.post('/api/reset', requireAdminAuth, (req, res) => {
  return res.status(403).json({
    success: false,
    error: 'Database reset endpoint is disabled to protect live production data.'
  });
});

const isDirectRun = process.argv[1] && (
  process.argv[1].endsWith('server.js') ||
  process.argv[1].endsWith('dev.js')
);

if (!process.env.VERCEL && isDirectRun) {
  server.listen(PORT, () => {
    console.log(`=======================================================`);
    console.log(` Esyus MERN Stack Real-Time API Server running at http://localhost:${PORT}`);
    console.log(` Database: MongoDB Mongoose (/models) + Express + Node.js`);
    console.log(` WebSockets: Socket.io Real-Time Engine Active`);
    console.log(` REST API Base: http://localhost:${PORT}/api`);
    console.log(` Health Check: http://localhost:${PORT}/api/health`);
    console.log(`=======================================================`);
  });
}

export { app, server, io, broadcastLiveSync };
export default app;
