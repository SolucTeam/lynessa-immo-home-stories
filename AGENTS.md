## Project rules

- Admin access is a single password (ADMIN_PASSWORD secret) checked in server functions with an encrypted cookie session (SESSION_SECRET); why: user wanted no user accounts, only an admin console.
- Listing writes go through server functions using supabaseAdmin after requireAdmin(); the listings table only allows public SELECT; why: no Supabase auth users exist.
- Photos live in the private `listing-photos` bucket and are stored as 10-year signed URLs in listings.images; why: the workspace blocks public buckets.
- Design: ivory/forest-green/terracotta tokens, Fraunces (display) + Manrope (sans); why: chosen visual direction.
- Contact info (real): Treichville, Abidjan — Avenue 21, Rue 24; +225 07 13 80 85 04 / +225 05 07 14 76 80; sylla.sara@yahoo.fr.
- Prices are FCFA (XOF), format "45 000 000 FCFA", "/mois" for rentals.
- Deployment is Vercel with the user's own Supabase project (Lyness Immobilier, ref aqxwjaeiiqmxfvfdjrpv); no Lovable.
