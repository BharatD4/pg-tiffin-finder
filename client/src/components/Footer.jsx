import { ShieldCheck, Building2, UtensilsCrossed } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <div className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <Building2 className="h-5 w-5 text-indigo-600" />
              <span>StayBite</span>
            </div>
            <p className="mt-1 max-w-md text-sm text-slate-500">
              Discover verified PG accommodations, hostels, and homestyle tiffin services backed by
              real resident and subscriber reviews.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-sm text-slate-600">
            <Link to="/?type=pg" className="flex items-center gap-1.5 hover:text-indigo-600">
              <Building2 className="h-4 w-4" /> PG / Hostels
            </Link>
            <Link to="/?type=tiffin" className="flex items-center gap-1.5 hover:text-indigo-600">
              <UtensilsCrossed className="h-4 w-4" /> Tiffin Services
            </Link>
            <span className="flex items-center gap-1.5 text-emerald-700 font-medium">
              <ShieldCheck className="h-4 w-4" /> Verified Reviews System
            </span>
          </div>
        </div>
        <div className="mt-6 border-t border-slate-100 pt-6 text-xs text-slate-400">
          © {new Date().getFullYear()} StayBite — PG / Hostel & Tiffin Finder with Verified Reviews.
        </div>
      </div>
    </footer>
  );
}
