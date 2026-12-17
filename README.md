# MAPTECH website

Next.js 16 · React 19 · TypeScript · Tailwind CSS 4 · Framer Motion.

## Run locally
```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

## Current scope (phase 1)
Landing page: sticky nav (transparent → solid), full-screen hero, About, Products
(editorial grid + detail panel), call-to-action band, footer with contact
placeholders, floating WhatsApp button.

Already scaffolded for the next phases: `/api/quote` and `/api/contact` routes
(Zod validation, Supabase or local-file storage), shared form schemas, 3D
showcase data (`src/data/models.ts`) and procedural 3D parts
(`src/components/showcase/`). Not yet on the page: 3D showcase, Why MAPTECH,
project gallery, How we work, quote and contact forms.

## Replace placeholders
- Contact details: `.env.local` → `NEXT_PUBLIC_BUSINESS_PHONE`, `NEXT_PUBLIC_WHATSAPP_NUMBER`
  (digits only, international), `NEXT_PUBLIC_BUSINESS_EMAIL`; address, hours,
  socials and map in `src/config/site.ts`.
- Photos: `src/data/images.ts` (currently Unsplash stock, labelled illustrative).
- Logo: `src/components/ui/Wordmark.tsx` (temporary text wordmark).
- Products: `src/data/products.ts`.
