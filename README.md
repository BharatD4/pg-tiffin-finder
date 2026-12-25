# StayBite — PG / Hostel & Tiffin Finder with Verified Reviews

A full-stack MERN web application connecting students and working professionals with verified PG accommodations, hostels, and homestyle tiffin services.

## Key Features
- **Search, Filters & Sorting**: Filter by city, locality, nearby college/office, budget, gender, room sharing, amenities (Wi-Fi, AC, Laundry, Food Included, Power Backup), meal type (Veg, Non-Veg, Jain), tiffin plan (Monthly, Weekly, Trial), and delivery mode. Sort by Lowest Price, Highest Rated, or Most Verified Reviews.
- **Interactive Map View**: Toggle between List View and Leaflet + OpenStreetMap Map View with custom price pins and clickable preview popups.
- **Side-by-Side Comparison**: Compare up to 3 PG or Tiffin listings across rent, security deposit, amenities, food, verified ratings, and college distance.
- **Verified Reviews System**: Only tenants/subscribers confirmed by the owner/admin or via uploaded rent receipt / booking ID receive a **Verified Resident** or **Verified Subscriber** badge. Includes 5-category rating breakdowns, photo uploads, and helpful upvotes.
- **Real File & Receipt Uploads**: Uses Multer local storage (`/uploads`) out-of-the-box with optional Cloudinary cloud upload via environment variables.
- **Role-Based Dashboards**:
  - **Student Dashboard (`/dashboard`)**: Saved listings, visit/trial inquiry status tracking, and review verification proof uploads.
  - **Owner Dashboard (`/owner-dashboard`)**: Add/edit/delete PG or Tiffin listings with photo uploads, accept/reject visit & trial requests, and verify genuine tenants/subscribers.
  - **Admin Panel (`/admin`)**: Inspect uploaded receipts to approve/reject resident/subscriber verifications, approve or flag new listings, and view platform analytics.
- **In-App Notifications**: Real-time navbar bell icon notifying students when visit/trial requests are accepted/rejected or reviews are verified, and notifying owners on new inquiries or listing moderation.

---

## Tech Stack
- **Frontend**: React 18 (Vite), Tailwind CSS, React Router, Axios, Lucide Icons, Leaflet (`react-leaflet`)
- **Backend**: Node.js, Express.js (MVC pattern), Multer, JWT (`jsonwebtoken`), `bcryptjs`
- **Database**: MongoDB + Mongoose ODM

---

## Local Setup Instructions

### 1. Prerequisites
- Node.js `v18+` (tested on `v22.x`)
- MongoDB running locally (`mongodb://127.0.0.1:27017`) or a MongoDB Atlas connection string

### 2. Configure & Start Backend (`/server`)
```bash
cd server
npm install
cp .env.example .env
# Edit .env with your MONGO_URI and JWT_SECRET
npm run seed
npm run dev
```
The API server starts on `http://localhost:5000`.

### 3. Configure & Start Frontend (`/client`)
```bash
cd client
npm install
cp .env.example .env
npm run dev
```
The React app opens at `http://localhost:5173`.

### Demo Accounts (Password: `password123`)
| Role | Email | Password |
| :--- | :--- | :--- |
| Student | `student@demo.com` | `password123` |
| PG Owner | `owner@demo.com` | `password123` |
| Tiffin Owner | `tiffinowner@demo.com` | `password123` |
| Admin | `admin@demo.com` | `password123` |

---

## Deployment Guide (Render + Vercel)

### Backend on Render (Web Service)
1. Push the repository to GitHub.
2. Create a new **Web Service** on [Render](https://render.com) pointing to the `/server` root directory.
3. Configure build & start commands:
   - **Build Command**: `npm install`
   - **Start Command**: `node server.js`
4. Add Environment Variables in Render:
   - `PORT`: `5000` (or Render default)
   - `MONGO_URI`: Your MongoDB Atlas URI
   - `JWT_SECRET`: Strong random string
   - `JWT_EXPIRES_IN`: `7d`
   - `CLIENT_URL`: Your deployed Vercel URL (e.g., `https://staybite.vercel.app`)
   - *(Recommended for persistent production uploads)* Add `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET`.
5. Run `node seed.js` once from Render Shell to populate initial data.

### Frontend on Vercel
1. Import the repository on [Vercel](https://vercel.com) and set the **Root Directory** to `client`.
2. Framework Preset: **Vite** (`npm run build`, output directory `dist`).
3. Add Environment Variable in Vercel:
   - `VITE_API_URL`: `https://<your-render-service>.onrender.com/api`
4. Deploy! `client/vercel.json` is preconfigured so React Router routes rewrite cleanly to `/index.html`.
