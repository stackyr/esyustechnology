export const COMPANY_INFO = {
  name: "Esyus Technology",
  shortName: "Esyus",
  domain: "esyustechnology.com",
  tagline: "Smart Software Solutions for Tomorrow's Businesses",
  slogan: "High-Performance Desktop, Web & Android Systems Built for Absolute Reliability",
  founder: "Milan Mandal",
  coFounder: "Suman Raptan",
  establishmentDate: "01/01/2027",
  email: "contact@esyustechnology.com",
  supportEmail: "support@esyustechnology.com",
  phone: "+91 98765 43210",
  address: "Burdwan, WEST BENGAL 70045",
  navBadge: "Software",
  navSubtitle: "Enterprise Suite",
  footerAbout: "Esyus Technology builds robust, high-performance desktop suites, enterprise web platforms, and tailored Android applications designed to operate with absolute reliability and speed.",
  stats: [
    { label: "Offline Uptime", value: "100%", desc: "Works uninterrupted with local databases" },
    { label: "Software Products", value: "5+", desc: "Finance Flow suite & Bharat Yatra Sathi" },
    { label: "Invoices Generated", value: "50,000+", desc: "Rapid GST billings processed offline" },
    { label: "Client Satisfaction", value: "99.4%", desc: "Rated by retail & enterprise clients" },
  ]
};

export const SERVICES = [
  {
    id: "website-dev",
    category: "web",
    title: "Website Development",
    shortDesc: "High-speed, modern, SEO-optimized business websites that establish brand credibility.",
    fullDesc: "We build modern, pixel-perfect, and ultra-responsive corporate websites. Utilizing contemporary web technologies, our websites ensure fast loading speeds, complete mobile responsiveness, accessible navigation, and search engine optimization from day one.",
    badge: "Core Service",
    iconName: "Globe",
    features: [
      "Mobile-First Responsive Layouts",
      "SEO & Core Web Vitals Optimization",
      "Modern UI/UX with Sleek Typography",
      "Cross-Browser Compatibility",
      "Easy CMS or Static Hosting Ready"
    ],
    techStack: ["React", "HTML5/CSS3", "Tailwind CSS", "Next.js", "Vite"]
  },
  {
    id: "web-app-dev",
    category: "web",
    title: "Web Application Development",
    shortDesc: "Scalable, dynamic cloud web apps and enterprise portals tailored to business workflows.",
    fullDesc: "From custom customer management portals to sophisticated SaaS platforms, we architect scalable web applications with rich frontends and robust API integrations. Designed for data integrity, security, and exceptional user experience.",
    badge: "Enterprise",
    iconName: "Layout",
    features: [
      "Role-Based Access Control (RBAC)",
      "Real-time Dashboards & Data Analytics",
      "RESTful & GraphQL API Integrations",
      "Secure Authentication & Encryption",
      "High Concurrency & Cloud Scaling"
    ],
    techStack: ["React", "Node.js", "Express", "PostgreSQL", "REST APIs"]
  },
  {
    id: "mobile-app-dev",
    category: "android",
    title: "Mobile Application Development",
    shortDesc: "Cross-platform and multi-device smartphone apps built for high retention and speed.",
    fullDesc: "We design and develop modern mobile applications that deliver native-grade fluidity across iOS and Android ecosystems. Our solutions prioritize fast load times, intuitive touch gestures, and seamless offline data caching.",
    badge: "Cross-Platform",
    iconName: "Smartphone",
    features: [
      "Smooth 60 FPS Native-Feel UI",
      "Push Notifications & Cloud Sync",
      "Biometric & Secure Local Storage",
      "Optimized Battery & Resource Usage",
      "App Store & Play Store Compliance"
    ],
    techStack: ["React Native", "Flutter", "Android SDK", "Firebase"]
  },
  {
    id: "android-dev",
    category: "android",
    title: "Android Application Development",
    shortDesc: "Specialized native Android applications optimized for hardware, sensors, and offline utility.",
    fullDesc: "With deep expertise in the Android ecosystem, we build high-performance applications designed specifically for Android smartphones, tablets, and handheld devices. Engineered with Room SQLite databases for robust offline data preservation.",
    badge: "Specialized",
    iconName: "Cpu",
    features: [
      "Native Android Architecture (Kotlin/Java)",
      "Offline SQLite / Room Database Storage",
      "Bluetooth Thermal Printer & Hardware Integration",
      "Background Workers & Geofencing",
      "Compatibility across Android 8.0 through 14+"
    ],
    techStack: ["Kotlin", "Java", "Android Jetpack", "SQLite", "Room DB"]
  },
  {
    id: "desktop-dev",
    category: "desktop",
    title: "Desktop Application Development",
    shortDesc: "High-performance Windows billing, inventory, and management software that works 100% offline.",
    fullDesc: "Our flagship expertise lies in building rock-solid desktop software. Designed for businesses that cannot afford to halt operations due to poor internet connectivity, our desktop solutions feature instant startup, lightning-fast keystroke navigation, and zero cloud dependency.",
    badge: "Flagship",
    iconName: "Monitor",
    features: [
      "100% Offline Functionality (No Internet Needed)",
      "Zero Lag Keyboard-First Operations",
      "Direct USB/Serial Printer & Cash Drawer Interfacing",
      "Encrypted Local SQLite Database Backups",
      "One-Click Windows MSI/EXE Installer"
    ],
    techStack: ["Electron / C# / C++", "SQLite", "Windows API", "React Desktop"]
  },
  {
    id: "custom-dev",
    category: "custom",
    title: "Custom Software Development",
    shortDesc: "Bespoke software engineered around your specific operational workflows and legacy tools.",
    fullDesc: "Every business has unique requirements. We craft tailor-made software solutions from the ground up—automating tedious operational tasks, unifying scattered spreadsheets, and connecting disparate hardware devices into a cohesive system.",
    badge: "Tailor-Made",
    iconName: "Code2",
    features: [
      "Business Workflow Automation",
      "Legacy Data Migration & Synchronization",
      "Custom Reporting & Financial Exports",
      "Dedicated Technical Support & Training",
      "Custom Feature Extensions On-Demand"
    ],
    techStack: ["Full Custom Architecture", "Microservices", "RESTful APIs", "SQL"]
  }
];

export const PRODUCTS = [
  {
    id: "finance-flow",
    name: "Finance Flow",
    category: "Desktop Billing",
    platform: "Windows 10 / 11",
    version: "v2.4.0",
    size: "48.2 MB",
    isFeatured: true,
    tagline: "Desktop billing software with GST invoices and 100% offline autonomy.",
    description: "Finance Flow is our premier desktop billing software engineered for retail shops, wholesalers, and service providers. It empowers businesses to generate GST-compliant tax invoices in seconds without requiring any active internet connection.",
    highlights: [
      "Works 100% offline with zero cloud dependency",
      "Compliant with current GST tax slabs (CGST, SGST, IGST)",
      "Thermal (2\" / 3\") and Laser A4/A5 invoice printing",
      "Instant stock tracking & inventory ledger",
      "Automated daily sales summary & tax reports"
    ],
    chips: ["⚡ 0.2s Keystrokes", "🔒 Encrypted SQLite DB", "🖨️ Thermal 2\"/3\" & A4"],
    downloadFile: "FinanceFlow-v2.4.0-Setup.exe",
    downloadUrl: "",
    isComingSoon: true,
    accentColor: "from-blue-600 to-indigo-700",
    badge: "Flagship Desktop",
    logo: "/finance-flow-logo.png",
    image: "/card-finance-flow.png"
  },
  {
    id: "finance-flow-lite",
    name: "Finance Flow Lite",
    category: "Lightweight Billing",
    platform: "Android",
    version: "v1.2.1",
    size: "18.5 MB",
    isFeatured: false,
    tagline: "Ultra-compact, low-resource billing software for small counters & mini-kiosks.",
    description: "Designed for small convenience stores, pop-up stalls, and basic counters, Finance Flow Lite runs smoothly even on entry-level computers and Android tablets. It focuses on ultra-fast checkout and minimal hardware requirements.",
    highlights: [
      "Extremely low CPU and RAM footprint (<100MB RAM)",
      "Quick item touch grid & rapid quantity multipliers",
      "Basic GST & Non-GST receipt printing",
      "Daily revenue totals and cash drawer reconciliation",
      "Zero installation overhead"
    ],
    chips: ["⚡ <100MB Memory", "📱 Android Tablet Ready", "🧾 Offline Quick Touch"],
    downloadFile: "FinanceFlowLite_v1.0.2.apk",
    downloadUrl: "",
    isComingSoon: true,
    accentColor: "from-teal-600 to-emerald-600",
    badge: "Low Footprint",
    logo: "/finance-flow-lite-logo-transparent.png",
    logoSquare: "/finance-flow-lite-logo.png",
    image: "/card-finance-flow-lite.png"
  },
  {
    id: "finance-flow-flash",
    name: "Finance Flow Flash",
    category: "High-Speed Billing",
    platform: "Windows Desktop / Touch Terminal",
    version: "v1.0.4",
    size: "22.0 MB",
    isFeatured: false,
    tagline: "High-speed billing software engineered for busy checkout lanes.",
    description: "Built specifically for high-footfall environments like supermarkets, bakeries, and fast-food counters. Finance Flow Flash provides lightning-quick split-second counter processing, queue busting, and instant thermal receipt generation.",
    highlights: [
      "Sub-second keystroke & invoice generation",
      "Multi-payment split mode (Cash, UPI, Card, Credit)",
      "Customer queue hold and recall feature",
      "Direct integration with thermal receipt printers",
      "Automated shift handovers & cashier tracking"
    ],
    chips: ["⚡ 0.1s Keystrokes", "🛒 Supermarket Lanes", "💳 Multi-Split Payment"],
    downloadFile: "FinanceFlowFlash-v1.0.4.exe",
    downloadUrl: "",
    isComingSoon: true,
    accentColor: "from-amber-600 to-orange-600",
    badge: "Rapid Billing",
    logo: "/finance-flow-flash-logo.png",
    image: "/card-finance-flow-flash.png"
  },
  {
    id: "bharat-yatra-sathi",
    name: "Bharat Yatra Sathi",
    category: "Android Application",
    platform: "Android 8.0+",
    version: "v1.1.0",
    size: "24.8 MB",
    isFeatured: false,
    tagline: "Smart travel, highway mobility, and pilgrimage companion app designed for explorers in India.",
    description: "Bharat Yatra Sathi is a production-grade Android mobile application for domestic travelers, drivers, and pilgrims navigating tourist destinations and sacred sites across India. Features 100% offline highway routes, temple timings, local emergency assistance, and driver navigation.",
    highlights: [
      "100% offline highway routes & temple/heritage site timings",
      "Driver mobility assist & turn-by-turn waypoint tracking",
      "Offline emergency contacts & tourist police hotlines",
      "Custom day-by-day travel planner & expense logger",
      "Low battery consumption mode with offline maps integration"
    ],
    chips: ["🧭 100% Offline Maps", "🚗 Driver & Route Assist", "🛕 Temple Timings"],
    downloadFile: "BharatYatraSathi-v1.1.apk",
    downloadUrl: "",
    isComingSoon: true,
    accentColor: "from-blue-600 to-indigo-600",
    badge: "Android App",
    logo: "/bharat-yatra-sathi-logo.png",
    image: "/card-bharat-yatra-sathi.png"
  },
  {
    id: "bharat-yatra-sathi-partner",
    name: "Bharat Yatra Sathi Partner",
    category: "Partner & Vendor Suite",
    platform: "Android 8.0+ & Web",
    version: "v1.0.2",
    size: "21.4 MB",
    isFeatured: false,
    tagline: "Dedicated business portal & mobile billing for tour guides, hotel vendors, and operators.",
    description: "Built for verified travel agencies, certified pilgrimage guides, transport fleets, and homestay hosts. Manage traveler bookings, verify digital pilgrimage QR passes offline, print customer receipt slips, and track direct daily payouts with zero cloud downtime.",
    highlights: [
      "Offline QR code verification for pilgrim & visitor entry passes",
      "Instant Bluetooth receipt printing for excursions & bookings",
      "Commission calculation and automated daily vendor ledger",
      "Real-time customer itinerary management & notifications",
      "Low battery and offline SQLite database synchronization"
    ],
    chips: ["🤝 Vendor Bookings", "🎫 Offline QR Passes", "💰 Direct Payout Ledger"],
    downloadFile: "BharatYatraSathiPartner-v1.0.2.apk",
    downloadUrl: "",
    isComingSoon: true,
    accentColor: "from-indigo-600 to-amber-600",
    badge: "Partner Suite",
    logo: "/bharat-yatra-sathi-partner-logo.png",
    image: "/card-bharat-yatra-sathi-partner.png"
  }
];

export const WHY_CHOOSE_US = [
  {
    title: "Experienced Team",
    desc: "Our team of skilled developers and architects bring extensive practical experience in crafting desktop software, web platforms, and mobile apps that perform under heavy business load.",
    iconName: "Users",
    stat: "100%",
    statLabel: "In-House Engineering"
  },
  {
    title: "Quality and Security",
    desc: "We adhere to rigorous software engineering and QA standards. Local data is encrypted, business logic is audited for accuracy, and software undergoes multi-tier stress testing.",
    iconName: "ShieldCheck",
    stat: "AES-256",
    statLabel: "Local Data Encryption"
  },
  {
    title: "Custom Solutions",
    desc: "We don't force rigid templates onto your business. Every service and application feature is configured to align with your exact operational flow and hardware environment.",
    iconName: "Sliders",
    stat: "100%",
    statLabel: "Tailored Architecture"
  },
  {
    title: "On-Time Delivery",
    desc: "We pride ourselves on transparent communication and strict adherence to project deadlines, providing continuous progress demos and dependable post-deployment support.",
    iconName: "ClockCheck",
    stat: "99%",
    statLabel: "Milestone Compliance"
  }
];

export const DEFAULT_WORKFLOW_STEPS = [
  {
    time: "Step 01 · 0.0s",
    title: "Instant Item Entry",
    text: "Keyboard-first rapid shortcut lookup and instant item code entry without touching a mouse."
  },
  {
    time: "Step 02 · 0.1s",
    title: "Automatic GST Calculation",
    text: "Compliant with current Indian tax slabs (CGST, SGST, IGST) and automated HSN code reporting."
  },
  {
    time: "Step 03 · 0.2s",
    title: "Direct Hardware Printing",
    text: "One-click output to 2\" or 3\" thermal receipt roll or laser A4/A5 tax invoices."
  },
  {
    time: "Step 04 · Day End",
    title: "Encrypted Local Backup",
    text: "Automated daily sales tally and encrypted SQLite database snapshot stored safely on your drive."
  }
];

export const TEAM_MEMBERS = [
  {
    name: "Milan Mandal",
    role: "Founder & Chief Executive Officer",
    category: "Executive Leadership",
    bio: "Visionary founder driving Esyus Technology. Passionate about creating software solutions that solve real-world operational challenges for Indian businesses with reliability and speed.",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80",
    initials: "MM",
    specialties: ["Strategic Vision", "Product Architecture", "Business Operations"],
    featured: true
  },
  {
    name: "Suman Raptan",
    role: "Co-Founder & Chief Technology Officer",
    category: "Executive Leadership",
    bio: "Co-founder leading core technology and engineering standards. Specializes in low-latency offline systems, desktop application runtime, and database performance optimization.",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=80",
    initials: "SR",
    specialties: ["Offline Systems", "Database Optimization", "System Architecture"],
    featured: true
  },
  {
    name: "Ayan Banerjee",
    role: "Lead Full-Stack Web Engineer",
    category: "Core Engineering",
    bio: "Expert web developer focused on responsive React platforms, enterprise web portals, and REST API integration with modern web security practices.",
    avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=600&q=80",
    initials: "AB",
    specialties: ["React / Vite", "Node.js", "API Systems"],
    featured: false
  },
  {
    name: "Priya Mukherjee",
    role: "Senior Android & Mobile Developer",
    category: "Core Engineering",
    bio: "Specializes in native Android architecture, offline caching, Bluetooth hardware interfacing (thermal printers/scanners), and high-retention UX.",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=600&q=80",
    initials: "PM",
    specialties: ["Android Jetpack", "SQLite / Room", "Hardware Peripherals"],
    featured: false
  }
];

export const CUSTOMER_REVIEWS = [
  {
    id: 1,
    name: "Rajesh Sharma",
    business: "Sharma Wholesale & FMCG Distribution",
    location: "Kolkata, WB",
    product: "Finance Flow",
    rating: 5,
    date: "February 2026",
    comment: "Finance Flow transformed our billing operations. Our internet frequently drops in our godown, but with Finance Flow working 100% offline, our billing never stops for a second. The GST tax calculations and thermal prints are completely accurate."
  },
  {
    id: 2,
    name: "Debojyoti Roy",
    business: "Roy Supermarket & Grocery Mart",
    location: "Howrah, WB",
    product: "Finance Flow Flash",
    rating: 5,
    date: "January 2026",
    comment: "We handle over 300 walk-in customers during evening rush hours. Finance Flow Flash handles billing keystrokes instantly without any lag. Queue clearance time reduced by more than 50%!"
  },
  {
    id: 3,
    name: "Ananya Sen",
    business: "Explore India Tourism Agency",
    location: "Siliguri, WB",
    product: "Bharat Yatra Sathi",
    rating: 5,
    date: "December 2025",
    comment: "Bharat Yatra Sathi was recommended to our travel groups. The offline guides and emergency assistance features gave our clients tremendous confidence while exploring remote destinations."
  },
  {
    id: 4,
    name: "Amitav Mukherjee",
    business: "TechLogix Logistics & Warehousing",
    location: "Durgapur, WB",
    product: "Custom Software Development",
    rating: 5,
    date: "March 2026",
    comment: "The team at Esyus Technology built a bespoke inventory tracking tool that integrates with our existing warehouse hardware. Delivered exactly on schedule with fantastic support."
  }
];

export const FAQS = [
  {
    q: "Does Finance Flow require an active internet connection to generate GST invoices?",
    a: "No! Finance Flow is built with a 100% offline-first architecture. It stores your company data, customer lists, inventory, and invoices locally on your computer in an encrypted database. You never need an active internet connection to print invoices or record daily sales."
  },
  {
    q: "What types of printers are supported by the Finance Flow software suite?",
    a: "Finance Flow supports all standard printers: 2-inch and 3-inch thermal receipt printers (USB, Bluetooth, LAN) as well as regular A4/A5 laser and inkjet printers for detailed GST tax invoices with terms and bank details."
  },
  {
    q: "How does Esyus Technology handle software updates and data safety?",
    a: "All desktop applications include automated local database backup mechanisms. Updates can be installed seamlessly without touching or overwriting your stored customer and invoice records."
  },
  {
    q: "Can Esyus Technology build custom features or integrations for our business?",
    a: "Yes! In addition to our off-the-shelf software packages, we offer end-to-end custom software development. Whether you need specific receipt printer hardware integration, custom reports, or cloud synchronization, our team will engineer it to your exact specifications."
  },
  {
    q: "How can I download and test Finance Flow or Bharat Yatra Sathi?",
    a: "You can download the installers directly from the 'Download Applications' section on this website. Our desktop installers are packaged as easy-to-use Windows .exe setup files, and Android applications are available as secure APKs."
  }
];

export const LANDING_PAGE_SECTIONS = {
  hero: {
    title: "Engineered for speed, built for reliability",
    ringText: "High Performance Software Suite · Fast & Dependable ·",
    floodEyebrow: "Architecture • High Performance & Zero Latency",
    floodTitle: "Built for Indian business counters.",
    floodLead: "Local SQLite databases, instant 0.2s keystrokes, and plug-and-play thermal printer drivers. Total operational autonomy, no matter what happens to the internet.",
    videoUrl: "/demo-video.mp4?v=2",
    collageA1: "https://images.unsplash.com/photo-1556740749-887f6717d7e4?auto=format&fit=crop&q=80&w=800",
    collageA2: "https://images.unsplash.com/photo-1556742111-a301076d9d18?auto=format&fit=crop&q=80&w=800",
    collageB: "https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&q=80&w=800",
    collageD: "https://images.unsplash.com/photo-1556742208-999815fca738?auto=format&fit=crop&q=80&w=800",
    collageE1: "https://images.unsplash.com/photo-1580828343064-fde4fc206bc6?auto=format&fit=crop&q=80&w=800",
    collageE2: "https://images.unsplash.com/photo-1556742502-ec7c0e9f34b1?auto=format&fit=crop&q=80&w=800",
    cardA1Title: "100% Offline Billing",
    cardA1Sub: "0.2s Keystroke · Local SQLite",
    cardA2Title: "GST Tax Invoice",
    cardA2Sub: "Thermal 2\" & 3\" Ready",
    cardBTitle: "Offline Systems Ready",
    cardBSub: "Zero cloud dependency",
    cardDTitle: "Finance Flow Desktop",
    cardDSub: "Windows 10 / 11 · v2.4.0",
    cardE1Title: "Esyus Mobile Billing",
    cardE1Sub: "Android APK · Handheld Sync",
    cardE2Title: "Hardware Interop",
    cardE2Sub: "Direct USB / Serial print",
    founderPhoto: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=120",
    coFounderPhoto: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200"
  },
  about: {
    headline: "Building dependable software for real-world businesses",
    lead: "Established to solve one critical problem: businesses losing hours of productivity to cloud server outages and complicated tools.",
    motive: "Transforming complex enterprise technology into simple, intuitive, and easy-to-use software that empowers everyday business.",
    founderQuote: "We bridge the gap between complex business challenges and everyday usability—building reliable web, mobile, and desktop software engineered to help businesses grow without limits.",
    founderPhoto: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=120",
    officePhoto: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&q=80&w=900",
    corporateBio: "Headquartered in Sector V, Kolkata, we engineer reliable Windows desktop software, native Android applications, and enterprise web solutions engineered with 100% offline autonomy.",
    domains: [
      {
        num: "01",
        tag: "Domain 01",
        title: "Desktop Application Systems",
        desc: "Robust Windows software built for offline resilience, high-speed point of sale, and instant invoice printing.",
        badge1: "Enterprise Grade",
        badge2: "Production Ready"
      },
      {
        num: "02",
        tag: "Domain 02",
        title: "Website & Web Applications",
        desc: "Modern corporate websites, cloud web apps, customer portals, and internal management platforms.",
        badge1: "Enterprise Grade",
        badge2: "Production Ready"
      },
      {
        num: "03",
        tag: "Domain 03",
        title: "Android Mobile Development",
        desc: "Native Android applications optimized for mobility, offline SQLite caching, and handheld hardware support.",
        badge1: "Enterprise Grade",
        badge2: "Production Ready"
      },
      {
        num: "04",
        tag: "Domain 04",
        title: "Custom Software Solutions",
        desc: "Bespoke database architectures, automated workflows, and tailored enterprise software engineered to your exact requirements.",
        badge1: "Enterprise Grade",
        badge2: "Production Ready"
      }
    ]
  },
  servicesSection: {
    eyebrow: "Engineering Capabilities",
    headline: "Five ways we engineer business reliability",
    lead: "From offline Windows billing software and thermal receipt printing to cloud enterprise applications, we build robust systems with zero downtime."
  },
  productsSection: {
    eyebrow: "Production Software Blueprint",
    headline: "Inside our software ecosystem",
    lead: "Five proprietary systems engineered for retail counters, distributors, travel consultancies, and enterprises requiring 100% offline resilience."
  },
  featuredProduct: {
    headline: "Finance Flow: From item entry to printed GST invoice in 0.2 seconds",
    lead: "The premier offline-first billing solution designed by Esyus Technology. Create customer GST invoices in milliseconds with zero internet dependency and zero cloud latency.",
    stationImage: "https://images.unsplash.com/photo-1556740749-887f6717d7e4?auto=format&fit=crop&q=80&w=900",
    isComingSoon: true,
    downloadUrl: "",
    steps: [
      {
        time: "Step 01 · 0.0s",
        title: "Instant Item Entry",
        text: "Keyboard-first rapid shortcut lookup and instant item code entry without touching a mouse."
      },
      {
        time: "Step 02 · 0.1s",
        title: "Automatic GST Calculation",
        text: "Compliant with current Indian tax slabs (CGST, SGST, IGST) and automated HSN code reporting."
      },
      {
        time: "Step 03 · 0.2s",
        title: "Direct Hardware Printing",
        text: "One-click output to 2\" or 3\" thermal receipt roll or laser A4/A5 tax invoices."
      },
      {
        time: "Step 04 · Day End",
        title: "Encrypted Local Backup",
        text: "Automated daily sales tally and encrypted SQLite database snapshot stored safely on your drive."
      }
    ]
  },
  team: {
    headline: "The minds behind the software architecture",
    lead: "Led by founder Sayantan Ghosh and co-founder Soham Dutta, our engineers build robust offline and cloud-connected software solutions with high performance.",
    members: [
      {
        name: "Sayantan Ghosh",
        role: "Founder & Chief Executive Officer",
        avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80",
        bio: "Visionary founder driving Esyus Technology. Passionate about creating software solutions that solve real-world operational challenges for Indian businesses with reliability and speed."
      },
      {
        name: "Soham Dutta",
        role: "Co-Founder & Chief Technology Officer",
        avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=80",
        bio: "Co-founder leading core technology and engineering standards. Specializes in low-latency offline systems, desktop application runtime, and database performance optimization."
      },
      {
        name: "Ayan Banerjee",
        role: "Lead Full-Stack Web Engineer",
        avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=600&q=80",
        bio: "Expert web developer focused on responsive React platforms, enterprise web portals, and REST API integration with modern web security practices."
      },
      {
        name: "Priya Mukherjee",
        role: "Senior Android & Mobile Developer",
        avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=600&q=80",
        bio: "Specializes in native Android architecture, offline caching, Bluetooth hardware interfacing (thermal printers/scanners), and high-retention UX."
      }
    ]
  },
  whyChooseUs: {
    headline: "Five core pillars. Engineered for uninterrupted operations.",
    lead: "Every software package is architected around absolute uptime, data privacy, and rapid user workflows.",
    pillarImages: [
      "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&q=80&w=700",
      "https://images.unsplash.com/photo-1556742044-3c52d6e88c62?auto=format&fit=crop&q=80&w=700",
      "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&q=80&w=700",
      "https://images.unsplash.com/photo-1556742111-a301076d9d18?auto=format&fit=crop&q=80&w=700",
      "https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?auto=format&fit=crop&q=80&w=700"
    ]
  },
  downloadSection: {
    eyebrow: "Application Releases",
    headline: "Installers built for offline endurance.",
    lead: "Direct access to official installers and production releases. Public download links are currently in preparation — packages will be enabled for direct download as soon as release links go live.",
    notice: "Every installer is scanned and clean of malware. Windows packages include all runtime SQLite drivers for isolated offline operation. No internet connection or cloud account setup is ever required."
  },
  reviewsSection: {
    headlineQuote: "Finance Flow eliminated 100% of our checkout delays. Even when broadband cuts out during peak evening rush hours, our billing counters process GST invoices without a hitch.",
    quoteAuthor: "Sunil Agarwal",
    authorMeta: "Agarwal Mega Store, Kolkata · Verified User"
  },
  contact: {
    headline: "Start a conversation. For any service or software.",
    lead: "Looking for custom website development, Android mobile apps, or enterprise web portals? Inquiring about our ready-to-use software suite (Finance Flow, Bharat Yatra Sathi, and more)? Or facing a technical challenge needing bespoke engineering? Reach out to our team directly — we are ready to assist with every requirement.",
    counterImage: "https://images.unsplash.com/photo-1556740738-b6a63e27c4df?auto=format&fit=crop&q=80&w=900",
    footerCtaEyebrow: "Enterprise Precision • Zero Cloud Latency",
    footerCtaTitle: "Bring calm, offline precision to your billing counter."
  },
  privacyPolicy: {
    eyebrow: "Legal & Data Protection",
    title: "Privacy Policy & Data Security",
    lead: "This Privacy Policy outlines how Esyus Technology treats and protects customer data, website interactions, and 100% offline application databases.",
    lastUpdated: "October 2026",
    footerNote: "Esyus Technology Legal Desk • 100% Offline Data Privacy Commitment",
    sections: [
      {
        title: "1. 100% Offline Database Privacy",
        content: "Our flagship desktop applications, including Finance Flow, Finance Flow Lite, and Finance Flow Flash, do not transmit your financial transactions, inventory, or GST invoices to external cloud servers. All sensitive business records remain exclusively on your local computer disk."
      },
      {
        title: "2. Contact Form & Communications",
        content: "Information submitted via our contact and enquiry form (name, email, mobile number, and project requirements) is utilized solely by our direct development and sales team to address your request. We never sell, rent, or trade your contact information to third-party telemarketers."
      },
      {
        title: "3. Security Standards",
        content: "We employ industry-standard encryption practices for custom enterprise applications. Local backups can be encrypted using AES-256 standard encryption keys."
      }
    ]
  },
  termsAndConditions: {
    eyebrow: "Licensing & Service Agreement",
    title: "Terms & Conditions",
    lead: "By downloading, installing, or evaluating software developed by Esyus Technology, you agree to these Terms of Software License and Service.",
    lastUpdated: "October 2026",
    footerNote: "Governing Law: Jurisdiction of Kolkata, West Bengal, India.",
    sections: [
      {
        title: "1. Software License Grant",
        content: "Esyus Technology grants you a non-exclusive license to operate Finance Flow, Finance Flow Lite, Finance Flow Flash, and Bharat Yatra Sathi for lawful business and personal operations on authorized hardware systems."
      },
      {
        title: "2. Offline Autonomy & Local Data Responsibility",
        content: "Because Finance Flow operates 100% offline without remote cloud synchronization, users are encouraged to maintain periodic external drive backups of their database files using the software's built-in backup utility."
      },
      {
        title: "3. Custom Development Engagements",
        content: "Custom software projects are governed by bespoke Statements of Work (SOW) outlining project scope, acceptance criteria, milestone schedules, and post-delivery warranty support."
      }
    ]
  },
  footer: {
    logoUrl: "/logo-horizontal-white.png",
    ctaEyebrow: "Enterprise Precision • Zero Cloud Latency",
    ctaTitle: "Bring calm, offline precision to your billing counter.",
    releaseLabel: "Release Status",
    releaseLiveText: "Downloads Live",
    releaseSoonText: "Coming Soon",
    callPrefix: "Call",
    statusText: "All systems monitoring normally",
    leadershipLabel: "Leadership",
    domainLabel: "Domain",
    roadmapLabel: "Incorporation Roadmap",
    appsColumnTitle: "Applications",
    appsCtaLabel: "Explore Software Packages →",
    servicesColumnTitle: "Services",
    servicesCtaLabel: "View All Services (Catalog) →",
    hqColumnTitle: "Headquarters",
    addressLabel: "Address",
    deskLabel: "Direct Desk",
    inquiriesLabel: "Inquiries",
    newsletterTitle: "Product Releases",
    newsletterDesc: "Get notified of new offline billing builds, GST tariff updates, and hardware drivers.",
    newsletterPlaceholder: "billing@yourstore.in",
    newsletterSuccessText: "Thank you for subscribing to releases!",
    copyrightPrefix: "© 2026–2027",
    copyrightMiddle: "All rights reserved. Registered under domain",
    privacyLabel: "Privacy Policy",
    termsLabel: "Terms & Conditions",
    adminLabel: "Admin Access",
    showAdminLink: true,
    topButtonLabel: "↑ Top",
    badges: [
      "100% Offline Resilience",
      "Zero Cloud Latency",
      "Direct Founder Support"
    ]
  }
};

// Helper to update memory references dynamically from Backend API without touching other files
export function applyDynamicData({ brand, services, products, faqs, landingPage }) {
  if (brand && typeof brand === 'object') {
    Object.assign(COMPANY_INFO, brand);
    if (Array.isArray(brand.stats) && brand.stats.length > 0) {
      COMPANY_INFO.stats = [...brand.stats];
    }
    if (brand.founder && TEAM_MEMBERS[0]) {
      TEAM_MEMBERS[0].name = brand.founder;
    }
    if (brand.coFounder && TEAM_MEMBERS[1]) {
      TEAM_MEMBERS[1].name = brand.coFounder;
    }
  }
  if (landingPage && typeof landingPage === 'object') {
    if (landingPage.hero) {
      Object.assign(LANDING_PAGE_SECTIONS.hero, landingPage.hero);
      if (landingPage.hero.founderPhoto && TEAM_MEMBERS[0]) {
        TEAM_MEMBERS[0].avatar = landingPage.hero.founderPhoto;
      }
      if (landingPage.hero.coFounderPhoto && TEAM_MEMBERS[1]) {
        TEAM_MEMBERS[1].avatar = landingPage.hero.coFounderPhoto;
      }
    }
    if (landingPage.about) Object.assign(LANDING_PAGE_SECTIONS.about, landingPage.about);
    if (landingPage.servicesSection) Object.assign(LANDING_PAGE_SECTIONS.servicesSection, landingPage.servicesSection);
    if (landingPage.productsSection) Object.assign(LANDING_PAGE_SECTIONS.productsSection, landingPage.productsSection);
    if (landingPage.featuredProduct) {
      Object.assign(LANDING_PAGE_SECTIONS.featuredProduct, landingPage.featuredProduct);
      if (Array.isArray(landingPage.featuredProduct.steps)) {
        LANDING_PAGE_SECTIONS.featuredProduct.steps = [...landingPage.featuredProduct.steps];
      }
    }
    if (landingPage.team) {
      if (!LANDING_PAGE_SECTIONS.team) LANDING_PAGE_SECTIONS.team = {};
      Object.assign(LANDING_PAGE_SECTIONS.team, landingPage.team);
      if (Array.isArray(landingPage.team.members)) {
        LANDING_PAGE_SECTIONS.team.members = [...landingPage.team.members];
      }
    }
    if (landingPage.whyChooseUs) {
      Object.assign(LANDING_PAGE_SECTIONS.whyChooseUs, landingPage.whyChooseUs);
      if (Array.isArray(landingPage.whyChooseUs.pillarImages)) {
        LANDING_PAGE_SECTIONS.whyChooseUs.pillarImages = [...landingPage.whyChooseUs.pillarImages];
      }
    }
    if (landingPage.downloadSection) Object.assign(LANDING_PAGE_SECTIONS.downloadSection, landingPage.downloadSection);
    if (landingPage.reviewsSection) Object.assign(LANDING_PAGE_SECTIONS.reviewsSection, landingPage.reviewsSection);
    if (landingPage.contact) Object.assign(LANDING_PAGE_SECTIONS.contact, landingPage.contact);
    if (landingPage.privacyPolicy) {
      if (!LANDING_PAGE_SECTIONS.privacyPolicy) LANDING_PAGE_SECTIONS.privacyPolicy = {};
      Object.assign(LANDING_PAGE_SECTIONS.privacyPolicy, landingPage.privacyPolicy);
      if (Array.isArray(landingPage.privacyPolicy.sections)) {
        LANDING_PAGE_SECTIONS.privacyPolicy.sections = landingPage.privacyPolicy.sections.map(s => ({ ...s }));
      }
    }
    if (landingPage.termsAndConditions) {
      if (!LANDING_PAGE_SECTIONS.termsAndConditions) LANDING_PAGE_SECTIONS.termsAndConditions = {};
      Object.assign(LANDING_PAGE_SECTIONS.termsAndConditions, landingPage.termsAndConditions);
      if (Array.isArray(landingPage.termsAndConditions.sections)) {
        LANDING_PAGE_SECTIONS.termsAndConditions.sections = landingPage.termsAndConditions.sections.map(s => ({ ...s }));
      }
    }
    if (landingPage.footer) {
      if (!LANDING_PAGE_SECTIONS.footer) LANDING_PAGE_SECTIONS.footer = {};
      Object.assign(LANDING_PAGE_SECTIONS.footer, landingPage.footer);
      if (Array.isArray(landingPage.footer.badges)) {
        LANDING_PAGE_SECTIONS.footer.badges = [...landingPage.footer.badges];
      }
    }
  }
  if (Array.isArray(services)) {
    SERVICES.length = 0;
    SERVICES.push(...services);
  }
  if (Array.isArray(products)) {
    PRODUCTS.length = 0;
    PRODUCTS.push(...products);
  }
  if (Array.isArray(faqs)) {
    FAQS.length = 0;
    FAQS.push(...faqs);
  }
}

