# AURELIA Estates — Ultra-Luxury Real Estate & Private Vault Platform

A full-stack luxury real estate showcase and private client portal built with **React 18, TypeScript, Tailwind CSS, and Supabase**. Designed for instant white-label rebranding once your client signs off.

---

## 1. Quick Start (Local Development)

```bash
npm install
npm run dev
```

The application ships with built-in curated luxury portfolio data so you can pitch and demo immediately—even before connecting Supabase.

---

## 2. Connect Supabase Production Backend

1. Create a new project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** in your Supabase Dashboard, paste the contents of `supabase/schema.sql`, and click **Run**. This creates:
   - `properties` table (with 6 seeded ultra-luxury residences in Old Muthaiga, Karen, Kilifi, Riverside, Runda, and Nyari)
   - `inquiries` table (private viewing & helicopter/chauffeur transfer bookings)
   - `seller_submissions` table ("List Your Legacy" owner mandates)
   - `site_settings` table (white-label brand configuration)
   - `estate-media` public storage bucket + Row-Level Security (RLS) policies
3. In Supabase **Authentication -> Users**, create an admin user (e.g., `concierge@aureliaestates.com`).
4. Copy `.env.example` to `.env` and fill in your Supabase URL and Anon Key:

```bash
cp .env.example .env
```

---

## 3. Instant Client Handover & Rebranding

Once your client approves the platform:
- Edit `src/config/brand.ts` (or use the **White-Label Rebrand** tab inside the **Admin Command Center**) to update the brand name, concierge email, WhatsApp number, and Private Vault passcode across the entire platform.
- Deploy to Vercel (`vercel --prod`) and attach their custom domain.
