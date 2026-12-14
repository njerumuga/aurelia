export interface BrandConfig {
  brandPrimary: string;
  brandSecondary: string;
  tagline: string;
  heroHeadlineTop: string;
  heroHeadlineAccent: string;
  heroImageUrl: string;
  heroVideoUrl: string;
  conciergeEmail: string;
  conciergePhone: string;
  whatsappNumber: string;
  officeAddress: string;
  vaultPasscode: string;
}

export const DEFAULT_BRAND_CONFIG: BrandConfig = {
  brandPrimary: 'AURELIA',
  brandSecondary: 'Estates',
  tagline: 'ARCHITECTURAL & PRIVATE REALTY — EAST AFRICA',
  heroHeadlineTop: 'The Art of',
  heroHeadlineAccent: 'Extraordinary Living.',
  // Moody twilight architectural masterpiece with warm interior glow
  heroImageUrl:
    'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=2400&q=90',
  heroVideoUrl: '',
  conciergeEmail: 'concierge@aureliaestates.com',
  conciergePhone: '+254 700 000 000',
  whatsappNumber: '254700000000',
  officeAddress: 'The Pavilion, Riverside Drive, Nairobi',
  vaultPasscode: 'VIP2026',
};
