import React, { useState } from 'react';
import {
  X,
  BedDouble,
  Bath,
  Maximize2,
  MapPin,
  Check,
  Calculator,
  Calendar,
  Compass,
  MessageSquare,
  Image as ImageIcon,
  Video,
  FileText,
} from 'lucide-react';
import { CurrencyCode, Property } from '../types/estate';
import { formatEstatePrice } from '../utils/currency';
import { BrandConfig } from '../config/brand';

interface PropertyDossierModalProps {
  property: Property | null;
  currency: CurrencyCode;
  brand: BrandConfig;
  onClose: () => void;
  onSubmitInquiry: (payload: {
    property_id: string;
    property_title: string;
    client_name: string;
    client_email: string;
    client_phone: string;
    preferred_date: string;
    transfer_mode: string;
    message: string;
  }) => Promise<void>;
}

function getEmbedVideoUrl(url: string): string | null {
  if (!url) return null;
  const ytMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  if (ytMatch) return `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=0&rel=0`;
  const vimeoMatch = url.match(/vimeo\.com\/(\d+)/);
  if (vimeoMatch) return `https://player.vimeo.com/video/${vimeoMatch[1]}`;
  return null;
}

export const PropertyDossierModal: React.FC<PropertyDossierModalProps> = ({
  property,
  currency,
  brand,
  onClose,
  onSubmitInquiry,
}) => {
  const [mediaMode, setMediaMode] = useState<'photos' | 'video' | 'floorplan'>('photos');
  const [activeImage, setActiveImage] = useState(0);
  const [activeVideo, setActiveVideo] = useState(0);
  const [downPaymentPct, setDownPaymentPct] = useState(30);
  const [tenureYears, setTenureYears] = useState(15);
  const [interestRate, setInterestRate] = useState(11.5);

  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [transferMode, setTransferMode] = useState('Private Chauffeur');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  if (!property) return null;

  const principalKes = property.price_kes * (1 - downPaymentPct / 100);
  const monthlyRate = interestRate / 100 / 12;
  const numPayments = tenureYears * 12;
  const monthlyMortgageKes =
    monthlyRate > 0
      ? (principalKes * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -numPayments))
      : principalKes / numPayments;

  // Kenyan Stamp Duty & Legal Closing Cost Estimate (4% urban stamp duty + ~1.5% legal/valuation)
  const stampDutyKes = property.price_kes * 0.04;
  const legalFeesKes = property.price_kes * 0.015;
  const totalClosingKes = stampDutyKes + legalFeesKes;

  const handleBookViewing = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    await onSubmitInquiry({
      property_id: property.id,
      property_title: `${property.title} — ${property.location}`,
      client_name: clientName,
      client_email: clientEmail,
      client_phone: clientPhone,
      preferred_date: preferredDate,
      transfer_mode: transferMode,
      message,
    });
    setSubmitting(false);
    setSubmitted(true);
  };

  const whatsappText = encodeURIComponent(
    `Greetings ${brand.brandPrimary} ${brand.brandSecondary} Concierge, I would like a private dossier and viewing arrangement for ${property.title} (${property.location}).`
  );

  const allVideos = property.videos && property.videos.length > 0 ? property.videos : property.video_url ? [property.video_url] : [];
  const currentVideo = allVideos[activeVideo] || allVideos[0] || '';
  const embedUrl = currentVideo ? getEmbedVideoUrl(currentVideo) : null;

  return (
    <div className="fixed inset-0 z-50 bg-[#0F2922]/80 backdrop-blur-md overflow-y-auto">
      <div className="min-h-screen px-4 py-8 md:py-12 flex items-start justify-center">
        <div className="relative w-full max-w-6xl bg-[#F7F5F0] border border-[#DCD7CD] text-[#1A1F1D] shadow-2xl">
          {/* Header */}
          <div className="sticky top-0 z-20 bg-[#F7F5F0]/95 backdrop-blur-md border-b border-[#DCD7CD] px-6 md:px-10 py-5 flex items-center justify-between">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#9E6B43]">
                Architectural Dossier • {property.region}
              </p>
              <h2 className="font-serif text-2xl md:text-3xl text-[#0F2922] font-medium">
                {property.title}
              </h2>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => window.print()}
                className="hidden sm:flex px-4 py-2 border border-[#0F2922] text-[#0F2922] hover:bg-[#0F2922] hover:text-white text-[10px] font-semibold uppercase tracking-[0.22em] items-center gap-2"
              >
                Print / Save PDF Brochure
              </button>
              <button
              onClick={onClose}
              className="p-2.5 border border-[#DCD7CD] hover:border-[#0F2922] text-[#0F2922]"
            >
              <X className="w-5 h-5" />
            </button>
            </div>
          </div>

          <div className="p-6 md:p-10 space-y-10">
            {/* Media Mode Switcher */}
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => setMediaMode('photos')}
                className={`px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.22em] flex items-center gap-2 border ${
                  mediaMode === 'photos'
                    ? 'bg-[#0F2922] text-[#F7F5F0] border-[#0F2922]'
                    : 'bg-[#FDFCFA] border-[#DCD7CD] text-[#575E5B]'
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5" /> Photography ({property.images.length})
              </button>

              {allVideos.length > 0 && (
                <button
                  onClick={() => setMediaMode('video')}
                  className={`px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.22em] flex items-center gap-2 border ${
                    mediaMode === 'video'
                      ? 'bg-[#0F2922] text-[#F7F5F0] border-[#0F2922]'
                      : 'bg-[#FDFCFA] border-[#DCD7CD] text-[#575E5B]'
                  }`}
                >
                  <Video className="w-3.5 h-3.5 text-[#9E6B43]" /> Architectural Films ({allVideos.length})
                </button>
              )}

              {property.floorplan_url && (
                <button
                  onClick={() => setMediaMode('floorplan')}
                  className={`px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.22em] flex items-center gap-2 border ${
                    mediaMode === 'floorplan'
                      ? 'bg-[#0F2922] text-[#F7F5F0] border-[#0F2922]'
                      : 'bg-[#FDFCFA] border-[#DCD7CD] text-[#575E5B]'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5 text-[#9E6B43]" /> Floorplan
                </button>
              )}
            </div>

            {/* Media Viewport */}
            {mediaMode === 'photos' && (
              <div className="space-y-4">
                <div className="aspect-[16/9] bg-[#EFECE6] overflow-hidden border border-[#DCD7CD]">
                  <img
                    src={property.images[activeImage] || property.images[0]}
                    alt={property.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                {property.images.length > 1 && (
                  <div className="flex gap-3 overflow-x-auto pb-2">
                    {property.images.map((img, idx) => (
                      <button
                        key={idx}
                        onClick={() => setActiveImage(idx)}
                        className={`w-28 h-20 flex-shrink-0 overflow-hidden border-2 transition-all ${
                          activeImage === idx
                            ? 'border-[#0F2922] scale-105'
                            : 'border-transparent opacity-65 hover:opacity-100'
                        }`}
                      >
                        <img src={img} alt="" className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {mediaMode === 'video' && allVideos.length > 0 && (
              <div className="space-y-4">
                <div className="aspect-[16/9] bg-black border border-[#DCD7CD] overflow-hidden">
                  {embedUrl ? (
                    <iframe
                      src={embedUrl}
                      title={property.title}
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  ) : (
                    <video src={currentVideo} controls className="w-full h-full object-cover" />
                  )}
                </div>
                {allVideos.length > 1 && (
                  <div className="flex flex-wrap gap-3">
                    {allVideos.map((_, idx) => (
                      <button
                        key={idx}
                        onClick={() => setActiveVideo(idx)}
                        className={`px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.2em] border ${
                          activeVideo === idx
                            ? 'bg-[#0F2922] text-white border-[#0F2922]'
                            : 'bg-[#FDFCFA] border-[#DCD7CD] text-[#0F2922]'
                        }`}
                      >
                        Film #{idx + 1}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {mediaMode === 'floorplan' && property.floorplan_url && (
              <div className="aspect-[16/9] bg-[#FDFCFA] border border-[#DCD7CD] overflow-hidden p-4">
                <img
                  src={property.floorplan_url}
                  alt="Architectural Floorplan"
                  className="w-full h-full object-contain"
                />
              </div>
            )}

            {/* Metrics Bar */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 p-6 bg-[#0F2922] text-[#F7F5F0]">
              <div>
                <p className="text-[10px] uppercase tracking-[0.24em] text-[#E2DDD3]">Valuation</p>
                <p className="font-serif text-2xl text-[#B8835A] mt-1 font-medium">
                  {formatEstatePrice(property.price_kes, currency, property.category)}
                </p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.24em] text-[#E2DDD3]">Enclave</p>
                <p className="text-sm font-medium mt-2 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#B8835A]" />
                  {property.location}
                </p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.24em] text-[#E2DDD3]">Accommodation</p>
                <p className="text-sm font-medium mt-2 flex items-center gap-3">
                  <span className="flex items-center gap-1">
                    <BedDouble className="w-3.5 h-3.5 text-[#B8835A]" /> {property.bedrooms}
                  </span>
                  <span className="flex items-center gap-1">
                    <Bath className="w-3.5 h-3.5 text-[#B8835A]" /> {property.bathrooms}
                  </span>
                </p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.24em] text-[#E2DDD3]">Floorplate</p>
                <p className="text-sm font-medium mt-2 flex items-center gap-1.5">
                  <Maximize2 className="w-3.5 h-3.5 text-[#B8835A]" />
                  {property.sqm.toLocaleString()} m²
                </p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.24em] text-[#E2DDD3]">Completion</p>
                <p className="text-sm font-medium mt-2">{property.completion_date || 'Immediate'}</p>
              </div>
            </div>

            {/* Narrative + Concierge Booking */}
            <div className="grid lg:grid-cols-12 gap-10">
              <div className="lg:col-span-7 space-y-8">
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-[0.28em] text-[#9E6B43] mb-3">
                    Architectural Provenance
                  </h3>
                  <p className="text-base text-[#1A1F1D] leading-relaxed">{property.description}</p>
                  {property.architectural_notes && (
                    <p className="text-sm text-[#575E5B] mt-4 italic border-l-2 border-[#0F2922] pl-4">
                      {property.architectural_notes}
                    </p>
                  )}
                </div>

                <div className="p-5 bg-[#EFECE6] border border-[#DCD7CD] space-y-2">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#9E6B43]">
                    Enclave & Diplomatic Intelligence
                  </p>
                  <p className="text-xs text-[#1A1F1D] leading-relaxed">
                    {property.region === "Kenyan Coast"
                      ? "Private deep-water anchorage • 12 mins to Vipingo Ridge PGA Golf & Private Airstrip • Helipad coordinates & marine security clearance included."
                      : "UN Blue-Zone diplomatic security compliant • 8–15 mins to Wilson Airport Private Charters & International Schools (ISK / Peponi) • Backup borehole & solar microgrid."}
                  </p>
                </div>

                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-[0.28em] text-[#9E6B43] mb-4">
                    Bespoke Specifications
                  </h3>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {property.amenities.map((item, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-2.5 p-3 bg-[#FDFCFA] border border-[#DCD7CD] text-xs text-[#1A1F1D]"
                      >
                        <Check className="w-3.5 h-3.5 text-[#0F2922] flex-shrink-0" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {property.category !== 'rental' && (
                  <div className="p-6 bg-[#FDFCFA] border border-[#DCD7CD] space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-xs font-semibold uppercase tracking-[0.24em] text-[#0F2922] flex items-center gap-2">
                        <Calculator className="w-4 h-4 text-[#9E6B43]" /> Acquisition & Closing Cost Modeler
                      </h3>
                      <span className="text-[11px] text-[#575E5B]">
                        Est. Stamp Duty & Legal (~5.5%):{' '}
                        <strong className="text-[#0F2922]">
                          {formatEstatePrice(totalClosingKes, currency)}
                        </strong>
                      </span>
                    </div>

                    <div className="grid sm:grid-cols-3 gap-4 text-xs">
                      <div>
                        <label className="block text-[#575E5B] mb-1">Equity ({downPaymentPct}%)</label>
                        <input
                          type="range"
                          min={10}
                          max={80}
                          step={5}
                          value={downPaymentPct}
                          onChange={(e) => setDownPaymentPct(Number(e.target.value))}
                          className="w-full accent-[#0F2922]"
                        />
                      </div>
                      <div>
                        <label className="block text-[#575E5B] mb-1">Tenure ({tenureYears} Yrs)</label>
                        <input
                          type="range"
                          min={5}
                          max={25}
                          step={1}
                          value={tenureYears}
                          onChange={(e) => setTenureYears(Number(e.target.value))}
                          className="w-full accent-[#0F2922]"
                        />
                      </div>
                      <div>
                        <label className="block text-[#575E5B] mb-1">Rate ({interestRate}% p.a.)</label>
                        <input
                          type="range"
                          min={6}
                          max={16}
                          step={0.5}
                          value={interestRate}
                          onChange={(e) => setInterestRate(Number(e.target.value))}
                          className="w-full accent-[#0F2922]"
                        />
                      </div>
                    </div>

                    <div className="pt-4 border-t border-[#EFECE6] flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <p className="text-[10px] uppercase tracking-[0.2em] text-[#575E5B]">
                          Initial Deposit + Est. Closing
                        </p>
                        <p className="font-serif text-xl font-semibold text-[#0F2922]">
                          {formatEstatePrice(
                            property.price_kes * (downPaymentPct / 100) + totalClosingKes,
                            currency
                          )}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] uppercase tracking-[0.2em] text-[#575E5B]">
                          Monthly Facility
                        </p>
                        <p className="font-serif text-xl font-semibold text-[#9E6B43]">
                          {formatEstatePrice(monthlyMortgageKes, currency)} / mo
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Concierge Form */}
              <div className="lg:col-span-5">
                <div className="p-7 bg-[#FDFCFA] border border-[#DCD7CD] space-y-6">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#9E6B43]">
                      Private Concierge
                    </p>
                    <h3 className="font-serif text-2xl text-[#0F2922] mt-1 font-medium">
                      Arrange Discreet Viewing
                    </h3>
                  </div>

                  {submitted ? (
                    <div className="p-6 bg-[#EFECE6] border border-[#0F2922]/30 space-y-3">
                      <p className="font-serif text-xl text-[#0F2922] font-semibold">
                        Dossier & Viewing Requested
                      </p>
                      <p className="text-xs text-[#575E5B] leading-relaxed">
                        A Senior Private Partner will contact you within 2 hours to confirm security clearance and your {transferMode.toLowerCase()} itinerary.
                      </p>
                      <button
                        onClick={() => setSubmitted(false)}
                        className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#9E6B43] underline"
                      >
                        Schedule Another Viewing
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleBookViewing} className="space-y-4">
                      <div>
                        <label className="block text-[10px] uppercase tracking-[0.24em] text-[#575E5B] mb-1">
                          Principal / Representative Name
                        </label>
                        <input
                          required
                          type="text"
                          value={clientName}
                          onChange={(e) => setClientName(e.target.value)}
                          placeholder="Full Name"
                          className="w-full bg-transparent border-b border-[#DCD7CD] py-2 text-sm focus:border-[#0F2922] focus:outline-none"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[10px] uppercase tracking-[0.24em] text-[#575E5B] mb-1">
                            Direct Email
                          </label>
                          <input
                            required
                            type="email"
                            value={clientEmail}
                            onChange={(e) => setClientEmail(e.target.value)}
                            placeholder="name@domain.com"
                            className="w-full bg-transparent border-b border-[#DCD7CD] py-2 text-sm focus:border-[#0F2922] focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] uppercase tracking-[0.24em] text-[#575E5B] mb-1">
                            Telephone / WhatsApp
                          </label>
                          <input
                            required
                            type="tel"
                            value={clientPhone}
                            onChange={(e) => setClientPhone(e.target.value)}
                            placeholder="+254 7..."
                            className="w-full bg-transparent border-b border-[#DCD7CD] py-2 text-sm focus:border-[#0F2922] focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[10px] uppercase tracking-[0.24em] text-[#575E5B] mb-1 flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-[#9E6B43]" /> Preferred Date
                          </label>
                          <input
                            required
                            type="date"
                            value={preferredDate}
                            onChange={(e) => setPreferredDate(e.target.value)}
                            className="w-full bg-transparent border-b border-[#DCD7CD] py-2 text-sm focus:border-[#0F2922] focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] uppercase tracking-[0.24em] text-[#575E5B] mb-1 flex items-center gap-1">
                            <Compass className="w-3 h-3 text-[#9E6B43]" /> Arrival Protocol
                          </label>
                          <select
                            value={transferMode}
                            onChange={(e) => setTransferMode(e.target.value)}
                            className="w-full bg-[#FDFCFA] border-b border-[#DCD7CD] py-2 text-sm focus:border-[#0F2922] focus:outline-none"
                          >
                            <option value="Private Chauffeur">Private Chauffeur</option>
                            <option value="Self-Drive (Gate Clearance)">Self-Drive Clearance</option>
                            <option value="Helicopter Transfer">Helicopter Transfer</option>
                            <option value="Live Virtual Walkthrough">Live Private Video Tour</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[10px] uppercase tracking-[0.24em] text-[#575E5B] mb-1">
                          Confidential Notes
                        </label>
                        <textarea
                          rows={2}
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          placeholder="NDA requirements, financing structure, or entourage details..."
                          className="w-full bg-transparent border-b border-[#DCD7CD] py-2 text-sm focus:border-[#0F2922] focus:outline-none"
                        />
                      </div>

                      <button
                        disabled={submitting}
                        type="submit"
                        className="w-full py-4 bg-[#0F2922] text-[#F7F5F0] hover:bg-[#9E6B43] transition-colors text-[11px] font-semibold uppercase tracking-[0.28em]"
                      >
                        {submitting ? 'Transmitting...' : 'Request Private Viewing'}
                      </button>
                    </form>
                  )}

                  <a
                    href={`https://wa.me/${brand.whatsappNumber}?text=${whatsappText}`}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full py-3.5 border border-[#0F2922] text-[#0F2922] hover:bg-[#0F2922] hover:text-[#F7F5F0] transition-colors flex items-center justify-center gap-2 text-[10px] font-semibold uppercase tracking-[0.25em]"
                  >
                    <MessageSquare className="w-3.5 h-3.5" /> Instant WhatsApp Desk
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
