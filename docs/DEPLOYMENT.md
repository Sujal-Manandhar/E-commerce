# Deployment & WordPress Theme Conversion Guide

## 1. PostgreSQL Setup (Local & Production)

### Local PostgreSQL 18 (Windows)
1. Create a database named `shopify_db`:
   ```sql
   CREATE DATABASE shopify_db;
   ```
2. Copy `.env.example` to `.env` and set `DATABASE_URL`:
   ```env
   DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/shopify_db?schema=public"
   ```
3. Generate Prisma Client, push/migrate schema, and seed initial data:
   ```bash
   npx prisma generate
   npx prisma migrate dev --name init
   npm run db:seed
   ```

### Managed Production PostgreSQL + Vercel
- Recommended PostgreSQL providers: **Neon**, **Supabase**, **Railway**, or **AWS RDS**.
- Set all environment variables from `.env.example` in Vercel Project Settings.
- Run `npx prisma migrate deploy` as part of your release step before serving traffic.

## 2. External Credentials Checklist
- `AUTH_SECRET`: 32+ character random secret (`openssl rand -base64 32`).
- `ESEWA_MERCHANT_CODE` & `ESEWA_SECRET_KEY`: Sandbox defaults (`EPAYTEST`) work for testing; switch `ESEWA_ENV="production"` with live merchant keys.
- `KHALTI_SECRET_KEY`: Required from your Khalti Merchant Dashboard (`KHALTI_ENV="production"` for live).
- `FONEPAY_MERCHANT_CODE` & `FONEPAY_SECRET_KEY`: Required after Fonepay merchant onboarding.
- `CLOUDINARY_*`: Required for signed admin image uploads.
- `GOOGLE_CLIENT_ID` & `GOOGLE_CLIENT_SECRET`: Required for Google OAuth sign-in.
- `SMTP_*`: Required to deliver verification & password reset emails (logs preview in dev if unset).

## 3. Converting the Storefront UI to a WordPress / WooCommerce Theme Later
The storefront UI was intentionally architected for smooth future conversion into a WordPress / WooCommerce theme:

1. **Design Tokens (`src/app/globals.css` -> `theme.json`):**
   - All color roles (`--color-background`, `--color-primary`, `--color-accent`, `--color-border`, etc.) and fonts (`Cormorant`, `Montserrat`) are centralized in `:root`. Copy these directly into WordPress `theme.json` `settings.color.palette` and `settings.typography.fontFamilies`.
2. **Template Part Alignment:**
   - `AnnouncementBar` + `SiteHeader` -> `header.php` / `parts/header.html`
   - `SiteFooter` -> `footer.php` / `parts/footer.html`
   - `ProductCard` (`wp-product-card`) -> `woocommerce/content-product.php`
   - `HomePage` sections (`wp-hero-section`, `wp-categories-section`, etc.) -> `front-page.php` or block patterns
   - `ProductCatalogView` -> `woocommerce/archive-product.php`
   - `ProductDetailView` -> `woocommerce/single-product.php`
   - `CartPage` / `CheckoutPage` -> `woocommerce/cart/cart.php` & `woocommerce/checkout/form-checkout.php`
3. **CSS Portability:**
   - Every major section carries semantic `.wp-*` landmark classes alongside standard Tailwind utility classes, making stylesheet extraction (`style.css` / compiled Tailwind build) straightforward when moving to PHP templates.
