# Nirmol — Smart Waste Collection & Recycling Platform (Client)

Nirmol is a full-stack Smart Waste Collection & Recycling Platform built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS v4**, **Better Auth**, **Stripe**, **Cloudinary**, **Recharts**, and **Google Gemini AI**. It connects households and businesses with field collection operators and recycling recovery centers across Bangladesh.

---

## Key Features

### Public Website
* **Home Page (`/`):** Hero section, live active waste categories from MongoDB, platform benefits, 5-step collection workflow, recycling awareness guide, and nationwide coverage overview.
* **Our Services (`/services`):** Core residential, commercial, and e-waste services paired with live Admin-managed waste streams.
* **Waste Categories & Rates (`/waste-categories`):** Dynamic active categories with examples, category details modal, and live per-kg BDT rate schedule.
* **AI Recycling Assistant (`/assistant` + floating widget):** Gemini-powered assistant that explains waste categories, dry separation, accepted items, and the 5-step pickup process.
* **About, Privacy Policy & Terms (`/about`, `/privacy`, `/terms`).**

### Authentication & Role-Based Access Control
* Powered by **Better Auth** with `@better-auth/mongo-adapter` and the **JWT plugin** (`Authorization: Bearer <token>` verified by Express via JWKS).
* Supports Email/Password login and Google OAuth.
* Public registration (`/register`) strictly creates **Customer** accounts only (`role` locked server-side).
* Automatic role-based redirect on sign-in (`Customer → /dashboard`, `Operator → /operator/dashboard`, `Admin → /admin/dashboard`).

### Customer Portal (`/dashboard`)
* **Overview (`/dashboard`):** 6 KPI cards, `AWAITING_PAYMENT` Stripe invoice banner, recent requests, and status breakdown.
* **Request Pickup (`/dashboard/request-pickup`):** Multi-category selection, estimated kg, optional notes & waste photos (Cloudinary), active Admin-managed service areas, and live estimated fee summary.
* **My Requests (`/dashboard/requests` & `/dashboard/requests/[id]`):** Search, status filter, newest/oldest sort, pagination, 6-step connected progress timeline, pre-collection cancellation, and per-category recycling summary.
* **Payment History (`/dashboard/payments`):** Server-side Stripe Checkout verification, cancelled payment retry support, and printable transaction receipts.
* **Profile (`/dashboard/profile`):** Update name, phone, pickup address, and Cloudinary profile photo.

### Operator Portal (`/operator`)
* **Overview (`/operator/dashboard`):** 6 KPI cards + 3 Recharts analytics charts (collection statistics, category distribution, monthly collected weight).
* **Assigned Pickups (`/operator/requests` & `/operator/requests/[id]`):** Confirm pickup schedule (`SCHEDULED`), record on-site actual weights against locked per-kg rates, upload optional collection proof photos, and generate final Stripe invoices (`AWAITING_PAYMENT`).
* **Sorting & Recycling (`/operator/recycling`):** Log recyclable vs. non-recyclable weights with strict `Recyclable + Non-Recyclable = Actual Weight` validation, select active recycling centers, and complete processed requests (`COMPLETED`).
* **Profile (`/operator/profile`):** Update operator contact details and profile photo.

### Admin Portal (`/admin`)
* **Platform Overview (`/admin/dashboard`):** 9 KPI cards + live MongoDB aggregation charts (monthly requests, monthly revenue, category distribution, recycled vs. non-recycled recovery rate, status distribution, area-wise stats, and recycling center performance).
* **Collection Requests (`/admin/requests`):** Search, request & payment status filters, approve & assign operators, reassign before collection, reject with reason, and inspect full details.
* **Waste Categories (`/admin/categories`):** Full CRUD with Cloudinary image uploads, per-kg pricing, and safe deactivation for categories used in existing requests.
* **Operators (`/admin/operators`):** Admin-only Operator account creation, workload/weight stats, activate/deactivate, and safe deletion.
* **Service Areas & Recovery Hubs (`/admin/areas`):** Manage active collection service areas and recycling centers.

---

## Tech Stack

* **Framework:** Next.js 16 (App Router) + React 19 + TypeScript
* **Styling & Animation:** Tailwind CSS v4, CVA, Lucide Icons, Framer Motion
* **Charts & Forms:** Recharts, React Hook Form, Zod, React Hot Toast
* **Authentication:** Better Auth + MongoDB Adapter + JWT Plugin
* **Backend API:** Separate Express.js + Mongoose + Stripe + Cloudinary + Gemini server (`nirmol-server`)

---

## Local Setup

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file in the project root:
```env
MONGODB_URL=your_mongodb_connection_string
DB_NAME=nirmol
BETTER_AUTH_SECRET=your_shared_auth_secret
BETTER_AUTH_URL=http://localhost:3000
NEXT_PUBLIC_BETTER_AUTH_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:5000
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
```

3. Start the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.
