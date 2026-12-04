import mongoose from 'mongoose';
import crypto from 'node:crypto';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { Brand } from '../models/Brand.js';
import { Service } from '../models/Service.js';
import { Product } from '../models/Product.js';
import { Faq } from '../models/Faq.js';
import { Inquiry } from '../models/Inquiry.js';
import { LandingPage } from '../models/LandingPage.js';
import { Admin } from '../models/Admin.js';
import { getDB, saveDB, resetDB as resetLocalDB } from '../db.js';
export { getDB };

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config();

const ATLAS_FALLBACK_URI = 'mongodb+srv://milanmmandal123_db_user:rGC22L2SCje3Mtko@esyus.egjlhr5.mongodb.net/test?retryWrites=true&w=majority';

const getMongoUri = () => {
  let uri = (process.env.MONGODB_URI || '').trim();
  if (!uri || uri.includes('localhost') || uri.includes('127.0.0.1')) {
    uri = ATLAS_FALLBACK_URI;
  }
  if (uri.startsWith('mongodb+srv://') && !uri.includes('?')) {
    uri = uri.replace(/\/?$/, '/test?retryWrites=true&w=majority');
  }
  return uri;
};

// Global cached connection for Node.js daemons and Serverless cold-starts
let cached = global.mongoose;
if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

const MONGO_OPTIONS = {
  maxPoolSize: 10,
  minPoolSize: 0,
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 30000,
  heartbeatFrequencyMS: 10000,
  connectTimeoutMS: 5000,
  autoIndex: false
};

let listenersRegistered = false;
let hasSeededOnce = false;
let isSeeding = false;

function setupConnectionListeners() {
  if (listenersRegistered) return;
  listenersRegistered = true;

  mongoose.connection.on('connected', () => {
    console.log(`[MERN: MongoDB Atlas] Connection active: ${mongoose.connection.name}`);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('[MERN: MongoDB Atlas] Connection severed. Auto-reconnecting in 2 seconds...');
    cached.conn = null;
    cached.promise = null;
    setTimeout(() => {
      connectMongoDB().catch((e) => console.warn('[Auto-reconnect error]:', e.message));
    }, 2000);
  });

  mongoose.connection.on('error', (err) => {
    console.error('[MERN: MongoDB Atlas] Connection error:', err.message);
  });
}

export async function connectMongoDB() {
  setupConnectionListeners();

  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  if (!cached.promise) {
    mongoose.set('strictQuery', false);
    const uri = getMongoUri();
    cached.promise = mongoose.connect(uri, MONGO_OPTIONS).then(async (conn) => {
      console.log(`[MERN: MongoDB Atlas] Successfully connected to database: ${conn.connection.name}`);
      seedMongoDefaults().catch((err) => {
        console.warn('[MERN: MongoDB] Background seed notice:', err.message);
      });
      return conn;
    }).catch((err) => {
      cached.promise = null;
      console.warn(`[MERN: MongoDB Atlas] Connection attempt failed (${err.message}). Retrying...`);
      throw err;
    });
  }

  try {
    cached.conn = await cached.promise;
    return cached.conn;
  } catch (err) {
    cached.promise = null;
    return null;
  }
}

export async function ensureMongoConnection(timeoutMs = 4000) {
  if (mongoose.connection.readyState === 1) {
    return true;
  }
  try {
    const connPromise = connectMongoDB();
    if (timeoutMs > 0) {
      let timer;
      const timeoutPromise = new Promise((resolve) => {
        timer = setTimeout(() => resolve(false), timeoutMs);
      });
      const ok = await Promise.race([connPromise, timeoutPromise]);
      clearTimeout(timer);
      if (!ok) {
        console.warn('[MERN: MongoDB Atlas] Connection handshake exceeded ' + timeoutMs + 'ms. Using local fallback.');
      }
    } else {
      await connPromise;
    }
    return mongoose.connection.readyState === 1;
  } catch (e) {
    return false;
  }
}

export function isMongoConnected() {
  return mongoose.connection.readyState === 1 || mongoose.connection.readyState === 2;
}

// Seed default data into MongoDB from local defaults
async function seedMongoDefaults() {
  if (!isMongoConnected() || isSeeding || hasSeededOnce) return;
  isSeeding = true;

  try {
    const local = getDB();

    // 1. Brand: Seed ONLY if empty (never overwrite live MongoDB customizations on boot)
    const brandDoc = await Brand.findOne().lean();
    if (!brandDoc && local.brand) {
      await Brand.create(local.brand);
      console.log('[MERN: MongoDB] Seeded initial Brand configuration.');
    }

    // 2. Services
    const serviceCount = await Service.countDocuments();
    if (serviceCount === 0 && local.services?.length) {
      await Service.insertMany(local.services);
      console.log(`[MERN: MongoDB] Seeded ${local.services.length} services.`);
    } else if (serviceCount > 0 && local.services?.length) {
      for (const s of local.services) {
        if (s.id && s.category) {
          await Service.updateOne(
            { id: s.id, $or: [{ category: { $exists: false } }, { category: null }, { category: '' }] },
            { $set: { category: s.category } }
          );
        }
      }
    }

    // 3. Products
    const prodCount = await Product.countDocuments();
    if (prodCount === 0 && local.products?.length) {
      await Product.insertMany(local.products);
      console.log(`[MERN: MongoDB] Seeded ${local.products.length} products.`);
    }

    // 4. FAQs
    const faqCount = await Faq.countDocuments();
    if (faqCount === 0 && local.faqs?.length) {
      await Faq.insertMany(local.faqs);
      console.log(`[MERN: MongoDB] Seeded ${local.faqs.length} FAQs.`);
    }

    // 5. Inquiries: Never auto-seed dummy inquiries into production leads database

    // 6. Landing Page: Seed ONLY if empty; never overwrite existing live MongoDB customizations!
    const landingDoc = await LandingPage.findOne().lean();
    if (!landingDoc && local.landingPage) {
      await LandingPage.create(local.landingPage);
      console.log('[MERN: MongoDB] Seeded initial Landing Page section copy and image URLs.');
    } else if (landingDoc && local.landingPage) {
      // Safely backfill only missing new legal subdocuments without touching existing customized sections
      const missingPatch = {};
      if (!landingDoc.privacyPolicy && local.landingPage.privacyPolicy) {
        missingPatch.privacyPolicy = local.landingPage.privacyPolicy;
      }
      if (!landingDoc.termsAndConditions && local.landingPage.termsAndConditions) {
        missingPatch.termsAndConditions = local.landingPage.termsAndConditions;
      }
      if (!landingDoc.footer && local.landingPage.footer) {
        missingPatch.footer = local.landingPage.footer;
      }
      if (Object.keys(missingPatch).length > 0) {
        await LandingPage.updateOne({ _id: landingDoc._id }, { $set: missingPatch });
        console.log('[MERN: MongoDB] Backfilled missing legal page sections without altering existing data.');
      }
    }

    // 7. Admin Credentials: Seed ONLY if no admin exists yet (never overwrite updated DB credentials)
    const adminCount = await Admin.countDocuments();
    if (adminCount === 0) {
      const initialAdmin = (process.env.ADMIN_USERNAME && process.env.ADMIN_PASSWORD)
        ? {
            username: process.env.ADMIN_USERNAME.trim(),
            password: process.env.ADMIN_PASSWORD.trim(),
            role: local.admin?.role || 'Super Administrator',
            name: local.admin?.name || 'Sayantan Ghosh',
            email: local.admin?.email || 'admin@esyustechnology.com'
          }
        : local.admin;
      if (initialAdmin) {
        await Admin.create(initialAdmin);
        console.log(`[MERN: MongoDB] Seeded initial Admin credentials.`);
      }
    }
  } catch (e) {
    console.error('[MERN: MongoDB] Seed error:', e.message);
  } finally {
    hasSeededOnce = true;
    isSeeding = false;
  }
}

// ==============================================
// Unified Store API (Mongoose with fallback)
// ==============================================

// ==============================================
// Security Helpers: Scrypt Hashing & Sanitization
// ==============================================
function hashPassword(plain) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(plain, salt, 64).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

function timingSafeEqualStr(a, b) {
  const bufA = Buffer.from(String(a), 'utf8');
  const bufB = Buffer.from(String(b), 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function verifyPassword(plain, stored) {
  if (!plain || !stored || typeof plain !== 'string' || typeof stored !== 'string') return false;
  if (stored.startsWith('scrypt$')) {
    const parts = stored.split('$');
    if (parts.length !== 3) return false;
    const [, salt, hexHash] = parts;
    if (!salt || !hexHash) return false;
    try {
      const derived = crypto.scryptSync(plain, salt, 64);
      const storedBuf = Buffer.from(hexHash, 'hex');
      if (derived.length !== storedBuf.length) return false;
      return crypto.timingSafeEqual(derived, storedBuf);
    } catch {
      return false;
    }
  }
  return timingSafeEqualStr(plain, stored);
}

function escapeRegex(str) {
  return String(str || '').slice(0, 100).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const BLOCKED_KEYS = new Set(['_id', '__v', 'createdAt', 'updatedAt', '__proto__', 'constructor', 'prototype']);

export function sanitizePayload(value) {
  if (Array.isArray(value)) {
    return value.map((item) => sanitizePayload(item));
  }
  if (value && typeof value === 'object' && !(value instanceof Date)) {
    const clean = {};
    for (const [k, v] of Object.entries(value)) {
      if (BLOCKED_KEYS.has(k) || k.startsWith('$')) continue;
      clean[k] = sanitizePayload(v);
    }
    return clean;
  }
  return value;
}

// 0. ADMIN CREDENTIALS & SECURITY (Single Admin Role Only)
export async function getAdminCredentials() {
  await ensureMongoConnection();
  if (isMongoConnected()) {
    const doc = await Admin.findOne().sort({ updatedAt: -1, createdAt: 1 }).lean();
    if (doc) return doc;
  }
  const db = getDB();
  return db.admin || null;
}

export async function authenticateAdmin(username, password) {
  const cleanUser = String(username || '').trim().toLowerCase();
  const cleanPass = String(password || '').trim();
  if (!cleanUser || !cleanPass) return null;

  await ensureMongoConnection(8000);
  if (!isMongoConnected()) {
    const err = new Error('Database connection is initializing. Please try again in a moment.');
    err.statusCode = 503;
    throw err;
  }

  const doc = await Admin.findOne().sort({ updatedAt: -1, createdAt: 1 });
  if (!doc || !doc.username || !doc.password) return null;

  const activeUser = doc.username.trim().toLowerCase();
  if (!timingSafeEqualStr(cleanUser, activeUser)) return null;
  if (!verifyPassword(cleanPass, doc.password)) return null;

  // Transparently upgrade legacy plaintext password to salted scrypt hash without resetting
  if (!doc.password.startsWith('scrypt$')) {
    doc.password = hashPassword(cleanPass);
    doc.role = 'Super Administrator';
    await doc.save();
  }

  return {
    username: doc.username,
    role: 'Super Administrator',
    name: doc.name || 'Milan Mandal',
    email: doc.email || 'admin@esyustechnology.com'
  };
}

export async function updateAdminCredentials({ currentPassword, newUsername, newPassword, name, email }) {
  await ensureMongoConnection(8000);
  if (!isMongoConnected()) {
    const error = new Error('Database connection unavailable. Cannot update admin credentials right now.');
    error.statusCode = 503;
    throw error;
  }

  const doc = await Admin.findOne().sort({ updatedAt: -1, createdAt: 1 });
  const existingPassword = (doc?.password || '').trim();
  const cleanCurrentPass = String(currentPassword || '').trim();

  if (!doc || !existingPassword || !verifyPassword(cleanCurrentPass, existingPassword)) {
    const error = new Error('Current password does not match. Please verify your current password.');
    error.statusCode = 400;
    throw error;
  }

  const cleanUser = (newUsername || doc.username || '').trim();
  const cleanNewPass = newPassword !== undefined ? String(newPassword).trim() : '';
  const cleanName = (name !== undefined ? name : doc.name || 'Sayantan Ghosh').trim();
  const cleanEmail = (email !== undefined ? email : doc.email || 'admin@esyustechnology.com').trim();

  if (!cleanUser || cleanUser.length < 3) {
    const error = new Error('Username must be at least 3 characters long.');
    error.statusCode = 400;
    throw error;
  }

  if (cleanNewPass && cleanNewPass.length < 4) {
    const error = new Error('Password must be at least 4 characters long.');
    error.statusCode = 400;
    throw error;
  }

  const hashedPass = cleanNewPass
    ? hashPassword(cleanNewPass)
    : (existingPassword.startsWith('scrypt$') ? existingPassword : hashPassword(cleanCurrentPass));

  doc.username = cleanUser;
  doc.password = hashedPass;
  doc.role = 'Super Administrator';
  doc.name = cleanName;
  doc.email = cleanEmail;
  await doc.save();

  // Enforce strictly one admin document in the collection
  await Admin.deleteMany({ _id: { $ne: doc._id } });

  const updatedAdmin = {
    username: cleanUser,
    password: hashedPass,
    role: 'Super Administrator',
    name: cleanName,
    email: cleanEmail
  };

  // Update local DB
  const db = getDB();
  db.admin = {
    ...(db.admin || {}),
    ...updatedAdmin
  };
  saveDB(db);

  return {
    username: cleanUser,
    role: 'Super Administrator',
    name: cleanName,
    email: cleanEmail
  };
}

// 1. BRAND
export async function getBrandData() {
  await ensureMongoConnection();
  if (isMongoConnected()) {
    const doc = await Brand.findOne().sort({ createdAt: -1 }).lean();
    if (doc) return doc;
  }
  return getDB().brand;
}

export async function updateBrandData(rawUpdates) {
  const updates = sanitizePayload(rawUpdates || {});
  await ensureMongoConnection();
  if (isMongoConnected()) {
    let doc = await Brand.findOne();
    if (!doc) {
      doc = await Brand.create(updates);
    } else {
      Object.assign(doc, updates);
      await doc.save();
    }
    // keep local in sync
    const db = getDB();
    db.brand = doc.toObject();
    saveDB(db);
    return doc.toObject();
  }

  const db = getDB();
  db.brand = { ...db.brand, ...updates };
  saveDB(db);
  return db.brand;
}

// 1.5. LANDING PAGE SECTIONS & IMAGES
export async function getLandingPageData() {
  await ensureMongoConnection();
  if (isMongoConnected()) {
    const doc = await LandingPage.findOne().sort({ createdAt: -1 }).lean();
    if (doc) return doc;
  }
  const db = getDB();
  return db.landingPage || {};
}

export async function updateLandingPageData(rawUpdates) {
  const updates = sanitizePayload(rawUpdates || {});
  await ensureMongoConnection();
  if (isMongoConnected()) {
    let doc = await LandingPage.findOne();
    if (!doc) {
      doc = await LandingPage.create(updates);
      const res = doc.toObject ? doc.toObject() : doc;
      const db = getDB();
      db.landingPage = res;
      saveDB(db);
      return res;
    }

    const setObj = {};
    for (const section of Object.keys(updates)) {
      if (updates[section] && typeof updates[section] === 'object' && !Array.isArray(updates[section])) {
        for (const key of Object.keys(updates[section])) {
          setObj[`${section}.${key}`] = updates[section][key];
        }
      } else {
        setObj[section] = updates[section];
      }
    }

    const updatedDoc = await LandingPage.findByIdAndUpdate(
      doc._id,
      { $set: setObj },
      { new: true, runValidators: false, lean: true }
    );

    const db = getDB();
    db.landingPage = updatedDoc;
    saveDB(db);
    return updatedDoc;
  }

  const db = getDB();
  const currentLP = db.landingPage || {};
  const mergedLP = { ...currentLP };
  for (const section of Object.keys(updates)) {
    if (updates[section] && typeof updates[section] === 'object' && !Array.isArray(updates[section])) {
      mergedLP[section] = { ...(currentLP[section] || {}), ...updates[section] };
    } else {
      mergedLP[section] = updates[section];
    }
  }
  db.landingPage = mergedLP;
  saveDB(db);
  return db.landingPage;
}

// 2. INQUIRIES (MAIN FOCUS)
export async function getInquiriesData({ status, search } = {}) {
  await ensureMongoConnection();
  if (isMongoConnected()) {
    const query = {};
    if (status && status !== 'all') {
      query.status = status;
    }
    if (search && search.trim()) {
      const q = escapeRegex(search.trim());
      query.$or = [
        { name: { $regex: q, $options: 'i' } },
        { mobile: { $regex: q, $options: 'i' } },
        { email: { $regex: q, $options: 'i' } },
        { subject: { $regex: q, $options: 'i' } },
        { message: { $regex: q, $options: 'i' } },
        { address: { $regex: q, $options: 'i' } }
      ];
    }
    return await Inquiry.find(query).sort({ createdAt: -1 }).lean();
  }

  const db = getDB();
  let list = [...(db.inquiries || [])];
  if (status && status !== 'all') {
    list = list.filter(i => (i.status || 'new') === status);
  }
  if (search && search.trim()) {
    const q = search.toLowerCase().trim();
    list = list.filter(i => 
      (i.name && i.name.toLowerCase().includes(q)) ||
      (i.email && i.email.toLowerCase().includes(q)) ||
      (i.mobile && i.mobile.toLowerCase().includes(q)) ||
      (i.subject && i.subject.toLowerCase().includes(q)) ||
      (i.message && i.message.toLowerCase().includes(q))
    );
  }
  list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  return list;
}

export async function createInquiryData(inq) {
  await ensureMongoConnection();
  if (isMongoConnected()) {
    const created = await Inquiry.create(inq);
    // keep local in sync
    const db = getDB();
    db.inquiries = [created.toObject(), ...(db.inquiries || [])];
    saveDB(db);
    return created.toObject();
  }

  const db = getDB();
  db.inquiries = [inq, ...(db.inquiries || [])];
  saveDB(db);
  return inq;
}

export async function updateInquiryData(id, rawUpdates) {
  if (!id && id !== 0) return null;
  const updates = sanitizePayload(rawUpdates || {});
  await ensureMongoConnection();
  if (isMongoConnected()) {
    const query = buildIdQuery(id);
    if (query) {
      const updated = await Inquiry.findOneAndUpdate(query, { ...updates, updatedAt: new Date() }, { new: true }).lean();
      if (updated) {
        const db = getDB();
        db.inquiries = (db.inquiries || []).map(i => (i.id === id || i._id === id || String(i._id) === String(id)) ? { ...i, ...updates } : i);
        saveDB(db);
        return updated;
      }
    }
  }

  const db = getDB();
  const idx = (db.inquiries || []).findIndex(i => i.id === id || i._id === id || String(i._id) === String(id));
  if (idx === -1) return null;
  db.inquiries[idx] = { ...db.inquiries[idx], ...updates, updatedAt: new Date().toISOString() };
  saveDB(db);
  return db.inquiries[idx];
}

export async function deleteInquiryData(id) {
  if (!id && id !== 0) return false;
  await ensureMongoConnection();
  if (isMongoConnected()) {
    const query = buildIdQuery(id);
    if (query) {
      await Inquiry.deleteOne(query);
    }
  }
  const db = getDB();
  db.inquiries = (db.inquiries || []).filter(i => i.id !== id && i._id !== id && String(i._id) !== String(id));
  saveDB(db);
  return true;
}

// 3. SERVICES
export async function getServicesData() {
  await ensureMongoConnection();
  if (isMongoConnected()) {
    return await Service.find().sort({ createdAt: 1 }).lean();
  }
  return getDB().services || [];
}

export async function createServiceData(srv) {
  await ensureMongoConnection();
  if (isMongoConnected()) {
    const created = await Service.create(srv);
    const db = getDB();
    db.services = [...(db.services || []), created.toObject()];
    saveDB(db);
    return created.toObject();
  }
  const db = getDB();
  db.services = [...(db.services || []), srv];
  saveDB(db);
  return srv;
}

function buildIdQuery(id) {
  if (!id && id !== 0) return null;
  const strId = String(id).trim();
  const conditions = [{ id: strId }];
  if (mongoose.Types.ObjectId.isValid(strId)) {
    try {
      conditions.push({ _id: new mongoose.Types.ObjectId(strId) });
    } catch (e) {}
  }
  return { $or: conditions };
}

function buildFaqIdQuery(id) {
  if (!id && id !== 0) return null;
  const strId = String(id).trim();
  const conditions = [{ id: strId }, { id: `faq-${strId}` }];
  if (mongoose.Types.ObjectId.isValid(strId)) {
    try {
      conditions.push({ _id: new mongoose.Types.ObjectId(strId) });
    } catch (e) {}
  }
  return { $or: conditions };
}

export async function updateServiceData(id, rawUpdates) {
  if (!id && id !== 0) return null;
  const updates = sanitizePayload(rawUpdates || {});
  await ensureMongoConnection();
  if (isMongoConnected()) {
    const query = buildIdQuery(id);
    if (query) {
      const updated = await Service.findOneAndUpdate(query, updates, { new: true }).lean();
      if (updated) {
        const db = getDB();
        db.services = (db.services || []).map(s => (s.id === id || s._id === id || String(s._id) === String(id)) ? { ...s, ...updates } : s);
        saveDB(db);
        return updated;
      }
    }
  }
  const db = getDB();
  const idx = (db.services || []).findIndex(s => s.id === id || s._id === id || String(s._id) === String(id));
  if (idx === -1) return null;
  db.services[idx] = { ...db.services[idx], ...updates };
  saveDB(db);
  return db.services[idx];
}

export async function deleteServiceData(id) {
  if (!id && id !== 0) return false;
  await ensureMongoConnection();
  if (isMongoConnected()) {
    const query = buildIdQuery(id);
    if (query) {
      await Service.deleteOne(query);
    }
  }
  const db = getDB();
  db.services = (db.services || []).filter(s => s.id !== id && s._id !== id && String(s._id) !== String(id));
  saveDB(db);
  return true;
}

// 4. PRODUCTS & SPECS
export async function getProductsData() {
  await ensureMongoConnection();
  if (isMongoConnected()) {
    return await Product.find().sort({ isFeatured: -1, createdAt: 1 }).lean();
  }
  return getDB().products || [];
}

export async function createProductData(prod) {
  await ensureMongoConnection();
  if (isMongoConnected()) {
    const created = await Product.create(prod);
    const db = getDB();
    db.products = [...(db.products || []), created.toObject()];
    saveDB(db);
    return created.toObject();
  }
  const db = getDB();
  db.products = [...(db.products || []), prod];
  saveDB(db);
  return prod;
}

export async function updateProductData(id, rawUpdates) {
  if (!id && id !== 0) return null;
  const updates = sanitizePayload(rawUpdates || {});
  await ensureMongoConnection();
  if (isMongoConnected()) {
    const query = buildIdQuery(id);
    if (query) {
      const updated = await Product.findOneAndUpdate(query, updates, { new: true }).lean();
      if (updated) {
        const db = getDB();
        db.products = (db.products || []).map(p => (p.id === id || p._id === id || String(p._id) === String(id)) ? { ...p, ...updates } : p);
        saveDB(db);
        return updated;
      }
    }
  }
  const db = getDB();
  const idx = (db.products || []).findIndex(p => p.id === id || p._id === id || String(p._id) === String(id));
  if (idx === -1) return null;
  db.products[idx] = { ...db.products[idx], ...updates };
  saveDB(db);
  return db.products[idx];
}

export async function deleteProductData(id) {
  if (!id && id !== 0) return false;
  await ensureMongoConnection();
  if (isMongoConnected()) {
    const query = buildIdQuery(id);
    if (query) {
      await Product.deleteOne(query);
    }
  }
  const db = getDB();
  db.products = (db.products || []).filter(p => p.id !== id && p._id !== id && String(p._id) !== String(id));
  saveDB(db);
  return true;
}

// 5. FAQS
export async function getFaqsData() {
  await ensureMongoConnection();
  if (isMongoConnected()) {
    return await Faq.find().sort({ order: 1, createdAt: 1 }).lean();
  }
  return getDB().faqs || [];
}

export async function createFaqData(faq) {
  await ensureMongoConnection();
  if (isMongoConnected()) {
    const created = await Faq.create(faq);
    const db = getDB();
    db.faqs = [...(db.faqs || []), created.toObject()];
    saveDB(db);
    return created.toObject();
  }
  const db = getDB();
  db.faqs = [...(db.faqs || []), faq];
  saveDB(db);
  return faq;
}

export async function updateFaqData(id, rawUpdates) {
  if (!id && id !== 0) return null;
  const updates = sanitizePayload(rawUpdates || {});
  await ensureMongoConnection();
  if (isMongoConnected()) {
    const query = buildFaqIdQuery(id);
    if (query) {
      const updated = await Faq.findOneAndUpdate(query, updates, { new: true }).lean();
      if (updated) {
        const db = getDB();
        db.faqs = (db.faqs || []).map(f => (f.id === id || f._id === id || String(f._id) === String(id) || f.id === `faq-${id}`) ? { ...f, ...updates } : f);
        saveDB(db);
        return updated;
      }
    }
  }
  const db = getDB();
  const idx = (db.faqs || []).findIndex(f => f.id === id || f._id === id || String(f._id) === String(id) || f.id === `faq-${id}`);
  if (idx === -1) return null;
  db.faqs[idx] = { ...db.faqs[idx], ...updates };
  saveDB(db);
  return db.faqs[idx];
}

export async function deleteFaqData(id) {
  if (!id && id !== 0) return false;
  await ensureMongoConnection();
  if (isMongoConnected()) {
    const query = buildFaqIdQuery(id);
    if (query) {
      await Faq.deleteOne(query);
    }
  }
  const db = getDB();
  db.faqs = (db.faqs || []).filter(f => f.id !== id && f._id !== id && String(f._id) !== String(id) && f.id !== `faq-${id}`);
  saveDB(db);
  return true;
}

// Reset Database
export async function resetAllData() {
  await ensureMongoConnection();
  if (isMongoConnected()) {
    await Promise.all([
      Brand.deleteMany({}),
      LandingPage.deleteMany({}),
      Admin.deleteMany({}),
      Service.deleteMany({}),
      Product.deleteMany({}),
      Faq.deleteMany({}),
      Inquiry.deleteMany({})
    ]);
  }
  const defaultData = resetLocalDB();
  await ensureMongoConnection();
  if (isMongoConnected()) {
    await seedMongoDefaults();
  }
  return defaultData;
}
