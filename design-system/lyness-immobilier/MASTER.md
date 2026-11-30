# Lyness Immobilier — Design System (MASTER)

> Source de vérité visuelle. Généré avec ui-ux-pro-max (pattern landing + typographie),
> puis réconcilié avec la direction choisie par la propriétaire : palette
> ivoire / vert forêt / terracotta conservée, look éditorial premium 2026, sans esthétique IA.

## 1. Produit & audience

- Agence immobilière indépendante, Treichville (Abidjan, Côte d'Ivoire).
- Cibles : vendeurs/locateurs de biens (CTA estimation) + acheteurs/locataires (recherche).
- Devises/prix : FCFA (XOF), format `45 000 000 FCFA`, `/mois` en location.

## 2. Pattern de page (source : landing.csv → marketplace-directory)

- Ordre des sections accueil : **Hero avec recherche** → bandeau stats →
  **dernières annonces** (featured d'abord) → réassurance (biens vérifiés…) → **CTA estimation**.
- CTA primaire : la barre de recherche du hero + **bouton « Estimer mon bien » collant dans la navbar**.
- La recherche est le CTA principal : réduire la friction (chips Acheter/Louer/Tout).

## 3. Style

Éditorial premium, pas de glassmorphism généralisé (réservé aux barres sticky :
`backdrop-blur` + bordure 1px semi-transparente, déjà en place).

- Ombres physiques naturelles (contact + ambiante), jamais de halo coloré (look IA).
- Rayons généreux : `rounded-3xl` (cartes), `rounded-full` (pill buttons).
- Micro-interactions : hover lift -4px + scale image 105%, transitions 150–300 ms
  (700 ms réservé au zoom photo, effet matériel volontaire).

## 4. Couleurs (oklch, tokens `src/styles.css`)

| Token          | Clair                                 | Rôle                     |
| -------------- | ------------------------------------- | ------------------------ |
| `--background` | oklch(0.975 0.008 85)                 | Ivoire                   |
| `--primary`    | oklch(0.30 0.045 165)                 | Vert forêt profond       |
| `--accent`     | **oklch(0.552 0.116 46)** (≈ #A85A32) | Terracotta argile brûlée |
| `--secondary`  | oklch(0.93 0.015 85)                  | Ivoire soutenu           |
| `--foreground` | oklch(0.20 0.02 160)                  | Vert-noir                |

⚠️ Contraste (calculé WCAG) : l'accent initial `#C97B4A` échouait en AA
(2.93:1 en texte sur ivoire, 3.27:1 avec texte blanc dessus). Le nouveau
`#A85A32` donne **5.34:1 / 5.95:1** → AA OK dans les deux usages.
Déclinaisons hex pour assets statiques : forêt `#22463A`, ivoire `#F7F2E8`,
terracotta `#A85A32`, ivoire clair (traits logo) `#F6F1E7`.

## 5. Typographie

- Display : **Fraunces** (variable, opsz 9–144) — serif éditorial contemporain.
- Texte : **Manrope** (400–700).
- Rejet des suggestions Cinzel/Playfair (Cinzel = registre « faire-part »,
  Playfair = surexploité) : même mood « luxury real estate » validé par la base,
  avec une exécution plus actuelle.
- Hiérarchie : h1 hero `text-5xl→7xl`, titres de section `4xl→5xl`,
  surtitre `uppercase tracking-[0.18em] text-accent`.

## 6. Logo

Maison stylisée en trait fin (toit chevron + murs) sur tuile vert forêt arrondie,
porte terracotta. SVG (header, footer) + `public/favicon.svg`.

## 7. Checklist pré-livraison (état vérifié)

- [x] Aucun emoji comme icône (Lucide uniquement)
- [x] `cursor-pointer` sur les boutons (dans `button.tsx`)
- [x] Focus visible global (`:focus-visible` outline + offset)
- [x] `prefers-reduced-motion` respecté (désactivation globale animations)
- [x] Contraste texte ≥ 4.5:1 (accent corrigé)
- [x] Responsive 375 → 1440 (grilles 1/2/3 colonnes, CTA nav masqué < sm)
- [x] Lazy loading images, espace réservé (aspect-ratio, CLS limité)
