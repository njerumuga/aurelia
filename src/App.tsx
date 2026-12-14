import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Lock,
  Search,
  Shield,
  Sparkles,
  CheckCircle2,
  MapPin,
  Phone,
  Mail,
  Bookmark,
  Trash2,
} from 'lucide-react';
import { DEFAULT_BRAND_CONFIG, BrandConfig } from './config/brand';
import {
  CurrencyCode,
  EstateCategory,
  Property,
  SellerSubmission,
  ViewingInquiry,
} from './types/estate';
import { SEED_INQUIRIES, SEED_PROPERTIES, SEED_SUBMISSIONS } from './data/seedData';
import { isSupabaseConfigured, supabase } from './lib/supabase';
import { ActiveRoute, Navbar } from './components/Navbar';
import { PropertyCard } from './components/PropertyCard';
import { PropertyDossierModal } from './components/PropertyDossierModal';
import { AdminCommandCenter } from './components/AdminCommandCenter';
import { formatEstatePrice } from './utils/currency';
import { PrivateAdvisorDrawer } from './components/PrivateAdvisorDrawer';

export function App() {
  const [brand, setBrand] = useState<BrandConfig>(DEFAULT_BRAND_CONFIG);
  const [activeRoute, setActiveRoute] = useState<ActiveRoute>('home');
  const [currency, setCurrency] = useState<CurrencyCode>('KES');

  const [properties, setProperties] = useState<Property[]>(SEED_PROPERTIES);
  const [inquiries, setInquiries] = useState<ViewingInquiry[]>(SEED_INQUIRIES);
  const [submissions, setSubmissions] = useState<SellerSubmission[]>(SEED_SUBMISSIONS);
  const [shortlistIds, setShortlistIds] = useState<string[]>(['est-001', 'est-003']);

  const [searchQuery, setSearchQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState<string>('ALL');
  const [minBeds, setMinBeds] = useState<number>(0);
  const [sortBy, setSortBy] = useState<'featured' | 'price-desc' | 'price-asc' | 'sqm-desc'>('featured');
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);

  const [vaultUnlocked, setVaultUnlocked] = useState(false);
  const [vaultInput, setVaultInput] = useState('');
  const [vaultError, setVaultError] = useState(false);

  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [adminEmail, setAdminEmail] = useState('concierge@aureliaestates.com');
  const [adminPassword, setAdminPassword] = useState('');
  const [authError, setAuthError] = useState('');

  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactInquiry, setContactInquiry] = useState('');
  const [contactSent, setContactSent] = useState(false);

  const [legacyDesignation, setLegacyDesignation] = useState('');
  const [legacyOwnerName, setLegacyOwnerName] = useState('');
  const [legacyOwnerEmail, setLegacyOwnerEmail] = useState('');
  const [legacyOwnerPhone, setLegacyOwnerPhone] = useState('');
  const [legacyLocation, setLegacyLocation] = useState('');
  const [legacyValuation, setLegacyValuation] = useState('');
  const [legacyCategory, setLegacyCategory] = useState<EstateCategory>('sale');
  const [legacyNotes, setLegacyNotes] = useState('');
  const [legacySent, setLegacySent] = useState(false);

  useEffect(() => {
    const client = supabase;
    if (!isSupabaseConfigured || !client) return;
    const loadSupabaseData = async () => {
      const { data: propsData } = await client
        .from('properties')
        .select('*')
        .order('created_at', { ascending: false });
      if (propsData && propsData.length > 0) {
        setProperties(propsData as Property[]);
      }
    };
    loadSupabaseData();
  }, []);

  const toggleShortlist = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setShortlistIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmitInquiry = async (payload: {
    property_id: string;
    property_title: string;
    client_name: string;
    client_email: string;
    client_phone: string;
    preferred_date: string;
    transfer_mode: string;
    message: string;
  }) => {
    const newLead: ViewingInquiry = {
      id: `inq-${Date.now()}`,
      ...payload,
      status: 'new',
      created_at: new Date().toISOString(),
    };
    setInquiries((prev) => [newLead, ...prev]);
    if (isSupabaseConfigured && supabase) {
      await supabase.from('inquiries').insert([payload]);
    }
  };

  const handleConciergeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await handleSubmitInquiry({
      property_id: '',
      property_title: 'General Private Advisory',
      client_name: contactName,
      client_email: contactEmail,
      client_phone: '',
      preferred_date: '',
      transfer_mode: 'Private Consultation',
      message: contactInquiry,
    });
    setContactSent(true);
    setContactName('');
    setContactEmail('');
    setContactInquiry('');
  };

  const handleLegacySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newSub: SellerSubmission = {
      id: `sub-${Date.now()}`,
      owner_name: legacyOwnerName,
      owner_email: legacyOwnerEmail,
      owner_phone: legacyOwnerPhone,
      estate_designation: legacyDesignation,
      location: legacyLocation,
      estimated_value_kes: Number(legacyValuation) || 0,
      category: legacyCategory,
      notes: legacyNotes,
      status: 'pending',
      created_at: new Date().toISOString(),
    };
    setSubmissions((prev) => [newSub, ...prev]);
    if (isSupabaseConfigured && supabase) {
      await supabase.from('seller_submissions').insert([
        {
          owner_name: legacyOwnerName,
          owner_email: legacyOwnerEmail,
          owner_phone: legacyOwnerPhone,
          estate_designation: legacyDesignation,
          location: legacyLocation,
          estimated_value_kes: Number(legacyValuation) || 0,
          category: legacyCategory,
          notes: legacyNotes,
        },
      ]);
    }
    setLegacySent(true);
  };

  const handleAdminAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.signInWithPassword({
        email: adminEmail,
        password: adminPassword,
      });
      if (error) {
        setAuthError(error.message);
        return;
      }
      setIsAdminAuthenticated(true);
      return;
    }
    if (adminPassword.length >= 4) {
      setIsAdminAuthenticated(true);
    } else {
      setAuthError('Enter a valid executive credential key.');
    }
  };

  const handleAddProperty = async (prop: Omit<Property, 'id'>) => {
    const created: Property = { ...prop, id: `est-${Date.now()}` };
    setProperties((prev) => [created, ...prev]);
    if (isSupabaseConfigured && supabase) {
      await supabase.from('properties').insert([prop]);
    }
  };

  const handleTogglePropertyFlag = async (id: string, field: 'is_featured' | 'is_off_market') => {
    setProperties((prev) =>
      prev.map((p) => (p.id === id ? { ...p, [field]: !p[field] } : p))
    );
    if (isSupabaseConfigured && supabase) {
      const target = properties.find((p) => p.id === id);
      if (target) {
        await supabase.from('properties').update({ [field]: !target[field] }).eq('id', id);
      }
    }
  };

  const handleUpdateProperty = async (id: string, prop: Partial<Property>) => {
    setProperties((prev) => prev.map((p) => (p.id === id ? { ...p, ...prop } : p)));
    if (isSupabaseConfigured && supabase) {
      await supabase.from("properties").update(prop).eq("id", id);
    }
  };

  const handleDeleteProperty = async (id: string) => {
    setProperties((prev) => prev.filter((p) => p.id !== id));
    if (isSupabaseConfigured && supabase) {
      await supabase.from('properties').delete().eq('id', id);
    }
  };

  const handleUpdateInquiryStatus = async (id: string, status: ViewingInquiry['status']) => {
    setInquiries((prev) => prev.map((i) => (i.id === id ? { ...i, status } : i)));
    if (isSupabaseConfigured && supabase) {
      await supabase.from('inquiries').update({ status }).eq('id', id);
    }
  };

  const filterCollection = (category: EstateCategory) =>
    properties
      .filter((p) => {
        if (p.is_off_market || p.category !== category) return false;
        if (regionFilter !== 'ALL' && p.region !== regionFilter) return false;
        if (minBeds > 0 && p.bedrooms < minBeds) return false;
        if (
          searchQuery &&
          !`${p.title} ${p.location} ${p.description}`.toLowerCase().includes(searchQuery.toLowerCase())
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-desc') return b.price_kes - a.price_kes;
        if (sortBy === 'price-asc') return a.price_kes - b.price_kes;
        if (sortBy === 'sqm-desc') return b.sqm - a.sqm;
        return Number(b.is_featured) - Number(a.is_featured);
      });

  const featuredProperties = properties.filter((p) => p.is_featured && !p.is_off_market);
  const offMarketProperties = properties.filter((p) => p.is_off_market);
  const shortlistedProperties = properties.filter((p) => shortlistIds.includes(p.id));

  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#1A1F1D] flex flex-col">
      <Navbar
        brand={brand}
        activeRoute={activeRoute}
        onNavigate={setActiveRoute}
        currency={currency}
        onCurrencyChange={setCurrency}
        isAdminAuthenticated={isAdminAuthenticated}
        shortlistCount={shortlistIds.length}
      />

      <main className="flex-1">
        {activeRoute === 'home' && (
          <div>
            {/* Full-Bleed Architectural Twilight Hero */}
            <section className="relative min-h-[90vh] flex flex-col justify-between overflow-hidden bg-[#0F2922] text-[#F7F5F0]">
              <img
                src={brand.heroImageUrl}
                alt="Architectural Estate at Dusk"
                className="absolute inset-0 w-full h-full object-cover object-center scale-[1.03] transition-transform duration-1000"
              />
              {/* Deep Emerald & Warm Vignette Overlay */}
              <div className="absolute inset-0 bg-gradient-to-r from-[#0F2922]/95 via-[#0F2922]/80 to-black/20" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0F2922] via-transparent to-black/30" />

              <div className="relative z-10 max-w-[1440px] mx-auto px-6 md:px-12 pt-24 pb-16 w-full my-auto">
                <div className="max-w-3xl space-y-7">
                  <div className="inline-flex items-center gap-3 px-4 py-1.5 border border-[#B8835A]/40 bg-[#0F2922]/60 backdrop-blur-md">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#B8835A]" />
                    <p className="text-[10px] font-semibold uppercase tracking-[0.34em] text-[#E2DDD3]">
                      {brand.tagline}
                    </p>
                  </div>

                  <h1 className="font-serif text-5xl sm:text-7xl md:text-[86px] leading-[1.01] font-normal tracking-tight">
                    <span className="block text-[#F7F5F0]">{brand.heroHeadlineTop}</span>
                    <span className="block italic text-[#D9A773] font-normal mt-1">
                      {brand.heroHeadlineAccent}
                    </span>
                  </h1>

                  <p className="text-base md:text-lg text-[#E2DDD3]/90 max-w-xl font-light leading-relaxed">
                    An invitation-only collection of landmark architectural residences, diplomatic compounds, and private coastal sanctuaries across Old Muthaiga, Karen, and Kilifi.
                  </p>

                  <div className="pt-3 flex flex-wrap items-center gap-5">
                    <button
                      onClick={() => setActiveRoute("sale")}
                      className="px-9 py-4 bg-[#F7F5F0] text-[#0F2922] hover:bg-[#B8835A] hover:text-white transition-all duration-300 text-[11px] font-semibold uppercase tracking-[0.28em] flex items-center gap-3 shadow-xl"
                    >
                      Enter The Gallery <ArrowRight className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => setActiveRoute("vault")}
                      className="px-7 py-4 bg-[#0F2922]/75 backdrop-blur-md border border-[#B8835A]/50 text-[#F7F5F0] hover:border-[#F7F5F0] transition-all text-[10px] font-semibold uppercase tracking-[0.26em] flex items-center gap-2.5"
                    >
                      <Lock className="w-3.5 h-3.5 text-[#D9A773]" /> Private Off-Market Vault
                    </button>
                  </div>
                </div>
              </div>

              {/* Architectural Credentials Bar */}
              <div className="relative z-10 border-t border-white/15 bg-[#0F2922]/85 backdrop-blur-md">
                <div className="max-w-[1440px] mx-auto px-6 md:px-12 py-6 grid grid-cols-2 md:grid-cols-4 gap-6">
                  <div>
                    <p className="font-serif text-2xl md:text-3xl text-[#D9A773]">KES 18.4B+</p>
                    <p className="text-[10px] uppercase tracking-[0.24em] text-[#E2DDD3]/75 mt-1">
                      Private Portfolio Represented
                    </p>
                  </div>
                  <div>
                    <p className="font-serif text-2xl md:text-3xl text-[#F7F5F0]">4 Enclaves</p>
                    <p className="text-[10px] uppercase tracking-[0.24em] text-[#E2DDD3]/75 mt-1">
                      Muthaiga • Karen • Riverside • Kilifi
                    </p>
                  </div>
                  <div>
                    <p className="font-serif text-2xl md:text-3xl text-[#F7F5F0]">100% NDA</p>
                    <p className="text-[10px] uppercase tracking-[0.24em] text-[#E2DDD3]/75 mt-1">
                      Discreet Off-Market Mandates
                    </p>
                  </div>
                  <div>
                    <p className="font-serif text-2xl md:text-3xl text-[#D9A773]">24/7 Concierge</p>
                    <p className="text-[10px] uppercase tracking-[0.24em] text-[#E2DDD3]/75 mt-1">
                      Chauffeur & Helipad Transfers
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Featured Portfolio */}
            <section className="max-w-[1440px] mx-auto px-6 md:px-12 py-24 space-y-14">
              <div className="flex flex-wrap items-end justify-between gap-6">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.34em] text-[#9E6B43]">
                    Curated Signatures
                  </p>
                  <h2 className="font-serif text-4xl md:text-6xl text-[#0F2922] mt-2 font-medium">
                    Featured Residences
                  </h2>
                </div>
                <button
                  onClick={() => setActiveRoute('sale')}
                  className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.26em] text-[#0F2922] hover:text-[#9E6B43]"
                >
                  Explore Full Collection <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {featuredProperties.map((prop) => (
                  <PropertyCard
                    key={prop.id}
                    property={prop}
                    currency={currency}
                    onSelect={setSelectedProperty}
                    isShortlisted={shortlistIds.includes(prop.id)}
                    onToggleShortlist={toggleShortlist}
                  />
                ))}
              </div>
            </section>

            {/* Deep Forest Emerald Editorial Banner */}
            <section className="bg-[#0F2922] text-[#F7F5F0]">
              <div className="max-w-[1440px] mx-auto px-6 md:px-12 py-20 grid lg:grid-cols-12 gap-12 items-center">
                <div className="lg:col-span-7 space-y-4">
                  <p className="text-[10px] uppercase tracking-[0.32em] text-[#B8835A]">
                    Discreet Representation
                  </p>
                  <h2 className="font-serif text-4xl md:text-5xl leading-tight">
                    Acquiring or divesting an extraordinary asset requires absolute discretion.
                  </h2>
                </div>
                <div className="lg:col-span-5 flex flex-wrap gap-4 lg:justify-end">
                  <button
                    onClick={() => setActiveRoute('contact')}
                    className="px-8 py-4 bg-[#F7F5F0] text-[#0F2922] hover:bg-[#9E6B43] hover:text-white transition-colors text-[11px] font-semibold uppercase tracking-[0.26em]"
                  >
                    Private Concierge
                  </button>
                  <button
                    onClick={() => setActiveRoute('list')}
                    className="px-8 py-4 border border-[#F7F5F0]/40 text-[#F7F5F0] hover:border-[#B8835A] text-[11px] uppercase tracking-[0.26em]"
                  >
                    List Your Legacy
                  </button>
                </div>
              </div>
            </section>
          </div>
        )}

        {(activeRoute === 'sale' || activeRoute === 'off-plan' || activeRoute === 'rental') && (
          <section className="max-w-[1440px] mx-auto px-6 md:px-12 py-20 space-y-12">
            <div className="space-y-3">
              <p className="text-[10px] font-semibold uppercase tracking-[0.34em] text-[#9E6B43]">
                Private Selection
              </p>
              <h1 className="font-serif text-5xl md:text-7xl text-[#0F2922] font-medium">
                {activeRoute === 'sale'
                  ? 'For Sale'
                  : activeRoute === 'off-plan'
                  ? 'Future Concepts'
                  : 'Rentals'}
              </h1>
              <div className="w-20 h-[2px] bg-[#9E6B43]" />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 p-5 bg-[#FDFCFA] border border-[#DCD7CD]">
              <div className="flex items-center gap-3 flex-1 min-w-[240px]">
                <Search className="w-4 h-4 text-[#9E6B43]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by enclave (Old Muthaiga, Karen, Kilifi, Runda...)"
                  className="w-full bg-transparent text-sm text-[#1A1F1D] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={minBeds}
                  onChange={(e) => setMinBeds(Number(e.target.value))}
                  className="bg-[#F7F5F0] border border-[#DCD7CD] px-3 py-2 text-[10px] uppercase tracking-[0.2em]"
                >
                  <option value={0}>Any Suites</option>
                  <option value={4}>4+ Suites</option>
                  <option value={5}>5+ Suites</option>
                  <option value={6}>6+ Suites</option>
                </select>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                  className="bg-[#F7F5F0] border border-[#DCD7CD] px-3 py-2 text-[10px] uppercase tracking-[0.2em]"
                >
                  <option value="featured">Sort: Curated</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="sqm-desc">Largest Floorplate</option>
                </select>
                {['ALL', 'Nairobi', 'Kenyan Coast'].map((reg) => (
                  <button
                    key={reg}
                    onClick={() => setRegionFilter(reg)}
                    className={`px-4 py-2 text-[10px] uppercase tracking-[0.22em] border ${
                      regionFilter === reg
                        ? 'bg-[#0F2922] text-[#F7F5F0] border-[#0F2922] font-semibold'
                        : 'border-[#DCD7CD] text-[#575E5B]'
                    }`}
                  >
                    {reg}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filterCollection(activeRoute).map((prop) => (
                <PropertyCard
                  key={prop.id}
                  property={prop}
                  currency={currency}
                  onSelect={setSelectedProperty}
                  isShortlisted={shortlistIds.includes(prop.id)}
                  onToggleShortlist={toggleShortlist}
                />
              ))}
            </div>
          </section>
        )}

        {/* SIDE-BY-SIDE ESTATE COMPARATOR */}
        {activeRoute === 'compare' && (
          <section className="max-w-[1440px] mx-auto px-6 md:px-12 py-20 space-y-12">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.34em] text-[#9E6B43]">
                Family Office Advisory
              </p>
              <h1 className="font-serif text-5xl text-[#0F2922] mt-2 font-medium">
                Estate Shortlist Comparison
              </h1>
            </div>

            {shortlistedProperties.length === 0 ? (
              <div className="p-16 bg-[#FDFCFA] border border-[#DCD7CD] text-center space-y-4">
                <Bookmark className="w-8 h-8 text-[#9E6B43] mx-auto" />
                <p className="font-serif text-2xl text-[#0F2922]">Your shortlist is currently empty.</p>
                <button
                  onClick={() => setActiveRoute('sale')}
                  className="px-6 py-3 bg-[#0F2922] text-[#F7F5F0] text-[10px] uppercase tracking-[0.25em]"
                >
                  Browse Portfolio
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto bg-[#FDFCFA] border border-[#DCD7CD]">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#DCD7CD]">
                      <th className="p-6 text-[10px] uppercase tracking-[0.25em] text-[#575E5B] w-48">
                        Specification
                      </th>
                      {shortlistedProperties.map((p) => (
                        <th key={p.id} className="p-6 min-w-[260px]">
                          <img src={p.images[0]} alt={p.title} className="w-full h-40 object-cover mb-4" />
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="font-serif text-2xl text-[#0F2922]">{p.title}</p>
                              <p className="text-xs text-[#9E6B43]">{p.location}</p>
                            </div>
                            <button
                              onClick={(e) => toggleShortlist(p.id, e)}
                              className="text-[#575E5B] hover:text-red-600"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFECE6] text-sm">
                    <tr>
                      <td className="p-5 font-semibold text-[#575E5B]">Valuation</td>
                      {shortlistedProperties.map((p) => (
                        <td key={p.id} className="p-5 font-serif text-xl font-semibold text-[#0F2922]">
                          {formatEstatePrice(p.price_kes, currency, p.category)}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-5 font-semibold text-[#575E5B]">Price per m²</td>
                      {shortlistedProperties.map((p) => (
                        <td key={p.id} className="p-5">
                          {formatEstatePrice(Math.round(p.price_kes / p.sqm), currency)} / m²
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-5 font-semibold text-[#575E5B]">Suites & Baths</td>
                      {shortlistedProperties.map((p) => (
                        <td key={p.id} className="p-5">
                          {p.bedrooms} Suites • {p.bathrooms} Baths
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-5 font-semibold text-[#575E5B]">Floorplate & Grounds</td>
                      {shortlistedProperties.map((p) => (
                        <td key={p.id} className="p-5">
                          {p.sqm.toLocaleString()} m² {p.acres > 0 ? `• ${p.acres} Acres` : ''}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-5 font-semibold text-[#575E5B]">Dossier</td>
                      {shortlistedProperties.map((p) => (
                        <td key={p.id} className="p-5">
                          <button
                            onClick={() => setSelectedProperty(p)}
                            className="px-5 py-2.5 bg-[#0F2922] text-[#F7F5F0] text-[10px] uppercase tracking-[0.22em]"
                          >
                            Open Full Dossier
                          </button>
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {/* PRIVATE VAULT */}
        {activeRoute === 'vault' && (
          <section className="max-w-[1440px] mx-auto px-6 md:px-12 py-20">
            {!vaultUnlocked ? (
              <div className="max-w-lg mx-auto my-12 p-10 md:p-12 bg-[#0F2922] text-[#F7F5F0] text-center space-y-6 shadow-2xl">
                <div className="w-12 h-12 mx-auto border border-[#B8835A] flex items-center justify-center text-[#B8835A]">
                  <Lock className="w-5 h-5" />
                </div>
                <p className="text-[10px] uppercase tracking-[0.32em] text-[#B8835A]">
                  Whisper Listings • NDA Protected
                </p>
                <h1 className="font-serif text-4xl">The Private Vault</h1>
                <p className="text-sm text-[#E2DDD3] leading-relaxed">
                  Off-market diplomatic estates reserved for verified principals. Enter your private client access key to unlock.
                </p>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (vaultInput.trim().toUpperCase() === brand.vaultPasscode.toUpperCase()) {
                      setVaultUnlocked(true);
                      setVaultError(false);
                    } else {
                      setVaultError(true);
                    }
                  }}
                  className="space-y-4 pt-2"
                >
                  <input
                    type="password"
                    value={vaultInput}
                    onChange={(e) => setVaultInput(e.target.value)}
                    placeholder={`Access Passcode (Demo: ${brand.vaultPasscode})`}
                    className="w-full bg-[#14362D] border border-white/20 px-4 py-3.5 text-center text-sm tracking-[0.25em] text-[#F7F5F0]"
                  />
                  {vaultError && (
                    <p className="text-xs text-amber-300">
                      Invalid access key. Use demo key {brand.vaultPasscode}.
                    </p>
                  )}
                  <button
                    type="submit"
                    className="w-full py-4 bg-[#9E6B43] text-white text-[11px] font-semibold uppercase tracking-[0.28em]"
                  >
                    Unlock Whisper Portfolio
                  </button>
                </form>
              </div>
            ) : (
              <div className="space-y-12">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.32em] text-[#9E6B43] flex items-center gap-2">
                      <Shield className="w-3.5 h-3.5" /> Verified Principal Access
                    </p>
                    <h1 className="font-serif text-5xl text-[#0F2922] mt-2">
                      Off-Market Private Mandates
                    </h1>
                  </div>
                  <button
                    onClick={() => setVaultUnlocked(false)}
                    className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#575E5B]"
                  >
                    Lock Vault
                  </button>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {offMarketProperties.map((prop) => (
                    <PropertyCard
                      key={prop.id}
                      property={prop}
                      currency={currency}
                      onSelect={setSelectedProperty}
                      isShortlisted={shortlistIds.includes(prop.id)}
                      onToggleShortlist={toggleShortlist}
                    />
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {/* CONTACT */}
        {activeRoute === 'contact' && (
          <section className="max-w-[1440px] mx-auto px-6 md:px-12 py-20">
            <div className="grid lg:grid-cols-12 gap-16 items-start">
              <div className="lg:col-span-5 space-y-6">
                <p className="text-[10px] font-semibold uppercase tracking-[0.34em] text-[#9E6B43]">
                  Private Concierge
                </p>
                <h1 className="font-serif text-5xl md:text-7xl text-[#0F2922] leading-[1.05] font-medium">
                  Begin your acquisition.
                </h1>
                <p className="text-base text-[#575E5B] leading-relaxed">
                  Our consultants are available for discreet viewings of our private estate portfolio and family-office advisory.
                </p>

                <div className="pt-6 space-y-4 border-t border-[#DCD7CD] text-sm text-[#1A1F1D]">
                  <p className="flex items-center gap-3">
                    <MapPin className="w-4 h-4 text-[#9E6B43]" /> {brand.officeAddress}
                  </p>
                  <p className="flex items-center gap-3">
                    <Phone className="w-4 h-4 text-[#9E6B43]" /> {brand.conciergePhone}
                  </p>
                  <p className="flex items-center gap-3">
                    <Mail className="w-4 h-4 text-[#9E6B43]" /> {brand.conciergeEmail}
                  </p>
                </div>
              </div>

              <div className="lg:col-span-7 bg-[#FDFCFA] border border-[#DCD7CD] p-8 md:p-14">
                {contactSent ? (
                  <div className="py-12 text-center space-y-4">
                    <CheckCircle2 className="w-10 h-10 text-[#0F2922] mx-auto" />
                    <h2 className="font-serif text-3xl text-[#0F2922]">
                      Private Consultation Requested
                    </h2>
                    <button
                      onClick={() => setContactSent(false)}
                      className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#9E6B43] underline"
                    >
                      Send Another Message
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleConciergeSubmit} className="space-y-8">
                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.28em] text-[#575E5B] mb-2">
                        Identity
                      </label>
                      <input
                        required
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        placeholder="Full Name"
                        className="w-full bg-transparent border-b border-[#DCD7CD] py-3 font-serif italic text-xl focus:border-[#0F2922] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.28em] text-[#575E5B] mb-2">
                        Direct Correspondence
                      </label>
                      <input
                        required
                        type="email"
                        value={contactEmail}
                        onChange={(e) => setContactEmail(e.target.value)}
                        placeholder="Email Address"
                        className="w-full bg-transparent border-b border-[#DCD7CD] py-3 font-serif italic text-xl focus:border-[#0F2922] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.28em] text-[#575E5B] mb-2">
                        Inquiry
                      </label>
                      <textarea
                        required
                        rows={3}
                        value={contactInquiry}
                        onChange={(e) => setContactInquiry(e.target.value)}
                        placeholder="How may we assist?"
                        className="w-full bg-transparent border-b border-[#DCD7CD] py-3 font-serif italic text-xl focus:border-[#0F2922] focus:outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full py-5 bg-[#0F2922] text-[#F7F5F0] hover:bg-[#9E6B43] transition-colors text-[11px] font-semibold uppercase tracking-[0.3em]"
                    >
                      Request Private Consultation
                    </button>
                  </form>
                )}
              </div>
            </div>
          </section>
        )}

        {/* LIST YOUR LEGACY */}
        {activeRoute === 'list' && (
          <section className="max-w-4xl mx-auto px-6 md:px-12 py-20 space-y-12">
            <div className="text-center space-y-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.34em] text-[#9E6B43]">
                Boutique Partnership
              </p>
              <h1 className="font-serif text-5xl md:text-7xl text-[#0F2922] font-medium">
                List your <span className="italic text-[#9E6B43]">Legacy.</span>
              </h1>
            </div>

            <div className="bg-[#FDFCFA] border border-[#DCD7CD] p-8 md:p-14">
              {legacySent ? (
                <div className="py-10 text-center space-y-4">
                  <Sparkles className="w-10 h-10 text-[#9E6B43] mx-auto" />
                  <h2 className="font-serif text-3xl text-[#0F2922]">Mandate Dossier Received</h2>
                  <button
                    onClick={() => setLegacySent(false)}
                    className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#9E6B43] underline"
                  >
                    Submit Another Estate
                  </button>
                </div>
              ) : (
                <form onSubmit={handleLegacySubmit} className="space-y-8">
                  <div className="grid md:grid-cols-2 gap-8">
                    <input
                      required
                      value={legacyDesignation}
                      onChange={(e) => setLegacyDesignation(e.target.value)}
                      placeholder="Estate Designation"
                      className="w-full bg-transparent border-b border-[#DCD7CD] py-3 font-serif italic text-lg focus:border-[#0F2922] focus:outline-none"
                    />
                    <input
                      required
                      value={legacyLocation}
                      onChange={(e) => setLegacyLocation(e.target.value)}
                      placeholder="Enclave / Location"
                      className="w-full bg-transparent border-b border-[#DCD7CD] py-3 font-serif italic text-lg focus:border-[#0F2922] focus:outline-none"
                    />
                  </div>
                  <div className="grid md:grid-cols-3 gap-8">
                    <input
                      required
                      value={legacyOwnerName}
                      onChange={(e) => setLegacyOwnerName(e.target.value)}
                      placeholder="Principal Name"
                      className="w-full bg-transparent border-b border-[#DCD7CD] py-3 text-sm focus:border-[#0F2922] focus:outline-none"
                    />
                    <input
                      required
                      type="email"
                      value={legacyOwnerEmail}
                      onChange={(e) => setLegacyOwnerEmail(e.target.value)}
                      placeholder="Direct Email"
                      className="w-full bg-transparent border-b border-[#DCD7CD] py-3 text-sm focus:border-[#0F2922] focus:outline-none"
                    />
                    <input
                      required
                      value={legacyOwnerPhone}
                      onChange={(e) => setLegacyOwnerPhone(e.target.value)}
                      placeholder="Telephone"
                      className="w-full bg-transparent border-b border-[#DCD7CD] py-3 text-sm focus:border-[#0F2922] focus:outline-none"
                    />
                  </div>
                  <div className="grid md:grid-cols-2 gap-8">
                    <select
                      value={legacyCategory}
                      onChange={(e) => setLegacyCategory(e.target.value as EstateCategory)}
                      className="w-full bg-[#FDFCFA] border-b border-[#DCD7CD] py-3 text-sm"
                    >
                      <option value="sale">Private Sale Acquisition</option>
                      <option value="rental">Diplomatic / Executive Lease</option>
                      <option value="off-plan">Luxury Development Partnership</option>
                    </select>
                    <input
                      type="number"
                      value={legacyValuation}
                      onChange={(e) => setLegacyValuation(e.target.value)}
                      placeholder="Estimated Valuation (KES)"
                      className="w-full bg-transparent border-b border-[#DCD7CD] py-3 text-sm focus:border-[#0F2922] focus:outline-none"
                    />
                  </div>
                  <textarea
                    rows={3}
                    value={legacyNotes}
                    onChange={(e) => setLegacyNotes(e.target.value)}
                    placeholder="Architectural Highlights & Acreage"
                    className="w-full bg-transparent border-b border-[#DCD7CD] py-3 text-sm focus:border-[#0F2922] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="w-full py-5 bg-[#0F2922] text-[#F7F5F0] hover:bg-[#9E6B43] transition-colors text-[11px] font-semibold uppercase tracking-[0.3em]"
                  >
                    Submit Estate For Representation
                  </button>
                </form>
              )}
            </div>
          </section>
        )}

        {/* ADMIN */}
        {activeRoute === 'admin' && (
          <>
            {!isAdminAuthenticated ? (
              <section className="min-h-[75vh] flex items-center justify-center px-6 py-16">
                <div className="w-full max-w-md bg-[#0F2922] text-[#F7F5F0] p-10 md:p-12 space-y-8 shadow-2xl">
                  <h1 className="font-serif italic text-3xl text-center">Authenticate</h1>
                  <form onSubmit={handleAdminAuth} className="space-y-5">
                    <input
                      required
                      type="email"
                      value={adminEmail}
                      onChange={(e) => setAdminEmail(e.target.value)}
                      className="w-full bg-[#F7F5F0] text-[#1A1F1D] px-4 py-3.5 text-sm font-medium"
                    />
                    <input
                      required
                      type="password"
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-[#F7F5F0] text-[#1A1F1D] px-4 py-3.5 text-sm font-medium"
                    />
                    {authError && <p className="text-xs text-amber-300 text-center">{authError}</p>}
                    <button
                      type="submit"
                      className="w-full py-4 bg-[#9E6B43] text-white hover:bg-[#B8835A] text-[11px] font-semibold uppercase tracking-[0.28em]"
                    >
                      Verify Identity
                    </button>
                  </form>
                </div>
              </section>
            ) : (
              <AdminCommandCenter
                brand={brand}
                onUpdateBrand={setBrand}
                properties={properties}
                inquiries={inquiries}
                submissions={submissions}
                currency={currency}
                onAddProperty={handleAddProperty}
                onUpdateProperty={handleUpdateProperty}
                onTogglePropertyFlag={handleTogglePropertyFlag}
                onDeleteProperty={handleDeleteProperty}
                onUpdateInquiryStatus={handleUpdateInquiryStatus}
                onLogout={() => setIsAdminAuthenticated(false)}
              />
            )}
          </>
        )}
      </main>

      <footer className="border-t border-[#DCD7CD] bg-[#EFECE6] py-12 px-6 md:px-12">
        <div className="max-w-[1440px] mx-auto flex flex-col md:flex-row items-center justify-between gap-6 text-xs text-[#575E5B]">
          <div className="flex items-baseline gap-2">
            <span className="font-serif text-lg tracking-[0.2em] text-[#0F2922] uppercase font-semibold">
              {brand.brandPrimary}
            </span>
            <span className="font-serif italic text-base text-[#9E6B43]">
              {brand.brandSecondary}
            </span>
          </div>
          <p className="text-[10px] uppercase tracking-[0.24em]">
            {brand.officeAddress} • {brand.conciergeEmail}
          </p>
          <p className="text-[10px] uppercase tracking-[0.2em]">
            © 2026 {brand.brandPrimary} {brand.brandSecondary}. All Rights Reserved.
          </p>
        </div>
      </footer>

      <PrivateAdvisorDrawer
        properties={properties}
        currency={currency}
        onSelectProperty={setSelectedProperty}
      />

      <PropertyDossierModal
        property={selectedProperty}
        currency={currency}
        brand={brand}
        onClose={() => setSelectedProperty(null)}
        onSubmitInquiry={handleSubmitInquiry}
      />
    </div>
  );
}

export default App;
