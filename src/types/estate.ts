export type EstateCategory = 'sale' | 'off-plan' | 'rental';
export type CurrencyCode = 'KES' | 'USD' | 'EUR' | 'GBP' | 'AED';

export interface Property {
  id: string;
  title: string;
  subtitle?: string;
  category: EstateCategory;
  location: string;
  region: string;
  price_kes: number;
  bedrooms: number;
  bathrooms: number;
  sqm: number;
  acres: number;
  description: string;
  architectural_notes?: string;
  amenities: string[];
  images: string[];
  video_url?: string;
  videos?: string[];
  floorplan_url?: string;
  is_featured: boolean;
  is_off_market: boolean;
  completion_date?: string;
  created_at?: string;
}

export interface ViewingInquiry {
  id: string;
  property_id?: string;
  property_title?: string;
  client_name: string;
  client_email: string;
  client_phone: string;
  preferred_date: string;
  transfer_mode: string;
  message: string;
  status: 'new' | 'contacted' | 'scheduled' | 'closed';
  created_at: string;
}

export interface SellerSubmission {
  id: string;
  owner_name: string;
  owner_email: string;
  owner_phone: string;
  estate_designation: string;
  location: string;
  estimated_value_kes: number;
  category: EstateCategory;
  notes: string;
  status: 'pending' | 'reviewed' | 'approved' | 'declined';
  created_at: string;
}
