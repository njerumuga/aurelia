import React from 'react';
import { BedDouble, Bath, Maximize2, ArrowUpRight, Lock, Video, Bookmark } from 'lucide-react';
import { CurrencyCode, Property } from '../types/estate';
import { formatEstatePrice } from '../utils/currency';

interface PropertyCardProps {
  property: Property;
  currency: CurrencyCode;
  onSelect: (property: Property) => void;
  isShortlisted: boolean;
  onToggleShortlist: (id: string, e: React.MouseEvent) => void;
}

export const PropertyCard: React.FC<PropertyCardProps> = ({
  property,
  currency,
  onSelect,
  isShortlisted,
  onToggleShortlist,
}) => {
  return (
    <article
      onClick={() => onSelect(property)}
      className="group cursor-pointer bg-[#FDFCFA] border border-[#DCD7CD] hover:border-[#0F2922] hover:shadow-xl transition-all duration-500 flex flex-col overflow-hidden"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-[#EFECE6]">
        <img
          src={property.images[0]}
          alt={property.title}
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0F2922]/85 via-transparent to-black/15" />

        <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            <span className="px-3 py-1 bg-[#F7F5F0]/95 text-[#0F2922] text-[9px] font-semibold uppercase tracking-[0.24em]">
              {property.category === 'off-plan'
                ? 'Future Concept'
                : property.category === 'rental'
                ? 'Private Lease'
                : 'Acquisition'}
            </span>
            {((property.videos && property.videos.length > 0) || property.video_url) && (
              <span className="px-2.5 py-1 bg-[#0F2922] text-[#F7F5F0] text-[9px] uppercase tracking-[0.2em] flex items-center gap-1">
                <Video className="w-3 h-3 text-[#B8835A]" /> Film
              </span>
            )}
            {property.is_off_market && (
              <span className="px-2.5 py-1 bg-[#9E6B43] text-white text-[9px] font-semibold uppercase tracking-[0.2em] flex items-center gap-1">
                <Lock className="w-2.5 h-2.5" /> Off-Market
              </span>
            )}
          </div>

          <button
            onClick={(e) => onToggleShortlist(property.id, e)}
            title="Save to Compare Shortlist"
            className={`w-9 h-9 flex items-center justify-center border transition-colors ${
              isShortlisted
                ? 'bg-[#9E6B43] text-white border-[#9E6B43]'
                : 'bg-[#F7F5F0]/90 text-[#0F2922] border-white hover:bg-[#0F2922] hover:text-white'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between text-[#F7F5F0]">
          <div>
            <p className="text-[10px] uppercase tracking-[0.26em] text-[#E2DDD3] mb-1">
              {property.location} • {property.images.length} Photos
            </p>
            <p className="font-serif text-2xl font-medium">
              {formatEstatePrice(property.price_kes, currency, property.category)}
            </p>
          </div>
          <span className="w-10 h-10 bg-[#F7F5F0] text-[#0F2922] flex items-center justify-center group-hover:bg-[#9E6B43] group-hover:text-white transition-colors">
            <ArrowUpRight className="w-4 h-4" />
          </span>
        </div>
      </div>

      <div className="p-6 md:p-7 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="font-serif text-2xl md:text-[26px] text-[#0F2922] group-hover:text-[#9E6B43] transition-colors font-medium">
            {property.title}
          </h3>
          {property.subtitle && (
            <p className="text-xs text-[#9E6B43] font-medium mt-1 tracking-wide">{property.subtitle}</p>
          )}
          <p className="text-sm text-[#575E5B] mt-3 line-clamp-2 leading-relaxed">
            {property.description}
          </p>
        </div>

        <div className="mt-6 pt-4 border-t border-[#EFECE6] flex items-center justify-between text-xs text-[#575E5B]">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <BedDouble className="w-3.5 h-3.5 text-[#9E6B43]" />
              {property.bedrooms} Suites
            </span>
            <span className="flex items-center gap-1.5">
              <Bath className="w-3.5 h-3.5 text-[#9E6B43]" />
              {property.bathrooms} Baths
            </span>
            <span className="flex items-center gap-1.5">
              <Maximize2 className="w-3.5 h-3.5 text-[#9E6B43]" />
              {property.sqm.toLocaleString()} m²
            </span>
          </div>
          {property.acres > 0 && (
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#0F2922]">
              {property.acres} Acres
            </span>
          )}
        </div>
      </div>
    </article>
  );
};
