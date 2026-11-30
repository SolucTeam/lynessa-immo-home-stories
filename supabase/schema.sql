CREATE TABLE public.listings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  transaction text NOT NULL DEFAULT 'vente',
  property_type text NOT NULL DEFAULT 'Appartement',
  price integer NOT NULL DEFAULT 0,
  city text NOT NULL DEFAULT '',
  surface integer NOT NULL DEFAULT 0,
  rooms integer NOT NULL DEFAULT 1,
  bedrooms integer NOT NULL DEFAULT 0,
  description text NOT NULL DEFAULT '',
  images text[] NOT NULL DEFAULT '{}',
  featured boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.listings TO anon, authenticated;
GRANT ALL ON public.listings TO service_role;
-- Defense in depth: Supabase default privileges give anon ALL on public tables.
-- Strip everything but SELECT so a future RLS misconfiguration cannot expose writes.
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.listings FROM anon;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.listings FROM authenticated;
ALTER TABLE public.listings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can read listings" ON public.listings FOR SELECT TO anon, authenticated USING (true);
CREATE INDEX listings_created_at_idx ON public.listings (created_at DESC);

INSERT INTO public.listings (title, transaction, property_type, price, city, surface, rooms, bedrooms, description, images, featured) VALUES
('Villa contemporaine avec piscine', 'vente', 'Maison', 895000, 'Aix-en-Provence', 210, 6, 4, 'Villa d''architecte baignée de lumière, grandes baies vitrées ouvrant sur un jardin paysager et une piscine à débordement. Cuisine ouverte, suite parentale, garage double.', ARRAY['https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1600&q=80','https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1600&q=80'], true),
('Appartement haussmannien rénové', 'vente', 'Appartement', 640000, 'Lyon 6e', 98, 4, 2, 'Au 3e étage avec ascenseur, moulures, parquet en point de Hongrie et cheminées d''époque. Rénovation complète haut de gamme, balcon filant.', ARRAY['https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1600&q=80','https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=1600&q=80'], true),
('Loft industriel lumineux', 'location', 'Loft', 1850, 'Marseille', 85, 3, 1, 'Ancien atelier transformé en loft : hauteur sous plafond de 4 m, verrière, mezzanine. Proche du Vieux-Port et des transports.', ARRAY['https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=1600&q=80'], false),
('Studio meublé centre-ville', 'location', 'Studio', 720, 'Montpellier', 28, 1, 0, 'Studio entièrement meublé et équipé, idéal étudiant ou jeune actif. Calme, lumineux, à deux pas du tramway.', ARRAY['https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=1600&q=80'], false);