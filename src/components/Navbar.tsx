import React, { useState } from 'react';
import { Menu, X, Lock, ShieldCheck, Bookmark } from 'lucide-react';
import { BrandConfig } from '../config/brand';
import { CurrencyCode } from '../types/estate';

export type ActiveRoute = 'home' | 'sale' | 'off-plan' | 'rental' | 'vault' | 'compare' | 'contact' | 'admin' | 'list';

interface NavbarProps {
  brand: BrandConfig;
  activeRoute: ActiveRoute;
  onNavigate: (route: ActiveRoute) => void;
  currency: CurrencyCode;
  onCurrencyChange: (c: CurrencyCode) => void;
  isAdminAuthenticated: boolean;
  shortlistCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  brand,
  activeRoute,
  onNavigate,
  currency,
  onCurrencyChange,
  isAdminAuthenticated,
  shortlistCount,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: { id: ActiveRoute; label: string; icon?: React.ReactNode }[] = [
    { id: 'home', label: 'Home' },
    { id: 'sale', label: 'For Sale' },
    { id: 'off-plan', label: 'Off-Plan' },
    { id: 'rental', label: 'Rentals' },
    { id: 'vault', label: 'Private Vault', icon: <Lock className="w-3 h-3 text-[#9E6B43]" /> },
    { id: 'contact', label: 'Concierge' },
    {
      id: 'admin',
      label: isAdminAuthenticated ? 'Command Center' : 'Admin',
      icon: isAdminAuthenticated ? <ShieldCheck className="w-3.5 h-3.5 text-[#0F2922]" /> : undefined,
    },
  ];

  const handleNav = (id: ActiveRoute) => {
    onNavigate(id);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F7F5F0]/95 backdrop-blur-md border-b border-[#DCD7CD]">
      <div className="max-w-[1440px] mx-auto px-6 md:px-12 h-24 flex items-center justify-between">
        <button
          onClick={() => handleNav('home')}
          className="flex items-baseline gap-2 text-left focus:outline-none"
        >
          <span className="font-serif text-2xl md:text-[27px] tracking-[0.18em] text-[#0F2922] uppercase font-semibold">
            {brand.brandPrimary}
          </span>
          <span className="font-serif italic text-xl md:text-[25px] text-[#9E6B43] tracking-wide">
            {brand.brandSecondary}
          </span>
        </button>

        <nav className="hidden xl:flex items-center gap-7">
          {navItems.map((item) => {
            const isActive = activeRoute === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNav(item.id)}
                className={`flex items-center gap-1.5 text-[11px] uppercase tracking-[0.24em] transition-colors ${
                  isActive
                    ? 'text-[#0F2922] font-semibold border-b-2 border-[#9E6B43] pb-1'
                    : 'text-[#575E5B] hover:text-[#0F2922]'
                }`}
              >
                {item.icon}
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center gap-4">
          <button
            onClick={() => handleNav('compare')}
            className={`px-3.5 py-2 border text-[10px] uppercase tracking-[0.2em] flex items-center gap-1.5 transition-colors ${
              activeRoute === 'compare'
                ? 'bg-[#0F2922] text-[#F7F5F0] border-[#0F2922]'
                : 'border-[#DCD7CD] text-[#1A1F1D] hover:border-[#0F2922]'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5 text-[#9E6B43]" />
            Shortlist ({shortlistCount})
          </button>

          <select
            value={currency}
            onChange={(e) => onCurrencyChange(e.target.value as CurrencyCode)}
            className="bg-[#EFECE6] border border-[#DCD7CD] px-3 py-2 text-[11px] font-semibold tracking-[0.18em] text-[#0F2922] focus:outline-none"
          >
            {(['KES', 'USD', 'EUR', 'GBP', 'AED'] as CurrencyCode[]).map((code) => (
              <option key={code} value={code}>{code}</option>
            ))}
          </select>

          <button
            onClick={() => handleNav('list')}
            className="px-6 py-3 bg-[#0F2922] text-[#F7F5F0] hover:bg-[#9E6B43] transition-colors text-[10px] font-semibold uppercase tracking-[0.26em]"
          >
            List Estate
          </button>
        </div>

        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="xl:hidden p-2 text-[#0F2922]"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="xl:hidden bg-[#F7F5F0] border-b border-[#DCD7CD] px-6 py-8 space-y-5">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNav(item.id)}
              className="flex items-center gap-2 text-left text-xs uppercase tracking-[0.25em] py-1.5 text-[#0F2922] w-full"
            >
              {item.icon} {item.label}
            </button>
          ))}
          <div className="pt-4 border-t border-[#DCD7CD] flex items-center justify-between gap-3">
            <button
              onClick={() => handleNav('compare')}
              className="px-4 py-2.5 border border-[#0F2922] text-[10px] uppercase tracking-[0.2em]"
            >
              Shortlist ({shortlistCount})
            </button>
            <select
              value={currency}
              onChange={(e) => onCurrencyChange(e.target.value as CurrencyCode)}
              className="bg-[#EFECE6] border border-[#DCD7CD] px-3 py-2.5 text-xs font-semibold"
            >
              {(['KES', 'USD', 'EUR', 'GBP', 'AED'] as CurrencyCode[]).map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>
      )}
    </header>
  );
};
