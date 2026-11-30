# Lyness Immobilier — Design System (MASTER)

> Source de vérité visuelle. **v3 — direction « Éditorial magazine »** (2026-11-30) :
> refonte assumée pour casser le look IA générique. Fins d'inspiration : magazines
> d'architecture, catalogues de maisons de vente, grille typographique suisse.
> Ancienne version (cartes arrondies + ombres douces) remplacée — ne pas mélanger les deux.

## 1. Produit & audience
- Agence immobilière indépendante, Treichville (Abidjan, Côte d'Ivoire).
- Cibles : vendeurs/locateurs de biens (CTA estimation) + acheteurs/locataires (recherche).
- Devises/prix : FCFA (XOF), format `45 000 000 FCFA`, `/mois` en location.

## 2. Principes anti-IA (la v3 existe pour ça)
- **Zéro ombre portée** sur le site public : séparation par filets 1px et aplats.
- **Zéro rayon** : `--radius: 0`. Angles vifs partout (y compris composants shadcn admin).
- **Grille visible** : cartes d'annonces à bordures jointives (`gap-px bg-border`),
  comme un cahier de vente imprimé.
- **Numérotation éditoriale** : sections `01 — Sélection`, items réassurance `01/02/03`.
- **Chiffres tabulaires** (`tabular-nums`) sur tous les prix et stats.
- Display en **font-light** très grand (`clamp(3rem, 9vw, 7.5rem)`), italiques
  terracotta ponctuelles. Jamais de centrage décoratif généralisé.
- Boutons : rectangles pleins, libellés `uppercase tracking-widest text-[11px]`.
- Icônes (Lucide) rares : listes de contact uniquement, jamais en décoration de cartes.
- Interdits : `rounded-full` décoratif, `shadow-soft/lift` en pages publiques,
  badges pill flottants sur photos, blocs « 3 cartes d'icônes ».

## 3. Pattern de page (landing.csv → marketplace-directory, dial variance 8)
- Accueil : hero **plein cadre 92vh** (masthead, filet, recherche en ligne) →
  bandeau stats réglé (`divide-x`, masqué si base vide) → sélection (grille jointive)
  → réassurance en **lignes numérotées** → bande CTA vert forêt pleine largeur.
- CTA primaire : recherche du hero + « Estimer mon bien » (rectangle) dans la navbar.
- Navbar : nav uppercase 11px ; état actif = souligné 2px terracotta (pas de pill).
- Fiche annonce : specs en `dl` réglé (`divide-x`, filets haut/bas), aside bordé sticky.
- Contact : liste à filets (pas de cartes), valeurs soulignées au hover.

## 4. Couleurs (oklch, tokens `src/styles.css`)
| Token | Clair | Rôle |
|---|---|---|
| `--background` | oklch(0.975 0.008 85) | Ivoire |
| `--primary` | oklch(0.30 0.045 165) | Vert forêt profond (bandes, footer) |
| `--accent` | oklch(0.552 0.116 46) (≈ #A85A32) | Terracotta argile brûlée (AA 5.34:1) |
| `--border` | oklch(0.89 0.015 85) | Filets — l'outil principal de séparation |
| `--foreground` | oklch(0.20 0.02 160) | Vert-noir |

Hex pour assets statiques : forêt `#22463A`, ivoire `#F7F2E8`, terracotta `#A85A32`.

## 5. Typographie
- Display : **Fraunces** light — h1 `clamp(3rem→7.5rem)`, h2 `4xl→6xl`,
  italiques terracotta ponctuelles.
- Texte : **Manrope**. Eyebrows : `11px uppercase tracking-[0.2em]+`.
- Prix et compteurs : `tabular-nums`.
- (Historique v2 : Fraunces/Manrope validés contre Cinzel/Playfair — toujours d'actualité.)

## 6. Logo
Inchangé (maison trait fin + porte terracotta). Version à angles plus droits à
ré-évaluer avec la propriétaire.

## 7. Checklist pré-livraison (état vérifié)
- [x] Aucun emoji comme icône (Lucide uniquement)
- [x] Focus visible global (`:focus-visible` outline + offset)
- [x] `prefers-reduced-motion` respecté
- [x] Contraste texte ≥ 4.5:1 (accent #A85A32 validé)
- [x] Responsive 375 → 1440 (grilles jointives, nav uppercase, CTA masqué < sm)
- [x] Lazy loading images, aspect-ratio réservé (CLS limité)
