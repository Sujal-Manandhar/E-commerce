<<<<<<< HEAD
# shopify — Scalable Nepal E-Commerce Platform

A commercial-grade, full-stack e-commerce web application tailored for **Nepal (NPR currency, all 7 provinces, eSewa/Khalti/Fonepay/COD)** with clean modular architecture ready for future Android/iOS mobile apps and straightforward WordPress theme portability.

## Key Features
- **Customer Storefront:** Editorial homepage, filterable & sortable catalog (`/products`), rich product detail pages (`/products/[slug]`) with variants, specs, reviews & JSON-LD SEO, persistent shopping cart (`/cart`), Nepal-aware guest & registered checkout (`/checkout`), and customer dashboard (`/account`) with 9-stage order tracking.
- **English + Nepali Architecture:** Built-in `EN / NE` language switcher and `NPR` currency formatting (`Rs.` / `रू`).
- **Admin Dashboard (`/admin`):** Role-protected (`ADMIN` / `STAFF`) portal with KPI cards, 7-day revenue chart, product/category/inventory CRUD, 9-stage order lifecycle management, customer management, coupon builder, review moderation, and store settings.
- **Database & API:** Normalized PostgreSQL schema via Prisma ORM (20+ models, ACID transactions) and versioned `/api/v1/*` REST endpoints supporting both HTTP-only web cookies and Bearer JWTs for future mobile apps.
- **Security:** `bcryptjs` password hashing, JWT session verification, rate limiting, Zod validation, security headers, and strict server-side payment verification.

## Tech Stack
- **Frontend:** Next.js 15 (App Router, TypeScript), Tailwind CSS v4, Radix/shadcn-style UI primitives, Lucide React, React Hook Form, Zod, TanStack Query
- **Backend & DB:** Next.js Route Handlers (`/api/v1/*`), PostgreSQL, Prisma ORM
- **Integrations:** eSewa v2, Khalti KPG-2, Fonepay adapter, Cash on Delivery, Cloudinary signed uploads, Nodemailer SMTP, Google OAuth 2.0

## Local Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Configure environment variables:**
   ```bash
   cp .env.example .env
   ```
   Update `DATABASE_URL` with your PostgreSQL connection string and set `AUTH_SECRET`.
3. **Run Prisma migrations & seed initial catalog/users:**
   ```bash
   npx prisma generate
   npx prisma migrate dev --name init
   npm run db:seed
   ```
4. **Start development server:**
   ```bash
   npm run dev
   ```

### Seeded Accounts (after running `npm run db:seed`)
- **Admin:** `admin@shopify.com.np` / `Admin@12345`
- **Customer:** `customer@shopify.com.np` / `Customer@12345`
- **Promo Codes:** `WELCOME10` (10% off over Rs. 1,500), `NEPAL500` (Rs. 500 off over Rs. 4,000)

## Verification & Testing
```bash
npm run typecheck
npm run test
npm run lint
npm run build
```

## Documentation
- [Image & Media Guide](docs/IMAGE_GUIDE.md)
- [REST API Specification](docs/API.md)
- [Deployment & WordPress Theme Conversion Guide](docs/DEPLOYMENT.md)
- [UI/UX Design System](design-system/shopify/MASTER.md)
=======
# E-commerce
>>>>>>> 6db6e443871425a3f92dbc97ab60b72685166baa
