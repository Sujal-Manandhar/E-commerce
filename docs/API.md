# shopify REST API Reference (`/api/v1`)

All endpoints return a consistent JSON envelope designed for both the Next.js web client and future Android/iOS mobile applications:

```json
{
  "success": true,
  "data": {},
  "meta": {}
}
```

Errors return:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Human-readable explanation"
  }
}
```

## Authentication
- **Web clients:** HTTP-only `shopify_session` cookie set on `/api/v1/auth/login` or `/api/v1/auth/register`.
- **Mobile clients (Android / iOS):** Pass `Authorization: Bearer <token>` returned in `{ data: { token } }`.

## Endpoints

### Storefront & Catalog
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/v1/health` | Service and PostgreSQL database connectivity check |
| `GET` | `/api/v1/categories` | Active categories with product counts |
| `GET` | `/api/v1/products` | Filterable catalog (`q`, `category`, `minPrice`, `maxPrice`, `featured`, `inStock`, `sort`, `page`, `limit`) |
| `GET` | `/api/v1/products/:slug` | Single product details, variants, stock, specifications, and reviews |
| `POST` | `/api/v1/storefront/newsletter` | Newsletter subscription (rate-limited) |
| `POST` | `/api/v1/storefront/contact` | Contact inquiry submission (rate-limited) |

### Auth & Account
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/v1/auth/register` | Register customer account and send verification email |
| `POST` | `/api/v1/auth/login` | Authenticate user and issue cookie + JWT bearer token |
| `POST` | `/api/v1/auth/logout` | Clear web session cookie |
| `GET` | `/api/v1/auth/verify-email` | Verify email token |
| `POST` | `/api/v1/auth/forgot-password` | Dispatch password reset link |
| `POST` | `/api/v1/auth/reset-password` | Complete password reset using token |
| `GET` | `/api/v1/auth/google` | Google OAuth 2.0 login flow |
| `GET` | `/api/v1/account/overview` | Authenticated customer profile, addresses, and order tracking history |
| `POST` | `/api/v1/account/addresses` | Save a Nepal delivery address |
| `POST` | `/api/v1/account/password` | Update password |
| `GET/POST/DELETE` | `/api/v1/account/wishlist` | Manage customer wishlist |

### Cart, Checkout & Payments
| Method | Endpoint | Description |
|---|---|---|
| `GET/POST/DELETE` | `/api/v1/cart` | Persist cart items for authenticated users or `guestToken` |
| `POST` | `/api/v1/checkout` | Atomic transactional order creation, stock reservation, coupon calculation, and gateway initiation (`ESEWA`, `KHALTI`, `FONEPAY`, `COD`) |
| `POST` | `/api/v1/payments/verify` | Server-to-server payment verification (eSewa HMAC + status API, Khalti lookup API) |
| `GET` | `/api/v1/orders/:orderNumber` | Fetch order summary and 9-stage tracking timeline |

### Admin (`ADMIN` / `STAFF` role required)
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/v1/admin/overview` | KPI totals, 7-day sales chart series, recent orders |
| `GET/POST` | `/api/v1/admin/products` | List and create products with variants & inventory |
| `PATCH/DELETE` | `/api/v1/admin/products/:id` | Update product details/stock or delete product |
| `GET/POST` | `/api/v1/admin/categories` | Manage categories |
| `GET` | `/api/v1/admin/orders` | List all orders |
| `PATCH` | `/api/v1/admin/orders/:id` | Transition order status (9 stages), update tracking, auto-restock on cancel/refund |
| `GET/PATCH` | `/api/v1/admin/customers` | View and activate/suspend customer accounts |
| `GET/POST/DELETE` | `/api/v1/admin/coupons` | Manage discount coupons |
| `GET/PATCH` | `/api/v1/admin/reviews` | Moderate customer reviews |
| `GET/PATCH` | `/api/v1/admin/settings` | Manage announcement bar, shipping rates, and payment method toggles |
| `POST` | `/api/v1/admin/upload-signature` | Generate signed Cloudinary upload parameters |
