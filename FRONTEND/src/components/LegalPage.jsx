import React, { useEffect } from 'react';
import {
  ArrowLeft,
  Shield,
  FileText,
  RefreshCw,
  Clock,
  Mail,
  Scale,
  ArrowUpRight
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { COMPANY_INFO, LANDING_PAGE_SECTIONS } from '../data/companyData';

export default function LegalPage({
  type = 'privacy',
  onBackToHome,
  onSwitchType,
  onContactClick,
  onRefresh,
  isRefreshing = false
}) {
  const { brand, landingPage } = useData();
  const company = brand || COMPANY_INFO;
  const isPrivacy = type === 'privacy';

  const defaultDoc = isPrivacy
    ? LANDING_PAGE_SECTIONS.privacyPolicy
    : LANDING_PAGE_SECTIONS.termsAndConditions;

  const liveDoc = isPrivacy
    ? landingPage?.privacyPolicy
    : landingPage?.termsAndConditions;

  const doc = {
    ...defaultDoc,
    ...(liveDoc || {}),
    sections:
      Array.isArray(liveDoc?.sections) && liveDoc.sections.length > 0
        ? liveDoc.sections
        : (defaultDoc?.sections || [])
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [type]);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] pt-28 sm:pt-36 pb-20">
      <div className="wrap">

        {/* Top Breadcrumb & Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <button
            type="button"
            onClick={onBackToHome}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[var(--line)] bg-[var(--soft)] hover:bg-[var(--line)] text-xs font-semibold transition-all group cursor-pointer shadow-xs"
          >
            <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-1 text-[var(--c1)]" />
            <span>Back to Home</span>
          </button>

          <div className="flex items-center gap-2.5 flex-wrap">
            {/* Switch between Privacy Policy & Terms & Conditions */}
            <div className="inline-flex items-center p-1 rounded-full bg-[var(--soft)] border border-[var(--line)]">
              <button
                type="button"
                onClick={() => onSwitchType && onSwitchType('privacy')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  isPrivacy
                    ? 'bg-[var(--ink)] text-[var(--bg)] shadow-xs'
                    : 'text-[var(--muted)] hover:text-[var(--ink)]'
                }`}
              >
                Privacy Policy
              </button>
              <button
                type="button"
                onClick={() => onSwitchType && onSwitchType('terms')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  !isPrivacy
                    ? 'bg-[var(--ink)] text-[var(--bg)] shadow-xs'
                    : 'text-[var(--muted)] hover:text-[var(--ink)]'
                }`}
              >
                Terms &amp; Conditions
              </button>
            </div>

            {onRefresh && (
              <button
                type="button"
                onClick={onRefresh}
                disabled={isRefreshing}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[var(--line)] bg-[var(--soft)] hover:bg-[var(--line)] text-xs font-semibold transition-all cursor-pointer shadow-xs active:scale-95"
                title="Refresh latest legal content from database"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-[var(--c1)]' : 'text-[var(--muted)]'}`} />
                <span className="hidden sm:inline">{isRefreshing ? 'Syncing...' : 'Refresh'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Page Hero Header */}
        <header className="mb-10">
          <span className="eyebrow">
            {doc.eyebrow || (isPrivacy ? 'Legal & Data Protection' : 'Licensing & Service Agreement')}
          </span>

          <div className="flex items-start gap-4 mt-4">
            <div className="w-12 h-12 rounded-2xl bg-[var(--soft)] border border-[var(--line)] text-[var(--c1)] flex items-center justify-center shrink-0 shadow-xs mt-1">
              {isPrivacy ? <Shield className="w-6 h-6" /> : <FileText className="w-6 h-6" />}
            </div>
            <div>
              <h1 className="h2" style={{ marginTop: 0 }}>
                {doc.title || (isPrivacy ? 'Privacy Policy & Data Security' : 'Terms & Conditions')}
              </h1>
              <p className="lead" style={{ maxWidth: '50em', marginTop: '12px' }}>
                {doc.lead}
              </p>
            </div>
          </div>

          {/* Metadata Strip */}
          <div className="mt-6 flex flex-wrap items-center gap-3 text-xs font-mono text-[var(--muted)]">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--soft)] border border-[var(--line)]">
              <Clock className="w-3.5 h-3.5 text-[var(--c1)]" />
              Last Updated: <strong className="text-[var(--ink)]">{doc.lastUpdated || 'October 2026'}</strong>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--soft)] border border-[var(--line)]">
              <Scale className="w-3.5 h-3.5 text-[var(--c1)]" />
              Entity: <strong className="text-[var(--ink)]">{company.name}</strong> ({company.domain})
            </span>
          </div>
        </header>

        {/* Policy / Terms Clauses */}
        <div className="space-y-4">
          {doc.sections.map((sec, idx) => (
            <section
              key={idx}
              className="p-5 sm:p-7 rounded-2xl bg-white/80 border border-[var(--line)] shadow-xs space-y-2.5"
            >
              <h2 className="text-base sm:text-lg font-bold text-[var(--ink)] tracking-tight">
                {sec.title}
              </h2>
              <p className="text-sm text-[var(--ink)]/80 leading-relaxed whitespace-pre-line">
                {sec.content}
              </p>
            </section>
          ))}
        </div>

        {/* Legal Footer / Desk Info Card */}
        <div className="mt-10 p-6 sm:p-7 rounded-2xl bg-[var(--soft)] border border-[var(--line)] flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--c1)]">
              {doc.footerNote || `${company.name} Legal Desk`}
            </div>
            <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed">
              Questions regarding {isPrivacy ? 'data privacy or offline storage' : 'licensing or service terms'}? Reach our desk at{' '}
              <a href={`mailto:${company.supportEmail || company.email}`} className="font-semibold text-[var(--ink)] underline">
                {company.supportEmail || company.email}
              </a>.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0 flex-wrap">
            <button
              type="button"
              onClick={() => onSwitchType && onSwitchType(isPrivacy ? 'terms' : 'privacy')}
              className="px-4 py-2.5 rounded-full border border-[var(--line)] bg-white hover:bg-[var(--line)]/50 text-xs font-semibold text-[var(--ink)] transition-all cursor-pointer inline-flex items-center gap-1.5"
            >
              <span>Read {isPrivacy ? 'Terms & Conditions' : 'Privacy Policy'}</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[var(--c1)]" />
            </button>

            {onContactClick && (
              <button
                type="button"
                onClick={onContactClick}
                className="px-4 py-2.5 rounded-full bg-[var(--ink)] text-[var(--bg)] hover:opacity-90 text-xs font-semibold transition-all cursor-pointer inline-flex items-center gap-1.5"
              >
                <Mail className="w-3.5 h-3.5 text-[var(--c3)]" />
                <span>Contact Legal Desk</span>
              </button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
