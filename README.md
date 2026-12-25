<div align="center">

# StayBite — PG / Hostel & Tiffin Finder with Verified Reviews

[![Live Frontend](https://img.shields.io/badge/Live%20App-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://pg-tiffin-finder-client.vercel.app)
[![Backend API](https://img.shields.io/badge/API-Render-46E3B7?style=for-the-badge&logo=render&logoColor=black)](https://pg-tiffin-finder.onrender.com/api/health)
[![MongoDB Atlas](https://img.shields.io/badge/Database-MongoDB%20Atlas-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/atlas)
[![React](https://img.shields.io/badge/Frontend-React%20%2B%20Tailwind-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)

**Discover verified PG accommodations, hostels, and homestyle tiffin services backed by real resident and subscriber reviews.**

[🚀 **Open Live App**](https://pg-tiffin-finder-client.vercel.app) · [🩺 **API Health Check**](https://pg-tiffin-finder.onrender.com/api/health) · [📦 **GitHub Repo**](https://github.com/BharatD4/pg-tiffin-finder)

</div>

---

## 📸 Live App Demo Screenshots

### 1. Search, Filters & PG / Tiffin Listings
Search by city, area/locality, nearby college/office, and monthly budget with dynamic filters, sorting (`Most Verified Reviews`, `Highest Rated`, `Lowest Price`), and mobile slide-over filter drawer.

![StayBite Home Search & Listings](docs/images/home-pg-search.png)

### 2. Interactive Map View (Leaflet + OpenStreetMap)
Toggle to **Map View** next to the sort dropdown to inspect all filtered PGs and Tiffins as custom price pins (`₹...`) with verified-review indicator dots and clickable preview popups.

![StayBite Interactive Map View](docs/images/tiffin-map-view.png)

### 3. Side-by-Side Comparison (Up to 3 Listings)
Select up to 3 PG or Tiffin cards with the **Compare** checkbox and launch a side-by-side comparison table across rent, security deposit, amenities/plans, food inclusion, verified ratings, and college distance.

![StayBite Side-by-Side Compare Modal](docs/images/compare-modal.png)

### 4. Verified Reviews & 5-Metric Rating Breakdown
Only students/subscribers confirmed by the owner/admin or via uploaded rent receipt / booking ID earn the **Verified Resident** or **Verified Subscriber** badge.

![StayBite Verified Reviews & Ratings](docs/images/listing-verified-reviews.png)

---

## ✨ Core Features

- **Dual Discovery (PG / Hostels & Tiffins)**: Switch between PGs/Hostels (Gender, Room Sharing, Amenities, Budget) and Tiffin Services (Veg / Non-Veg / Jain, Monthly / Weekly / Trial plans, Delivery / Dine-in).
- **Verified Reviews System**:
  - 5-category rating breakdown: **Cleanliness**, **Food Quality**, **Safety**, **Owner Behavior**, and **Value for Money**.
  - **Verified Resident / Verified Subscriber** badges awarded via owner stay confirmation or admin/owner review of uploaded rent receipts / booking IDs.
  - Photo uploads with reviews and helpful upvotes.
- **Interactive Map View & Compare**:
  - Leaflet + OpenStreetMap (zero API key required) with auto-fitting bounds and custom price pins.
  - Floating compare bar + side-by-side comparison table for up to 3 listings.
- **Role-Based Dashboards & Moderation**:
  - **Student Dashboard (`/dashboard`)**: Saved bookmarks, visit/trial request tracking, and verification proof uploads.
  - **Owner Dashboard (`/owner-dashboard`)**: Add/edit/delete listings with Multer/Cloudinary photo uploads, accept/reject visit & trial requests, and verify genuine tenants/subscribers.
  - **Admin Panel (`/admin`)**: Inspect uploaded receipts to approve/reject resident proofs, approve or flag new listings, and view platform analytics.
- **In-App Notifications**: Real-time navbar bell notifications when visit/trial requests are accepted/rejected, stays are verified, reviews are approved, or listings are moderated.
- **Production Security & Performance**: `helmet`, `express-rate-limit`, `express-mongo-sanitize`, recursive XSS input sanitization, toast notifications, and `React.lazy` + `Suspense` route code-splitting.

---

## 🔑 Live Demo Credentials

You can test every role immediately on the live site using the quick-fill demo buttons on [`/login`](https://pg-tiffin-finder-client.vercel.app/login) (password for all demo accounts: `password123`):

| Role | Email | Password | Capabilities |
| :--- | :--- | :--- | :--- |
| **Student** | `student@demo.com` | `password123` | Search, compare, bookmark, book visits/trials, upload receipts & reviews |
| **PG Owner** | `owner@demo.com` | `password123` | Manage PG listings, accept/reject visits, verify tenants & review proofs |
| **Tiffin Owner** | `tiffinowner@demo.com` | `password123` | Manage Tiffin plans & menus, verify subscribers & trial requests |
| **Admin** | `admin@demo.com` | `password123` | Platform analytics, receipt verification queue, approve/flag listings |

---

## 🛠 Tech Stack & Architecture

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18 (Vite), Tailwind CSS, React Router, Axios, Lucide Icons, Leaflet (`react-leaflet`) |
| **Backend** | Node.js, Express.js (MVC), Mongoose ODM, Multer (with optional Cloudinary), JWT, `bcryptjs` |
| **Security** | `helmet`, `express-rate-limit`, `express-mongo-sanitize`, custom payload sanitization |
| **Hosting** | Vercel (Frontend), Render (Backend), MongoDB Atlas (Database) |

### Project Structure
```text
pg-tiffin-finder/
├── client/                  # React + Vite frontend (deployed on Vercel)
│   ├── src/
│   │   ├── api/             # Axios client & asset URL resolver
│   │   ├── components/      # Navbar, MapView, ListingCard, CompareBar, CompareModal, ReviewSection
│   │   ├── context/         # AuthContext, CompareContext, ToastContext
│   │   └── pages/           # HomePage, ListingDetailPage, User/Owner/Admin Dashboards
│   └── vercel.json          # Vite build & SPA rewrite rules
├── server/                  # Express + Mongoose MVC backend (deployed on Render)
│   ├── config/              # MongoDB connection
│   ├── controllers/         # Auth, Listing, Inquiry, Review, Notification, Admin
│   ├── middleware/          # JWT/RBAC, Multer upload, sanitizeInput, errorHandler
│   ├── models/              # User, Listing, Inquiry, Review, Notification
│   ├── routes/              # REST API endpoints
│   └── seed.js              # Sample data seeder (users, 6 PGs, 6 Tiffins, 14 reviews)
├── docs/images/             # Live app demo screenshots
└── render.yaml              # Render Blueprint configuration
```

---

## 💻 Local Setup Instructions

### 1. Clone & Start Backend (`/server`)
```bash
git clone https://github.com/BharatD4/pg-tiffin-finder.git
cd pg-tiffin-finder/server
npm install
cp .env.example .env
# Update MONGO_URI and JWT_SECRET in .env
npm run seed
npm run dev
```
Backend runs at `http://localhost:5000`.

### 2. Start Frontend (`/client`)
```bash
cd ../client
npm install
cp .env.example .env
npm run dev
```
Frontend runs at `http://localhost:5173`.
