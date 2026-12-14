import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  Lock,
  Unlock,
  Star,
  LogOut,
  Building2,
  Users,
  FileCheck2,
  Palette,
  CheckCircle2,
  Upload,
  Video,
  X,
  Edit3,
  FileText,
  ArrowUp,
  AlertTriangle,
} from 'lucide-react';
import {
  CurrencyCode,
  EstateCategory,
  Property,
  SellerSubmission,
  ViewingInquiry,
} from '../types/estate';
import { BrandConfig } from '../config/brand';
import { formatEstatePrice } from '../utils/currency';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

interface AdminCommandCenterProps {
  brand: BrandConfig;
  onUpdateBrand: (updated: BrandConfig) => void;
  properties: Property[];
  inquiries: ViewingInquiry[];
  submissions: SellerSubmission[];
  currency: CurrencyCode;
  onAddProperty: (prop: Omit<Property, 'id'>) => Promise<void>;
  onUpdateProperty: (id: string, prop: Partial<Property>) => Promise<void>;
  onTogglePropertyFlag: (id: string, field: 'is_featured' | 'is_off_market') => Promise<void>;
  onDeleteProperty: (id: string) => Promise<void>;
  onUpdateInquiryStatus: (id: string, status: ViewingInquiry['status']) => Promise<void>;
  onLogout: () => void;
}

export const AdminCommandCenter: React.FC<AdminCommandCenterProps> = ({
  brand,
  onUpdateBrand,
  properties,
  inquiries,
  submissions,
  currency,
  onAddProperty,
  onUpdateProperty,
  onTogglePropertyFlag,
  onDeleteProperty,
  onUpdateInquiryStatus,
  onLogout,
}) => {
  const [tab, setTab] = useState<'portfolio' | 'inquiries' | 'submissions' | 'branding'>('portfolio');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<{ type: 'error' | 'success'; text: string } | null>(null);

  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [category, setCategory] = useState<EstateCategory>('sale');
  const [location, setLocation] = useState('Old Muthaiga');
  const [region, setRegion] = useState('Nairobi');
  const [priceKes, setPriceKes] = useState('350000000');
  const [bedrooms, setBedrooms] = useState('5');
  const [bathrooms, setBathrooms] = useState('6');
  const [sqm, setSqm] = useState('850');
  const [acres, setAcres] = useState('0.75');
  const [description, setDescription] = useState('');
  const [amenitiesText, setAmenitiesText] = useState(
    'Heated Infinity Pool, Solar Microgrid, Wine Cellar, Staff Quarters'
  );
  const [images, setImages] = useState<string[]>([]);
  const [newPhotoUrl, setNewPhotoUrl] = useState('');
  const [videos, setVideos] = useState<string[]>([]);
  const [newVideoUrl, setNewVideoUrl] = useState('');
  const [floorplanUrl, setFloorplanUrl] = useState('');
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [isOffMarket, setIsOffMarket] = useState(false);

  const [brandForm, setBrandForm] = useState<BrandConfig>(brand);
  const [brandSaved, setBrandSaved] = useState(false);

  const uploadSingleFile = async (file: File, prefix = 'media'): Promise<string | null> => {
    if (!isSupabaseConfigured || !supabase) {
      setStatusMessage({
        type: 'error',
        text: 'Supabase environment variables are missing on this deployment. Add VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY in Vercel and redeploy.',
      });
      return null;
    }

    const ext = file.name.split('.').pop();
    const fileName = `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const { error } = await supabase.storage
      .from('estate-media')
      .upload(fileName, file, { upsert: true });

    if (error) {
      setStatusMessage({
        type: 'error',
        text: `Storage upload failed: ${error.message}. Ensure you logged in with your Supabase Admin email and ran the storage SQL policy.`,
      });
      return null;
    }

    const { data } = supabase.storage.from('estate-media').getPublicUrl(fileName);
    return data.publicUrl;
  };

  const handleMultiPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploadingMedia(true);
    setStatusMessage(null);
    const uploaded: string[] = [];
    for (const file of Array.from(files)) {
      const url = await uploadSingleFile(file, 'photo');
      if (url) uploaded.push(url);
    }
    if (uploaded.length > 0) {
      setImages((prev) => [...prev, ...uploaded]);
      setStatusMessage({ type: 'success', text: `Uploaded ${uploaded.length} photo(s) to cloud storage.` });
    }
    setUploadingMedia(false);
  };

  const handleMultiVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploadingMedia(true);
    setStatusMessage(null);
    const uploaded: string[] = [];
    for (const file of Array.from(files)) {
      const url = await uploadSingleFile(file, 'video');
      if (url) uploaded.push(url);
    }
    if (uploaded.length > 0) {
      setVideos((prev) => [...prev, ...uploaded]);
      setStatusMessage({ type: 'success', text: `Uploaded ${uploaded.length} video(s) to cloud storage.` });
    }
    setUploadingMedia(false);
  };

  const handleFloorplanUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingMedia(true);
    const url = await uploadSingleFile(file, 'floorplan');
    if (url) setFloorplanUrl(url);
    setUploadingMedia(false);
  };

  const openNewForm = () => {
    setEditingId(null);
    setStatusMessage(null);
    setTitle('');
    setSubtitle('');
    setCategory('sale');
    setLocation('Old Muthaiga');
    setRegion('Nairobi');
    setPriceKes('350000000');
    setBedrooms('5');
    setBathrooms('6');
    setSqm('850');
    setAcres('0.75');
    setDescription('');
    setAmenitiesText('Heated Infinity Pool, Solar Microgrid, Wine Cellar, Staff Quarters');
    setImages([]);
    setVideos([]);
    setFloorplanUrl('');
    setIsOffMarket(false);
    setShowForm(true);
  };

  const openEditForm = (p: Property) => {
    setEditingId(p.id);
    setStatusMessage(null);
    setTitle(p.title);
    setSubtitle(p.subtitle || '');
    setCategory(p.category);
    setLocation(p.location);
    setRegion(p.region);
    setPriceKes(String(p.price_kes));
    setBedrooms(String(p.bedrooms));
    setBathrooms(String(p.bathrooms));
    setSqm(String(p.sqm));
    setAcres(String(p.acres));
    setDescription(p.description);
    setAmenitiesText(p.amenities.join(', '));
    setImages(p.images || []);
    const existingVideos = p.videos && p.videos.length > 0 ? p.videos : p.video_url ? [p.video_url] : [];
    setVideos(existingVideos);
    setFloorplanUrl(p.floorplan_url || '');
    setIsOffMarket(p.is_off_market);
    setShowForm(true);
    window.scrollTo({ top: 150, behavior: 'smooth' });
  };

  const handleSubmitProperty = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanImages = images.filter((u) => !u.startsWith('blob:'));
    const cleanVideos = videos.filter((u) => !u.startsWith('blob:'));

    const finalImages =
      cleanImages.length > 0
        ? cleanImages
        : ['https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1800&q=85'];

    const payload: Omit<Property, 'id'> = {
      title,
      subtitle,
      category,
      location,
      region,
      price_kes: Number(priceKes),
      bedrooms: Number(bedrooms),
      bathrooms: Number(bathrooms),
      sqm: Number(sqm),
      acres: Number(acres),
      description,
      amenities: amenitiesText.split(',').map((s) => s.trim()).filter(Boolean),
      images: finalImages,
      videos: cleanVideos,
      video_url: cleanVideos[0] || undefined,
      floorplan_url: floorplanUrl && !floorplanUrl.startsWith('blob:') ? floorplanUrl : undefined,
      is_featured: true,
      is_off_market: isOffMarket,
      completion_date: category === 'off-plan' ? 'Q3 2027' : 'Immediate Occupancy',
    };

    if (editingId) {
      await onUpdateProperty(editingId, payload);
    } else {
      await onAddProperty(payload);
    }

    setShowForm(false);
    setEditingId(null);
  };

  const totalPortfolioKes = properties.reduce((acc, p) => acc + (p.category !== 'rental' ? p.price_kes : 0), 0);

  return (
    <section className="max-w-[1440px] mx-auto px-6 md:px-12 py-14 space-y-10">
      {!isSupabaseConfigured && (
        <div className="p-4 bg-amber-50 border border-amber-400 text-amber-950 text-xs flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0" />
          <span>
            <strong>Local Demo Mode:</strong> Supabase keys are not detected in this build. Add <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> in Vercel Environment Variables and redeploy so changes persist permanently.
          </span>
        </div>
      )}

      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-[#DCD7CD] pb-8">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.32em] text-[#9E6B43]">
            Executive Vault • {isSupabaseConfigured ? 'Live Cloud Connected' : 'Local Session'}
          </p>
          <h1 className="font-serif text-4xl md:text-5xl text-[#0F2922] mt-2 font-medium">
            Command Center
          </h1>
        </div>

        <button
          onClick={onLogout}
          className="px-5 py-3 border border-[#0F2922] text-[10px] font-semibold uppercase tracking-[0.25em] text-[#0F2922] hover:bg-[#0F2922] hover:text-[#F7F5F0] flex items-center gap-2"
        >
          <LogOut className="w-3.5 h-3.5" /> Lock Vault
        </button>
      </div>

      {/* Live Executive KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 bg-[#0F2922] text-[#F7F5F0]">
          <p className="text-[10px] uppercase tracking-[0.24em] text-[#D9A773]">Active Asset Value</p>
          <p className="font-serif text-2xl md:text-3xl mt-1">
            {formatEstatePrice(totalPortfolioKes, currency)}
          </p>
        </div>
        <div className="p-5 bg-[#FDFCFA] border border-[#DCD7CD]">
          <p className="text-[10px] uppercase tracking-[0.24em] text-[#575E5B]">Total Residences</p>
          <p className="font-serif text-2xl md:text-3xl text-[#0F2922] mt-1">{properties.length} Estates</p>
        </div>
        <div className="p-5 bg-[#FDFCFA] border border-[#DCD7CD]">
          <p className="text-[10px] uppercase tracking-[0.24em] text-[#575E5B]">VIP Client Leads</p>
          <p className="font-serif text-2xl md:text-3xl text-[#0F2922] mt-1">{inquiries.length} Active</p>
        </div>
        <div className="p-5 bg-[#FDFCFA] border border-[#DCD7CD]">
          <p className="text-[10px] uppercase tracking-[0.24em] text-[#575E5B]">Off-Market Vault</p>
          <p className="font-serif text-2xl md:text-3xl text-[#9E6B43] mt-1">
            {properties.filter((p) => p.is_off_market).length} Whisper
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-3 border-b border-[#DCD7CD] pb-4">
        {[
          { id: 'portfolio', label: `Portfolio (${properties.length})`, icon: <Building2 className="w-3.5 h-3.5" /> },
          { id: 'inquiries', label: `VIP Leads (${inquiries.length})`, icon: <Users className="w-3.5 h-3.5" /> },
          { id: 'submissions', label: `Seller Mandates (${submissions.length})`, icon: <FileCheck2 className="w-3.5 h-3.5" /> },
          { id: 'branding', label: 'White-Label & Hero Media', icon: <Palette className="w-3.5 h-3.5" /> },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id as typeof tab)}
            className={`px-5 py-3 text-[11px] uppercase tracking-[0.22em] flex items-center gap-2 border ${
              tab === t.id
                ? 'bg-[#0F2922] text-[#F7F5F0] border-[#0F2922] font-semibold'
                : 'bg-[#FDFCFA] border-[#DCD7CD] text-[#575E5B] hover:text-[#0F2922]'
            }`}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {statusMessage && (
        <div
          className={`p-4 border text-xs ${
            statusMessage.type === 'error'
              ? 'bg-red-50 border-red-400 text-red-900'
              : 'bg-emerald-50 border-emerald-500 text-emerald-950'
          }`}
        >
          {statusMessage.text}
        </div>
      )}

      {tab === 'portfolio' && (
        <div className="space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-[#575E5B]">
              Upload multiple JPG/PNG photos, multiple walkthrough videos, and architectural floorplans.
            </p>
            <button
              onClick={() => (showForm ? setShowForm(false) : openNewForm())}
              className="px-6 py-3.5 bg-[#0F2922] text-[#F7F5F0] hover:bg-[#9E6B43] transition-colors text-[10px] font-semibold uppercase tracking-[0.25em] flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> {showForm ? 'Close Editor' : 'Add New Residence'}
            </button>
          </div>

          {showForm && (
            <form
              onSubmit={handleSubmitProperty}
              className="p-8 bg-[#FDFCFA] border-2 border-[#0F2922] space-y-6 shadow-xl"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-serif text-2xl text-[#0F2922] font-semibold">
                  {editingId ? `Editing: ${title}` : 'Publish New Estate Mandate'}
                </h3>
                {uploadingMedia && (
                  <span className="text-xs font-semibold text-[#9E6B43] animate-pulse">
                    Uploading media to Supabase Storage...
                  </span>
                )}
              </div>

              <div className="grid md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.22em] text-[#575E5B] mb-2">
                    Estate Title
                  </label>
                  <input
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Villa Lumina"
                    className="w-full bg-[#F7F5F0] border border-[#DCD7CD] px-4 py-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.22em] text-[#575E5B] mb-2">
                    Architectural Subtitle
                  </label>
                  <input
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                    placeholder="e.g. Glass & Limestone Sanctuary"
                    className="w-full bg-[#F7F5F0] border border-[#DCD7CD] px-4 py-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.22em] text-[#575E5B] mb-2">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as EstateCategory)}
                    className="w-full bg-[#F7F5F0] border border-[#DCD7CD] px-4 py-3 text-sm"
                  >
                    <option value="sale">For Sale (Acquisition)</option>
                    <option value="off-plan">Off-Plan (Future Concept)</option>
                    <option value="rental">Luxury Rental (Lease)</option>
                  </select>
                </div>
              </div>

              <div className="grid md:grid-cols-4 gap-6">
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.22em] text-[#575E5B] mb-2">
                    Enclave / Location
                  </label>
                  <input
                    required
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full bg-[#F7F5F0] border border-[#DCD7CD] px-4 py-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.22em] text-[#575E5B] mb-2">
                    Region
                  </label>
                  <select
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    className="w-full bg-[#F7F5F0] border border-[#DCD7CD] px-4 py-3 text-sm"
                  >
                    <option value="Nairobi">Nairobi</option>
                    <option value="Kenyan Coast">Kenyan Coast</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.22em] text-[#575E5B] mb-2">
                    Valuation (KES)
                  </label>
                  <input
                    required
                    type="number"
                    value={priceKes}
                    onChange={(e) => setPriceKes(e.target.value)}
                    className="w-full bg-[#F7F5F0] border border-[#DCD7CD] px-4 py-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.22em] text-[#575E5B] mb-2">
                    Suites / Baths / m² / Acres
                  </label>
                  <div className="grid grid-cols-4 gap-1.5">
                    <input
                      type="number"
                      value={bedrooms}
                      onChange={(e) => setBedrooms(e.target.value)}
                      className="w-full bg-[#F7F5F0] border border-[#DCD7CD] px-2 py-3 text-xs"
                    />
                    <input
                      type="number"
                      value={bathrooms}
                      onChange={(e) => setBathrooms(e.target.value)}
                      className="w-full bg-[#F7F5F0] border border-[#DCD7CD] px-2 py-3 text-xs"
                    />
                    <input
                      type="number"
                      value={sqm}
                      onChange={(e) => setSqm(e.target.value)}
                      className="w-full bg-[#F7F5F0] border border-[#DCD7CD] px-2 py-3 text-xs"
                    />
                    <input
                      type="number"
                      step="0.05"
                      value={acres}
                      onChange={(e) => setAcres(e.target.value)}
                      className="w-full bg-[#F7F5F0] border border-[#DCD7CD] px-2 py-3 text-xs"
                    />
                  </div>
                </div>
              </div>

              {/* 1. Multi-Photo Uploader */}
              <div className="p-5 bg-[#F7F5F0] border border-[#DCD7CD] space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#0F2922]">
                      1. Residence Photo Gallery ({images.length} Photos • .JPG / .PNG / .WEBP)
                    </p>
                    <p className="text-xs text-[#575E5B]">
                      Select multiple photos at once or add multiple image links.
                    </p>
                  </div>
                  <label className="cursor-pointer px-4 py-2.5 bg-[#0F2922] text-[#F7F5F0] hover:bg-[#9E6B43] text-[10px] font-semibold uppercase tracking-[0.22em] flex items-center gap-2">
                    <Upload className="w-3.5 h-3.5" />
                    Upload Photos / PNGs
                    <input
                      type="file"
                      multiple
                      accept="image/png,image/jpeg,image/webp,image/*"
                      onChange={handleMultiPhotoUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="flex gap-2">
                  <input
                    value={newPhotoUrl}
                    onChange={(e) => setNewPhotoUrl(e.target.value)}
                    placeholder="Paste an image / .png link here..."
                    className="flex-1 bg-[#FDFCFA] border border-[#DCD7CD] px-3 py-2 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (newPhotoUrl.trim()) {
                        setImages((prev) => [...prev, newPhotoUrl.trim()]);
                        setNewPhotoUrl('');
                      }
                    }}
                    className="px-4 py-2 border border-[#0F2922] text-[10px] font-semibold uppercase tracking-[0.2em]"
                  >
                    Add Photo Link
                  </button>
                </div>

                {images.length > 0 && (
                  <div className="flex flex-wrap gap-3 pt-2">
                    {images.map((img, idx) => (
                      <div key={idx} className="relative w-28 h-20 border border-[#DCD7CD] bg-white">
                        <img src={img} alt="" className="w-full h-full object-cover" />
                        {idx === 0 && (
                          <span className="absolute bottom-0 left-0 right-0 bg-[#0F2922]/90 text-white text-[8px] text-center uppercase tracking-widest py-0.5">
                            Cover
                          </span>
                        )}
                        {idx > 0 && (
                          <button
                            type="button"
                            title="Make Cover Photo"
                            onClick={() => {
                              const copy = [...images];
                              const [picked] = copy.splice(idx, 1);
                              setImages([picked, ...copy]);
                            }}
                            className="absolute bottom-1 left-1 bg-[#0F2922] text-white p-1"
                          >
                            <ArrowUp className="w-2.5 h-2.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                          className="absolute -top-2 -right-2 w-5 h-5 bg-red-600 text-white rounded-full flex items-center justify-center"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 2. Multi-Video Tour Uploader */}
              <div className="p-5 bg-[#F7F5F0] border border-[#DCD7CD] space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#0F2922] flex items-center gap-1.5">
                      <Video className="w-4 h-4 text-[#9E6B43]" /> 2. Video Tours & Drone Films ({videos.length} Videos)
                    </p>
                    <p className="text-xs text-[#575E5B]">
                      Upload multiple .MP4 walkthrough videos or add multiple YouTube / Vimeo links.
                    </p>
                  </div>
                  <label className="cursor-pointer px-4 py-2.5 bg-[#0F2922] text-[#F7F5F0] hover:bg-[#9E6B43] text-[10px] font-semibold uppercase tracking-[0.22em] flex items-center gap-2">
                    <Upload className="w-3.5 h-3.5" /> Upload Videos (.MP4)
                    <input
                      type="file"
                      multiple
                      accept="video/mp4,video/*"
                      onChange={handleMultiVideoUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="flex gap-2">
                  <input
                    value={newVideoUrl}
                    onChange={(e) => setNewVideoUrl(e.target.value)}
                    placeholder="Paste YouTube, Vimeo, or MP4 video URL..."
                    className="flex-1 bg-[#FDFCFA] border border-[#DCD7CD] px-3 py-2 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (newVideoUrl.trim()) {
                        setVideos((prev) => [...prev, newVideoUrl.trim()]);
                        setNewVideoUrl('');
                      }
                    }}
                    className="px-4 py-2 border border-[#0F2922] text-[10px] font-semibold uppercase tracking-[0.2em]"
                  >
                    Add Video Link
                  </button>
                </div>

                {videos.length > 0 && (
                  <div className="space-y-2">
                    {videos.map((v, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between gap-3 p-2.5 bg-[#FDFCFA] border border-[#DCD7CD] text-xs"
                      >
                        <span className="truncate font-mono text-[11px] text-[#0F2922]">
                          Film #{idx + 1}: {v}
                        </span>
                        <button
                          type="button"
                          onClick={() => setVideos((prev) => prev.filter((_, i) => i !== idx))}
                          className="text-red-600 hover:text-red-800 p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 3. Architectural Floorplan (.PNG) */}
              <div className="p-5 bg-[#F7F5F0] border border-[#DCD7CD] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#0F2922] flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-[#9E6B43]" /> 3. Architectural Floorplan (.PNG / .JPG)
                  </p>
                  <label className="cursor-pointer px-4 py-2 bg-[#0F2922] text-[#F7F5F0] text-[10px] font-semibold uppercase tracking-[0.2em] flex items-center gap-1.5">
                    <Upload className="w-3.5 h-3.5" /> Upload .PNG
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/*"
                      onChange={handleFloorplanUpload}
                      className="hidden"
                    />
                  </label>
                </div>
                <input
                  value={floorplanUrl}
                  onChange={(e) => setFloorplanUrl(e.target.value)}
                  placeholder="Or paste floorplan .png / .jpg URL..."
                  className="w-full bg-[#FDFCFA] border border-[#DCD7CD] px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-[0.22em] text-[#575E5B] mb-2">
                  Bespoke Amenities (Comma Separated)
                </label>
                <input
                  value={amenitiesText}
                  onChange={(e) => setAmenitiesText(e.target.value)}
                  className="w-full bg-[#F7F5F0] border border-[#DCD7CD] px-4 py-3 text-sm"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-[0.22em] text-[#575E5B] mb-2">
                  Editorial Description
                </label>
                <textarea
                  required
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-[#F7F5F0] border border-[#DCD7CD] px-4 py-3 text-sm"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <label className="flex items-center gap-2.5 text-xs text-[#1A1F1D] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isOffMarket}
                    onChange={(e) => setIsOffMarket(e.target.checked)}
                    className="accent-[#0F2922]"
                  />
                  Place inside Passcode-Protected Private Vault (Off-Market)
                </label>

                <button
                  type="submit"
                  className="px-8 py-4 bg-[#0F2922] text-[#F7F5F0] hover:bg-[#9E6B43] text-[11px] font-semibold uppercase tracking-[0.26em]"
                >
                  {editingId ? 'Save Changes to Database' : 'Publish Residence'}
                </button>
              </div>
            </form>
          )}

          <div className="overflow-x-auto border border-[#DCD7CD] bg-[#FDFCFA]">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#DCD7CD] text-[10px] uppercase tracking-[0.25em] text-[#575E5B]">
                  <th className="p-5">Residence</th>
                  <th className="p-5">Media Assets</th>
                  <th className="p-5">Valuation</th>
                  <th className="p-5">Visibility</th>
                  <th className="p-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE6] text-sm">
                {properties.map((p) => {
                  const vidCount = p.videos?.length || (p.video_url ? 1 : 0);
                  return (
                    <tr key={p.id} className="hover:bg-[#F7F5F0]">
                      <td className="p-5 flex items-center gap-4">
                        <img src={p.images[0]} alt="" className="w-16 h-12 object-cover border border-[#DCD7CD]" />
                        <div>
                          <p className="font-serif text-xl text-[#0F2922] font-medium">{p.title}</p>
                          <p className="text-xs text-[#575E5B]">{p.location}</p>
                        </div>
                      </td>
                      <td className="p-5 text-xs text-[#575E5B]">
                        {p.images.length} Photos • {vidCount} Video(s) {p.floorplan_url ? '• Floorplan' : ''}
                      </td>
                      <td className="p-5 font-medium text-[#0F2922]">
                        {formatEstatePrice(p.price_kes, currency, p.category)}
                      </td>
                      <td className="p-5">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => onTogglePropertyFlag(p.id, 'is_featured')}
                            className={`px-3 py-1 text-[10px] uppercase tracking-[0.2em] border flex items-center gap-1 ${
                              p.is_featured
                                ? 'border-[#0F2922] text-[#0F2922] font-semibold'
                                : 'border-[#DCD7CD] text-[#575E5B]'
                            }`}
                          >
                            <Star className="w-3 h-3" /> Featured
                          </button>
                          <button
                            onClick={() => onTogglePropertyFlag(p.id, 'is_off_market')}
                            className={`px-3 py-1 text-[10px] uppercase tracking-[0.2em] border flex items-center gap-1 ${
                              p.is_off_market
                                ? 'bg-[#9E6B43] text-white border-[#9E6B43] font-semibold'
                                : 'border-[#DCD7CD] text-[#575E5B]'
                            }`}
                          >
                            {p.is_off_market ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                            {p.is_off_market ? 'Off-Market' : 'Public'}
                          </button>
                        </div>
                      </td>
                      <td className="p-5 text-right space-x-2">
                        <button
                          onClick={() => openEditForm(p)}
                          className="px-3 py-1.5 border border-[#0F2922] text-[#0F2922] hover:bg-[#0F2922] hover:text-white text-[10px] uppercase tracking-widest inline-flex items-center gap-1"
                        >
                          <Edit3 className="w-3 h-3" /> Edit
                        </button>
                        <button
                          onClick={() => onDeleteProperty(p.id)}
                          className="p-2 text-[#575E5B] hover:text-red-600 align-middle"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'inquiries' && (
        <div className="grid md:grid-cols-2 gap-6">
          {inquiries.map((inq) => (
            <div key={inq.id} className="p-6 bg-[#FDFCFA] border border-[#DCD7CD] space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#9E6B43]">
                  {inq.transfer_mode}
                </span>
                <select
                  value={inq.status}
                  onChange={(e) =>
                    onUpdateInquiryStatus(inq.id, e.target.value as ViewingInquiry['status'])
                  }
                  className="bg-[#F7F5F0] border border-[#DCD7CD] px-3 py-1 text-[10px] uppercase tracking-[0.2em]"
                >
                  <option value="new">New Lead</option>
                  <option value="contacted">Contacted</option>
                  <option value="scheduled">Viewing Scheduled</option>
                  <option value="closed">Closed</option>
                </select>
              </div>
              <h3 className="font-serif text-2xl text-[#0F2922]">{inq.client_name}</h3>
              <p className="text-xs font-medium text-[#9E6B43]">{inq.property_title}</p>
              <p className="text-sm text-[#575E5B]">{inq.message}</p>
              <div className="pt-3 border-t border-[#EFECE6] text-xs text-[#575E5B] flex justify-between">
                <span>{inq.client_email} • {inq.client_phone}</span>
                <span>{inq.preferred_date}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'submissions' && (
        <div className="grid md:grid-cols-2 gap-6">
          {submissions.map((sub) => (
            <div key={sub.id} className="p-6 bg-[#FDFCFA] border border-[#DCD7CD] space-y-3">
              <div className="flex justify-between text-xs">
                <span className="uppercase tracking-[0.2em] text-[#9E6B43] font-semibold">
                  {sub.category}
                </span>
                <span className="font-semibold text-[#0F2922]">
                  {formatEstatePrice(sub.estimated_value_kes, currency)}
                </span>
              </div>
              <h3 className="font-serif text-2xl text-[#0F2922]">{sub.estate_designation}</h3>
              <p className="text-xs text-[#575E5B]">
                {sub.owner_name} ({sub.owner_phone}) • {sub.location}
              </p>
              <p className="text-sm text-[#1A1F1D]">{sub.notes}</p>
            </div>
          ))}
        </div>
      )}

      {tab === 'branding' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onUpdateBrand(brandForm);
            setBrandSaved(true);
            setTimeout(() => setBrandSaved(false), 3000);
          }}
          className="max-w-3xl p-8 bg-[#FDFCFA] border border-[#DCD7CD] space-y-6"
        >
          <h3 className="font-serif text-3xl text-[#0F2922]">White-Label Brand & Hero Media</h3>
          <div className="grid sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-[10px] uppercase tracking-[0.22em] text-[#575E5B] mb-2">
                Primary Brand Name
              </label>
              <input
                value={brandForm.brandPrimary}
                onChange={(e) => setBrandForm({ ...brandForm, brandPrimary: e.target.value })}
                className="w-full bg-[#F7F5F0] border border-[#DCD7CD] px-4 py-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-[0.22em] text-[#575E5B] mb-2">
                Accent Word
              </label>
              <input
                value={brandForm.brandSecondary}
                onChange={(e) => setBrandForm({ ...brandForm, brandSecondary: e.target.value })}
                className="w-full bg-[#F7F5F0] border border-[#DCD7CD] px-4 py-3 text-sm"
              />
            </div>
          </div>

          <div className="p-5 bg-[#F7F5F0] border border-[#DCD7CD] space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#0F2922]">
                Homepage Hero Image (.JPG / .PNG)
              </p>
              <label className="cursor-pointer px-4 py-2 bg-[#0F2922] text-white text-[10px] uppercase tracking-widest flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5" /> Upload Hero Photo
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/*"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const url = await uploadSingleFile(file, 'hero');
                      if (url) setBrandForm({ ...brandForm, heroImageUrl: url });
                    }
                  }}
                  className="hidden"
                />
              </label>
            </div>
            <input
              value={brandForm.heroImageUrl}
              onChange={(e) => setBrandForm({ ...brandForm, heroImageUrl: e.target.value })}
              placeholder="Hero image URL..."
              className="w-full bg-[#FDFCFA] border border-[#DCD7CD] px-4 py-2.5 text-xs"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-[10px] uppercase tracking-[0.22em] text-[#575E5B] mb-2">
                Concierge Email
              </label>
              <input
                value={brandForm.conciergeEmail}
                onChange={(e) => setBrandForm({ ...brandForm, conciergeEmail: e.target.value })}
                className="w-full bg-[#F7F5F0] border border-[#DCD7CD] px-4 py-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-[0.22em] text-[#575E5B] mb-2">
                VIP Vault Passcode
              </label>
              <input
                value={brandForm.vaultPasscode}
                onChange={(e) => setBrandForm({ ...brandForm, vaultPasscode: e.target.value })}
                className="w-full bg-[#F7F5F0] border border-[#DCD7CD] px-4 py-3 text-sm"
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button
              type="submit"
              className="px-8 py-4 bg-[#0F2922] text-[#F7F5F0] text-[11px] font-semibold uppercase tracking-[0.26em]"
            >
              Apply Brand & Hero Media
            </button>
            {brandSaved && (
              <span className="text-xs text-[#0F2922] font-semibold flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> Brand & Hero updated live
              </span>
            )}
          </div>
        </form>
      )}
    </section>
  );
};
