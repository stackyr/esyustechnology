import React, { useState, useEffect } from 'react';
import { useData } from '../context/DataContext';
import { lenisScrollTo } from '../utils/hearthlyAnimations';

export default function Navbar({
  onDownloadClick,
  onContactClick,
  isDownloadsPage = false,
  isServicesPage = false,
  isPrivacyPage = false,
  isTermsPage = false,
  onOpenServicesPage,
  onOpenPrivacyPage,
  onOpenTermsPage,
  onBackToHome,
  onNavigateSection,
  dataVersion = 0
}) {
  const { brand, products: liveProducts } = useData();
  const COMPANY_INFO = brand || {};
  const PRODUCTS = Array.isArray(liveProducts) ? liveProducts : [];
  const [isSolid, setIsSolid] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openGroup, setOpenGroup] = useState(null);

  useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const currentY = window.scrollY;
          setIsSolid(currentY > 15);

          if (currentY < 80 || mobileMenuOpen) {
            setIsHidden(false);
          } else if (currentY > lastY && currentY > 120) {
            setIsHidden(true);
          } else if (currentY < lastY - 4) {
            setIsHidden(false);
          }

          lastY = currentY;
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [mobileMenuOpen]);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  const scrollTo = (id) => {
    setMobileMenuOpen(false);
    lenisScrollTo(id === 'home' || id === '#home' ? 0 : id, { offset: -80 });
  };

  const isSubPage = isDownloadsPage || isServicesPage || isPrivacyPage || isTermsPage;

  const handleNavClick = (id) => {
    setMobileMenuOpen(false);
    setOpenGroup(null);

    if (id === 'privacy-policy') {
      if (isPrivacyPage) {
        lenisScrollTo(0);
      } else if (onOpenPrivacyPage) {
        onOpenPrivacyPage();
      } else if (onNavigateSection) {
        onNavigateSection('privacy-policy');
      }
      return;
    }

    if (id === 'terms-and-conditions') {
      if (isTermsPage) {
        lenisScrollTo(0);
      } else if (onOpenTermsPage) {
        onOpenTermsPage();
      } else if (onNavigateSection) {
        onNavigateSection('terms-and-conditions');
      }
      return;
    }

    if (id === 'services-catalog') {
      if (isServicesPage) {
        lenisScrollTo(0);
      } else if (onOpenServicesPage) {
        onOpenServicesPage();
      } else if (onNavigateSection) {
        onNavigateSection('services-catalog');
      }
      return;
    }

    if (id === 'home') {
      if (isSubPage && onBackToHome) {
        onBackToHome();
      } else {
        scrollTo('home');
      }
      return;
    }

    if (isSubPage) {
      if (id === 'download') {
        if (isDownloadsPage) {
          lenisScrollTo(0);
        } else if (onDownloadClick) {
          onDownloadClick();
        }
        return;
      }
      if (onNavigateSection) {
        onNavigateSection(id);
      } else if (onBackToHome) {
        onBackToHome();
      }
    } else {
      if (id === 'download' && onDownloadClick) {
        onDownloadClick();
      } else {
        scrollTo(id);
      }
    }
  };

  const desktopNavGroups = [
    {
      key: 'company',
      label: 'Company',
      defaultId: 'about',
      items: [
        { label: 'About Us', id: 'about' },
        { label: 'Why Choose Us', id: 'why-choose-us' },
        { label: 'Our Team', id: 'team' },
        { label: 'Client Reviews', id: 'reviews' },
      ]
    },
    {
      key: 'services',
      label: 'Services',
      defaultId: 'services',
      active: isServicesPage,
      items: [
        { label: 'Engineering Capabilities', id: 'services' },
        { label: 'All Services Catalog', id: 'services-catalog', badge: 'Page', active: isServicesPage },
      ]
    },
    {
      key: 'products',
      label: 'Software',
      defaultId: 'applications',
      active: isDownloadsPage,
      items: [
        { label: 'All Applications', id: 'applications' },
        { label: 'Finance Flow', id: 'featured-product', badge: 'Flagship' },
        { label: 'Download Center', id: 'download', badge: 'Page', active: isDownloadsPage },
      ]
    },
    {
      key: 'pages',
      label: 'Pages',
      defaultId: null,
      active: isSubPage,
      items: [
        { label: 'Home', id: 'home', active: !isSubPage },
        { label: 'Services Catalog', id: 'services-catalog', active: isServicesPage },
        { label: 'Downloads', id: 'download', active: isDownloadsPage },
        { label: 'Privacy Policy', id: 'privacy-policy', active: isPrivacyPage },
        { label: 'Terms & Conditions', id: 'terms-and-conditions', active: isTermsPage },
      ]
    },
    {
      key: 'support',
      label: 'Support',
      defaultId: 'contact',
      items: [
        { label: 'FAQ & Help', id: 'faq' },
        { label: 'Contact Us', id: 'contact' },
      ]
    }
  ];

  const navLinks = [
    { label: 'About', id: 'about' },
    { label: 'Services', id: 'services' },
    { label: 'Applications', id: 'applications' },
    { label: 'Finance Flow', id: 'featured-product' },
    { label: 'Why Us', id: 'why-choose-us' },
    { label: 'Team', id: 'team' },
    { label: 'Reviews', id: 'reviews' },
    { label: 'Downloads', id: 'download' },
    { label: 'FAQ', id: 'faq' },
    { label: 'Contact', id: 'contact' },
    { label: 'Privacy Policy', id: 'privacy-policy' },
    { label: 'Terms & Conditions', id: 'terms-and-conditions' },
  ];

  return (
    <>
      <header
        className={`hdr ${isSolid ? 'is-solid' : ''} ${isHidden ? 'is-hidden' : ''}`}
        data-hdr
      >
        <div className="hdr__wrap hdr__in">
          {/* Brand Logo */}
          <a
            className="logo group flex items-center gap-2 sm:gap-2.5 py-1 cursor-pointer transition-opacity hover:opacity-95 shrink-0"
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              if (isSubPage && onBackToHome) {
                onBackToHome();
              } else {
                scrollTo('home');
              }
            }}
            aria-label={`${COMPANY_INFO.name} Home`}
          >
            <img
              src="/logo-horizontal.png"
              alt={COMPANY_INFO.name}
              className="h-8 sm:h-10 w-auto object-contain shrink-0 transition-transform duration-300 group-hover:scale-[1.02]"
            />
            {/* Mobile / Tablet Status Pill */}
            <span className="inline-flex xl:hidden items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-[9.5px] font-mono font-bold text-emerald-800 tracking-tight shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              {isDownloadsPage ? 'Apps' : isServicesPage ? 'Services' : isPrivacyPage ? 'Privacy' : isTermsPage ? 'Terms' : (COMPANY_INFO.navBadge || 'Software')}
            </span>
            <span className="hidden xl:inline-flex items-center text-[9.5px] tracking-widest uppercase text-[var(--muted)] font-mono border-l border-[var(--line)] pl-2.5 ml-0.5 whitespace-nowrap">
              {isDownloadsPage ? 'Software Center' : isServicesPage ? 'Engineering Catalog' : isPrivacyPage ? 'Privacy Policy' : isTermsPage ? 'Terms & Conditions' : (COMPANY_INFO.navSubtitle || 'Enterprise Suite')}
            </span>
          </a>

          {/* Desktop Navigation Links (Clean Group-Wise Hover Menus) */}
          <nav
            className="nav desktop-nav"
            aria-label="Main Navigation"
            onMouseLeave={() => setOpenGroup(null)}
          >
            {desktopNavGroups.map((group) => {
              const isOpen = openGroup === group.key;
              return (
                <div
                  key={group.key}
                  className={`nav-group ${isOpen ? 'is-open' : ''}`}
                  onMouseEnter={() => setOpenGroup(group.key)}
                  onMouseLeave={() => setOpenGroup((prev) => (prev === group.key ? null : prev))}
                >
                  <button
                    type="button"
                    className={`nav-group__btn ${group.active ? 'text-[var(--c1)] font-semibold bg-[var(--c1)]/10' : ''}`}
                    aria-expanded={isOpen}
                    aria-haspopup="true"
                    onClick={() => {
                      if (group.defaultId) {
                        handleNavClick(group.defaultId);
                      } else {
                        setOpenGroup((prev) => (prev === group.key ? null : group.key));
                      }
                    }}
                  >
                    <span>{group.label}</span>
                    <svg
                      className="nav-group__chev"
                      viewBox="0 0 12 12"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M3 4.5 6 7.5 9 4.5" />
                    </svg>
                  </button>

                  {isOpen && (
                    <div className="nav-dropdown" role="menu">
                      <div className="nav-dropdown__panel">
                        {group.items.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            role="menuitem"
                            onClick={() => handleNavClick(item.id)}
                            className={`nav-dropdown__item ${item.active ? 'is-active' : ''}`}
                          >
                            <span>{item.label}</span>
                            {item.badge && (
                              <span className="nav-dropdown__badge">{item.badge}</span>
                            )}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* Header Action Tools */}
          <div className="hdr__tools">
            {/* Quick Call Button (Desktop Only) */}
            <a
              className="ibtn ibtn--bare hdr__tool-btn hidden md:inline-grid"
              href={`tel:${COMPANY_INFO.phone}`}
              aria-label={`Call ${COMPANY_INFO.phone}`}
              title={`Call Desk: ${COMPANY_INFO.phone}`}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
              </svg>
            </a>

            {/* Quick FAQ / Help button (Desktop Only) */}
            <button
              className="ibtn ibtn--bare hdr__tool-btn hidden md:inline-grid"
              onClick={() => handleNavClick('faq')}
              aria-label="FAQ & Help"
              title="24*6 Support & FAQ"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="10" />
                <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
            </button>

            {/* Primary Action CTA Button */}
            {isSubPage ? (
              <button
                className="btn btn--line btn--sm hidden lg:inline-flex shrink-0 whitespace-nowrap shadow-sm group"
                onClick={onBackToHome}
                title="Return to Home Landing Page"
              >
                <svg
                  className="w-3.5 h-3.5 mr-1.5 text-[var(--c1)] transition-transform group-hover:-translate-x-1"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                >
                  <path d="M19 12H5M12 19l-7-7 7-7" />
                </svg>
                <span>Back to Home</span>
              </button>
            ) : (
              <button
                className="btn btn--line btn--sm hidden lg:inline-flex shrink-0 whitespace-nowrap shadow-sm"
                onClick={() => {
                  if (onDownloadClick) onDownloadClick();
                  else scrollTo('download');
                }}
              >
                <span>Download Apps</span>
                <svg className="btn__arr" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.7">
                  <path d="M2.5 9.5 9.5 2.5M9.5 2.5H4M9.5 2.5V8" />
                </svg>
              </button>
            )}

            {/* Mobile / Tablet Menu Button with animated hamburger */}
            <button
              className="ibtn menu-btn"
              type="button"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav"
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <line
                  x1="4"
                  y1={mobileMenuOpen ? '12' : '8'}
                  x2="20"
                  y2={mobileMenuOpen ? '12' : '8'}
                  style={{
                    transformOrigin: 'center',
                    transform: mobileMenuOpen ? 'rotate(45deg)' : 'none',
                    transition: 'transform .35s var(--ease), y1 .35s var(--ease), y2 .35s var(--ease)'
                  }}
                />
                <line
                  x1="4"
                  y1={mobileMenuOpen ? '12' : '16'}
                  x2="20"
                  y2={mobileMenuOpen ? '12' : '16'}
                  style={{
                    transformOrigin: 'center',
                    transform: mobileMenuOpen ? 'rotate(-45deg)' : 'none',
                    transition: 'transform .35s var(--ease), y1 .35s var(--ease), y2 .35s var(--ease)'
                  }}
                />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Full-Screen Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          id="mobile-nav"
          className="fixed inset-0 z-40 bg-[var(--bg)] flex flex-col justify-between p-5 sm:p-10 pt-20 pb-8 overflow-y-auto animate-fadeIn"
          style={{
            backgroundImage: 'radial-gradient(ellipse at top right, rgba(232, 105, 60, 0.08), transparent 70%)'
          }}
        >
          {/* Menu Sections Grid */}
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-[var(--line)] pb-4">
              <span className="text-xs uppercase tracking-widest text-[var(--muted)] font-mono">
                {COMPANY_INFO.name} Navigation
              </span>
              <span className="text-xs font-mono text-[var(--c1)] font-semibold">
                Navigation Menu
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {navLinks.map((item, idx) => {
                const isActiveMobileItem =
                  (isDownloadsPage && item.id === 'download') ||
                  (isServicesPage && item.id === 'services') ||
                  (isPrivacyPage && item.id === 'privacy-policy') ||
                  (isTermsPage && item.id === 'terms-and-conditions');
                return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`flex items-center justify-between p-3.5 rounded-xl border border-[var(--line)] text-left transition-all group ${isActiveMobileItem
                      ? 'bg-[var(--c1)]/10 border-[var(--c1)]/40 font-bold'
                      : 'bg-white/70 hover:bg-white'
                    }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-mono text-[var(--muted)] group-hover:text-[var(--c1)]">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="text-base font-semibold text-[var(--ink)] group-hover:translate-x-1 transition-transform">
                      {item.label}
                    </span>
                  </div>
                  <span className="text-xs text-[var(--muted)] group-hover:text-[var(--ink)]">→</span>
                </button>
                );
              })}
            </div>

            {/* Quick App Downloads in Mobile Drawer */}
            <div className="p-4 rounded-2xl bg-white border border-[var(--line)] space-y-3">
              <span className="text-xs uppercase tracking-wider text-[var(--muted)] font-mono block">
                Software Ecosystem (Coming Soon)
              </span>
              <div className="flex flex-wrap gap-2">
                {PRODUCTS.map((prod) => (
                  <button
                    key={prod.id}
                    onClick={() => {
                      setMobileMenuOpen(false);
                      handleNavClick('download');
                    }}
                    className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-[var(--soft)] hover:bg-[var(--line)] text-[var(--ink)] transition-colors flex items-center gap-1.5"
                  >
                    {prod.logo && (
                      <img src={prod.logo} alt={prod.name} className="w-3.5 h-3.5 object-contain" />
                    )}
                    <span>{prod.name}</span>
                    <span className="text-[10px] font-mono text-[var(--c1)] font-semibold">Coming Soon</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Drawer Footer Actions */}
          <div className="pt-6 mt-6 border-t border-[var(--line)] flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-xs text-[var(--muted)] text-center sm:text-left">
              Direct Desk: <a href={`tel:${COMPANY_INFO.phone}`} className="font-bold text-[var(--ink)] underline">{COMPANY_INFO.phone}</a>
            </div>
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <button
                className="btn btn--sm flex-1 sm:flex-none justify-center"
                onClick={() => {
                  setMobileMenuOpen(false);
                  if (isSubPage) {
                    if (onBackToHome) onBackToHome();
                  } else {
                    if (onDownloadClick) onDownloadClick();
                    else scrollTo('download');
                  }
                }}
              >
                <span>{isSubPage ? 'Back to Home' : 'Explore Packages'}</span>
              </button>
              <button
                className="btn btn--line btn--sm flex-1 sm:flex-none justify-center"
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleNavClick('contact');
                }}
              >
                <span>Contact Desk</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
