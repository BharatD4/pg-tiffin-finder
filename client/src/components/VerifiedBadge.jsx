import { ShieldCheck, Clock, ShieldAlert, XCircle } from 'lucide-react';

export default function VerifiedBadge({ status, listingType, showUnverified = false }) {
  if (status === 'verified') {
    const label = listingType === 'tiffin' ? 'Verified Subscriber' : 'Verified Resident';
    return (
      <span
        title="Stay or subscription confirmed by the owner/admin or verified receipt"
        className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-600/20"
      >
        <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
        {label}
      </span>
    );
  }

  if (status === 'pending' && showUnverified) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700 ring-1 ring-inset ring-amber-600/20">
        <Clock className="h-3.5 w-3.5" />
        Verification Pending
      </span>
    );
  }

  if (status === 'rejected' && showUnverified) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-medium text-rose-700 ring-1 ring-inset ring-rose-600/20">
        <XCircle className="h-3.5 w-3.5" />
        Verification Rejected
      </span>
    );
  }

  if (showUnverified) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600 ring-1 ring-inset ring-slate-500/20">
        <ShieldAlert className="h-3.5 w-3.5" />
        Unverified Review
      </span>
    );
  }

  return null;
}
