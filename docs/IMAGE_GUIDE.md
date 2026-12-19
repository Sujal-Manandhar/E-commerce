# Image & Media Guide — `shopify`

This guide explains how to add or replace product, category, and hero images in the project.

---

## 1. Recommended Image Sizes & Formats

| Placement | Aspect Ratio | Recommended Size | Format |
|---|---|---|---|
| **Homepage Hero Banner** | `4:5` | `1200 × 1500 px` (or `1600 × 2000 px`) | `.webp` or `.jpg` |
| **Category Cards** | `4:3` | `1200 × 900 px` | `.webp` or `.jpg` |
| **Product Cards & Gallery** | `4:5` | `1200 × 1500 px` | `.webp` or `.jpg` |

- Keep file sizes under **250 KB** per image for fast Core Web Vitals (`LCP`).
- Use consistent neutral/studio backgrounds (`#F5F2EC` or `#FAFAF9`) so product cards align with the Minimalism & Swiss theme.

---

## 2. Option A: Add Images via Admin Dashboard (Recommended for Live Store)

1. Sign in to **Admin Console** at `http://localhost:3000/admin` (`admin@shopify.com.np` / `Admin@12345`).
2. Open **Products & Stock → Add Product**.
3. Either:
   - Click **Upload via Cloudinary** (requires `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` in `.env`), **or**
   - Paste any direct HTTPS image URL (or `/images/your-file.webp`) into **Image URL**.

> **Note:** If you use an external image domain other than `res.cloudinary.com` or `images.unsplash.com`, add its hostname to `images.remotePatterns` in `next.config.ts`.

---

## 3. Option B: Replace Local Assets in `public/images/`

All default studio placeholders live in `public/images/`:
- Hero: `public/images/hero-editorial.svg`
- Categories: `cat-apparel.svg`, `cat-leather.svg`, `cat-home.svg`, `cat-tech.svg`
- Products: `prod-shawl.svg`, `prod-shawl-detail.svg`, `prod-sweater.svg`, `prod-overshirt.svg`, `prod-duffel.svg`, `prod-folio.svg`, `prod-ceramic.svg`, `prod-lamp.svg`, `prod-dock.svg`, `prod-headphones.svg`

To use real photos locally:
1. Drop your `.webp` or `.jpg` files into `public/images/` (e.g., `public/images/prod-shawl.webp`).
2. Update the `url` / `imageUrl` paths in `src/lib/catalog-data.ts` (and re-run `npm run db:seed` if updating seeded database records).

---

## 4. WordPress / WooCommerce Theme Parity
When converting this UI to a WordPress theme later:
- `4:5` Product images map directly to `woocommerce_single` (`1200×1500`) and `woocommerce_thumbnail` (`600×750`).
- `4:3` Category images map to WooCommerce category thumbnails.
