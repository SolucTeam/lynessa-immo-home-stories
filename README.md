# Lyness Immobilier

Site vitrine pour l'agence immobilière **Lyness Immobilier** (Treichville, Abidjan) :
annonces de biens à vendre ou à louer, sans comptes utilisateurs — une console
admin protégée par mot de passe pour gérer les annonces.

## Stack

- **Front** : TanStack Start (React 19, SSR), Tailwind CSS v4, shadcn/ui
- **Back** : Server functions TanStack + Supabase (Postgres + Storage)
- **Tests** : Vitest
- **Prod** : Vercel + Supabase

## Développement local

```sh
npm install --legacy-peer-deps
npm run dev          # http://localhost:8080
```

Variables d'environnement (fichier `.env`) :

- `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` (+ variantes `VITE_`) : accès public en lecture
- `SUPABASE_SERVICE_ROLE_KEY` : écritures admin (server-side uniquement)
- `SESSION_SECRET`, `ADMIN_PASSWORD` : session console admin
- `SITE_URL` : origine canonique en production (optionnel en dev)

## Console admin

`/admin` — mot de passe unique (`ADMIN_PASSWORD`), session cookie chiffrée
(`SESSION_SECRET`). Création, édition et suppression d'annonces ; photos dans le
bucket privé `listing-photos` (URLs signées 10 ans).

## Base de données

Le schéma de référence est dans `supabase/schema.sql` (table `listings`, RLS
lecture publique, bucket `listing-photos`).
