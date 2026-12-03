import React from 'react';
import { Mark } from './Art';
import { SITE } from '../site';
import { go } from '../router';

export const Logo: React.FC<{ size?: 'lg' | 'sm' }> = ({ size = 'lg' }) => (
  <a href="/" onClick={(e) => { e.preventDefault(); go('/'); }} className="flex items-center gap-3 font-display font-medium text-ink"
     style={{ fontSize: size === 'lg' ? 26 : 22 }}>
    <Mark className="w-7 h-7 text-brass" />{SITE.name}
  </a>
);

export const SiteNav: React.FC = () => (
  <header className="max-w-[1180px] mx-auto px-[max(5vw,20px)] py-6 flex justify-between items-center border-b border-line">
    <Logo />
    <nav className="flex items-center gap-7 text-[15px] font-normal">
      <a href="/#approach" className="hidden md:inline hover:text-brass">Our approach</a>
      <a href="/#services" className="hidden md:inline hover:text-brass">Services</a>
      <a href="/#questions" className="hidden md:inline hover:text-brass">Questions</a>
      <a href="/apply" onClick={(e) => { e.preventDefault(); go('/apply'); }} className="link">Apply</a>
    </nav>
  </header>
);

export const SiteFooter: React.FC = () => (
  <footer className="border-t border-line">
    <div className="max-w-[1180px] mx-auto px-[max(5vw,20px)] py-8 flex flex-wrap justify-between gap-4 text-[14px] text-soft">
      <span>© {new Date().getFullYear()} {SITE.name}. Private matchmaking for Muslim families.</span>
      <span className="flex gap-5">
        <a href="/privacy" onClick={(e) => { e.preventDefault(); go('/privacy'); }} className="hover:text-ink">Privacy</a>
        <a href={`mailto:${SITE.contactEmail}`} className="hover:text-ink">{SITE.contactEmail}</a>
      </span>
    </div>
  </footer>
);
