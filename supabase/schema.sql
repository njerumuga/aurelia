-- ============================================================================
-- AURELIA ESTATES — FULL SUPABASE PRODUCTION SCHEMA & SEED DATA
-- Run this entire script in your Supabase SQL Editor
-- ============================================================================

-- 1. Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Properties Table
CREATE TABLE IF NOT EXISTS public.properties (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    subtitle TEXT,
    category TEXT NOT NULL CHECK (category IN ('sale', 'off-plan', 'rental')),
    location TEXT NOT NULL,
    region TEXT NOT NULL DEFAULT 'Nairobi',
    price_kes NUMERIC NOT NULL,
    price_label TEXT,
    bedrooms INTEGER NOT NULL DEFAULT 4,
    bathrooms INTEGER NOT NULL DEFAULT 5,
    sqm INTEGER NOT NULL DEFAULT 650,
    acres NUMERIC(6,2) DEFAULT 0.50,
    description TEXT NOT NULL,
    architectural_notes TEXT,
    amenities TEXT[] DEFAULT '{}',
    images TEXT[] DEFAULT '{}',
    is_featured BOOLEAN DEFAULT FALSE,
    is_off_market BOOLEAN DEFAULT FALSE,
    completion_date TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Private Concierge Viewing Inquiries
CREATE TABLE IF NOT EXISTS public.inquiries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    property_id UUID REFERENCES public.properties(id) ON DELETE SET NULL,
    property_title TEXT,
    client_name TEXT NOT NULL,
    client_email TEXT NOT NULL,
    client_phone TEXT NOT NULL,
    preferred_date DATE,
    transfer_mode TEXT DEFAULT 'Private Chauffeur',
    message TEXT,
    status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'scheduled', 'closed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. "List Your Legacy" Seller Submissions
CREATE TABLE IF NOT EXISTS public.seller_submissions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    owner_name TEXT NOT NULL,
    owner_email TEXT NOT NULL,
    owner_phone TEXT NOT NULL,
    estate_designation TEXT NOT NULL,
    location TEXT NOT NULL,
    estimated_value_kes NUMERIC,
    category TEXT DEFAULT 'sale',
    notes TEXT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'reviewed', 'approved', 'declined')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. White-Label Site Settings (Rebrandable from Admin Vault)
CREATE TABLE IF NOT EXISTS public.site_settings (
    id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    brand_primary TEXT NOT NULL DEFAULT 'AURELIA',
    brand_secondary TEXT NOT NULL DEFAULT 'Estates',
    tagline TEXT NOT NULL DEFAULT 'GLOBAL PRIVATE COLLECTION — 2026',
    hero_headline_top TEXT NOT NULL DEFAULT 'The Art of',
    hero_headline_accent TEXT NOT NULL DEFAULT 'Extraordinary Living.',
    hero_image_url TEXT NOT NULL DEFAULT 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=2400&q=85',
    concierge_email TEXT NOT NULL DEFAULT 'concierge@aureliaestates.com',
    concierge_phone TEXT NOT NULL DEFAULT '+254 700 000 000',
    whatsapp_number TEXT NOT NULL DEFAULT '254700000000',
    office_address TEXT NOT NULL DEFAULT 'The Obsidian Pavilion, Riverside Drive, Nairobi',
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Insert Default White-Label Settings
INSERT INTO public.site_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

-- 6. Row Level Security (RLS)
ALTER TABLE public.properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.seller_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

-- Public Read Access for Properties & Site Settings
CREATE POLICY "Public can view properties" ON public.properties
    FOR SELECT USING (true);

CREATE POLICY "Public can view site settings" ON public.site_settings
    FOR SELECT USING (true);

-- Public Insert Access for Inquiries & Seller Submissions
CREATE POLICY "Public can submit viewing inquiries" ON public.inquiries
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Public can submit legacy listings" ON public.seller_submissions
    FOR INSERT WITH CHECK (true);

-- Authenticated Admin Full Access
CREATE POLICY "Admins manage properties" ON public.properties
    FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Admins manage inquiries" ON public.inquiries
    FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Admins manage seller submissions" ON public.seller_submissions
    FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Admins update site settings" ON public.site_settings
    FOR ALL USING (auth.role() = 'authenticated');

-- 7. Storage Bucket for Estate Photography
INSERT INTO storage.buckets (id, name, public)
VALUES ('estate-media', 'estate-media', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public View Estate Media" ON storage.objects
    FOR SELECT USING (bucket_id = 'estate-media');

CREATE POLICY "Authenticated Upload Estate Media" ON storage.objects
    FOR INSERT WITH CHECK (bucket_id = 'estate-media' AND auth.role() = 'authenticated');

CREATE POLICY "Authenticated Delete Estate Media" ON storage.objects
    FOR DELETE USING (bucket_id = 'estate-media' AND auth.role() = 'authenticated');

-- 8. Seed Portfolio Data (Ultra-Luxury Nairobi & Kenyan Coast)
INSERT INTO public.properties (
    title, subtitle, category, location, region, price_kes, bedrooms, bathrooms, sqm, acres,
    description, architectural_notes, amenities, images, is_featured, is_off_market, completion_date
) VALUES
(
    'Villa Seraphina',
    'Cantilevered Glass & Travertine Sanctuary',
    'sale',
    'Old Muthaiga',
    'Nairobi',
    485000000,
    6, 8, 1280, 1.25,
    'Positioned along Old Muthaiga''s most secluded diplomatic ridge, Villa Seraphina pairs monolithic travertine walls with floor-to-ceiling automated acoustic glazing overlooking indigenous Karura canopy.',
    'Designed with passive thermal cooling, floating steel-and-oak staircase, and a 25-meter heated infinity lap pool.',
    ARRAY['25m Heated Infinity Pool', 'Subterranean 6-Car Gallery', 'Temperature-Controlled Wine Vault', 'Private Cinema & Acoustic Lounge', 'Staff Compound (3-Bed)', 'Full Solar Microgrid & Borehole'],
    ARRAY[
        'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1800&q=85',
        'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1800&q=85',
        'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1800&q=85'
    ],
    true, false, 'Immediate Occupancy'
),
(
    'The Sovereign Pavilion',
    'Two-Acre Botanical Estate & Helipad',
    'sale',
    'Karen — Miotoni Ridge',
    'Nairobi',
    620000000,
    7, 9, 1650, 2.00,
    'An extraordinary contemporary manor framed by mature fever trees and manicured reflecting ponds. Features dual master wings, bespoke Italian Poliform kitchens, and private wellness spa.',
    'Constructed using hand-dressed Nairobi bluestone, imported bronze louvers, and oiled Burmese teak.',
    ARRAY['Private Wellness Spa & Hammam', 'Helipad Landing Clearance', 'Bespoke Poliform Show Kitchen', 'Guest Pool Pavilion', 'Biometric Perimeter Security', 'Smart Lutron Automation'],
    ARRAY[
        'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1800&q=85',
        'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1800&q=85',
        'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1800&q=85'
    ],
    true, true, 'Immediate Occupancy'
),
(
    'Obsidian Cliff Residence',
    'Private Coral Cove & Yacht Mooring',
    'sale',
    'Kilifi Creek — Bofa',
    'Kenyan Coast',
    395000000,
    5, 6, 980, 1.50,
    'Perched directly above turquoise creek waters with private deep-water jetty access. Seamless indoor-outdoor living engineered for coastal breezes and sunset entertaining.',
    'Coral-stone monoliths blended with board-formed architectural concrete and marine-grade teak.',
    ARRAY['Private Deep-Water Jetty', 'Cliffside Saltwater Infinity Pool', 'Sunken Sunset Fire Lounge', 'Desalination & Solar Plant', 'Chef''s Outdoor Teppanyaki Pavilion'],
    ARRAY[
        'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1800&q=85',
        'https://images.unsplash.com/photo-1600607687644-c7171b42498f?auto=format&fit=crop&w=1800&q=85',
        'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1800&q=85'
    ],
    true, false, 'Immediate Occupancy'
),
(
    'Aurelia Sky Penthouses',
    'Triplex Sky Villas with Private Elevators',
    'off-plan',
    'Riverside Drive',
    'Nairobi',
    240000000,
    4, 5, 760, 0.00,
    'Limited collection of 6 triplex sky residences rising above the Nairobi Arboretum. Each residence commands 360-degree skyline panoramas, a private rooftop plunge pool, and biometric lift lobby.',
    'Double-skin solar-control curtain wall with cantilevered sky terraces and acoustic isolation.',
    ARRAY['Private Biometric High-Speed Lift', 'Rooftop Heated Plunge Pool', '24/7 White-Glove Concierge', 'Residents'' Cigar & Whisky Library', 'EV Supercharging Bays'],
    ARRAY[
        'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=1800&q=85',
        'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1800&q=85'
    ],
    true, false, 'Q4 2027'
),
(
    'The Karura Glasshouse',
    'Diplomatic Turnkey Lease Residence',
    'rental',
    'Runda Mimosa',
    'Nairobi',
    1150000,
    5, 6, 840, 0.75,
    'Available for embassy, diplomatic mission, or C-suite executive lease. Fully furnished with museum-grade contemporary African art, UN-grade security specs, and lush manicured lawns.',
    'Double-height atrium gallery with motorized clerestory windows and manicured sculpture garden.',
    ARRAY['UN / Diplomatic Security Certified', 'Heated Lap Pool & Gazebo', 'Backup 100kVA Silent Generator', 'Full Housekeeper & Gardener Quarters', 'High-Speed Starlink + Fiber Dual WAN'],
    ARRAY[
        'https://images.unsplash.com/photo-1600573472592-401b489a3cdc?auto=format&fit=crop&w=1800&q=85',
        'https://images.unsplash.com/photo-1600566752355-35792bedcfea?auto=format&fit=crop&w=1800&q=85'
    ],
    false, false, 'Available Immediately'
),
(
    'Nyari Forest Sanctuary',
    'Architectural Courtyard Villa for Lease',
    'rental',
    'Nyari Central',
    'Nairobi',
    920000,
    5, 5, 710, 0.60,
    'Minimalist timber-and-stone sanctuary wrapped around a central olive-tree courtyard. Designed for serene executive living minutes from Westlands and Gigiri.',
    'Japanese-inspired charred cedar cladding paired with warm Kenyan sandstone.',
    ARRAY['Central Courtyard Water Feature', 'Private Executive Study', 'Outdoor Entertaining Kitchen', '24/7 Armed Response & CCTV', 'Solar Water & Inverter System'],
    ARRAY[
        'https://images.unsplash.com/photo-1600585152220-90363fe7e115?auto=format&fit=crop&w=1800&q=85',
        'https://images.unsplash.com/photo-1600210491892-03d54c0aaf87?auto=format&fit=crop&w=1800&q=85'
    ],
    false, false, 'Available Immediately'
);
