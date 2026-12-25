import { Link, useNavigate } from 'react-router-dom';
import {
  MapPin,
  Star,
  ShieldCheck,
  Heart,
  Building2,
  UtensilsCrossed,
  GraduationCap,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCompare } from '../context/CompareContext';
import { useToast } from '../context/ToastContext';
import { FALLBACK_IMAGE, resolveAssetUrl } from '../api/axios';

export default function ListingCard({ listing }) {
  const { user, toggleBookmark, isBookmarked } = useAuth();
  const { compareItems, isCompared, toggleCompare, maxItems } = useCompare();
  const { toast } = useToast();
  const navigate = useNavigate();
  const saved = isBookmarked(listing._id);
  const compared = isCompared(listing._id);
  const compareLimitReached = !compared && compareItems.length >= maxItems;
  const isPG = listing.listingType === 'pg';

  const handleBookmark = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast.info('Please sign in to save listings');
      navigate('/login');
      return;
    }
    try {
      const added = await toggleBookmark(listing._id);
      toast.success(added ? 'Saved to bookmarks' : 'Removed from bookmarks');
    } catch {
      toast.error('Failed to update bookmark');
    }
  };

  const handleCompareToggle = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (compareLimitReached) {
      toast.error(`You can compare up to ${maxItems} listings at a time`);
      return;
    }
    toggleCompare(listing);
    toast.info(compared ? 'Removed from compare' : 'Added to compare');
  };

  const coverImg = listing.photos?.[0]
    ? resolveAssetUrl(listing.photos[0])
    : FALLBACK_IMAGE;

  return (
    <Link
      to={`/listings/${listing._id}`}
      className={`group flex flex-col overflow-hidden rounded-2xl border bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
        compared ? 'border-indigo-500 ring-2 ring-indigo-500/20' : 'border-slate-200'
      }`}
    >
      <div className="relative h-48 w-full overflow-hidden bg-slate-100">
        <img
          src={coverImg}
          alt={listing.title}
          onError={(e) => {
            e.currentTarget.src = FALLBACK_IMAGE;
          }}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />

        {/* Top Left Badge */}
        <div className="absolute left-3 top-3 flex items-center gap-1.5">
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold shadow-sm ${
              isPG ? 'bg-indigo-600 text-white' : 'bg-amber-500 text-white'
            }`}
          >
            {isPG ? (
              <>
                <Building2 className="h-3.5 w-3.5" />
                {listing.pgDetails?.gender || 'PG'}
              </>
            ) : (
              <>
                <UtensilsCrossed className="h-3.5 w-3.5" />
                Tiffin
              </>
            )}
          </span>

          {!listing.isAvailable && (
            <span className="rounded-full bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white shadow-sm">
              Full
            </span>
          )}
        </div>

        {/* Top Right Bookmark */}
        <button
          onClick={handleBookmark}
          aria-label="Save listing"
          className="absolute right-3 top-3 rounded-full bg-white/90 p-2 text-slate-600 shadow-sm backdrop-blur transition hover:bg-white hover:text-rose-500"
        >
          <Heart className={`h-4 w-4 ${saved ? 'fill-rose-500 text-rose-500' : ''}`} />
        </button>

        {/* Bottom Verified Reviews Pill */}
        {listing.verifiedReviewsCount > 0 && (
          <div className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-emerald-600/95 px-2.5 py-1 text-xs font-semibold text-white shadow-sm backdrop-blur">
            <ShieldCheck className="h-3.5 w-3.5" />
            {listing.verifiedReviewsCount} Verified{' '}
            {listing.verifiedReviewsCount === 1 ? 'Review' : 'Reviews'}
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="line-clamp-1 text-base font-bold text-slate-900 group-hover:text-indigo-600">
            {listing.title}
          </h3>
          <div className="flex shrink-0 items-center gap-1 rounded-lg bg-amber-50 px-2 py-0.5 text-xs font-bold text-amber-700">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            <span>{listing.averageRating ? listing.averageRating.toFixed(1) : 'New'}</span>
          </div>
        </div>

        <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
          {listing.area}, {listing.city}
        </p>

        {listing.nearbyLandmarks?.[0] && (
          <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-indigo-600">
            <GraduationCap className="h-3.5 w-3.5 shrink-0" />
            Near {listing.nearbyLandmarks[0]}
          </p>
        )}

        {/* Tags */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {isPG ? (
            <>
              {listing.pgDetails?.roomTypes?.slice(0, 3).map((r) => (
                <span
                  key={r.type}
                  className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                >
                  {r.type}
                </span>
              ))}
              {listing.pgDetails?.amenities?.slice(0, 3).map((am) => (
                <span
                  key={am}
                  className="rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-700"
                >
                  {am}
                </span>
              ))}
            </>
          ) : (
            <>
              {listing.tiffinDetails?.mealTypes?.map((m) => (
                <span
                  key={m}
                  className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                    m === 'Veg'
                      ? 'bg-emerald-50 text-emerald-700'
                      : m === 'Jain'
                      ? 'bg-amber-50 text-amber-700'
                      : 'bg-rose-50 text-rose-700'
                  }`}
                >
                  {m}
                </span>
              ))}
              {listing.tiffinDetails?.deliveryMode && (
                <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                  {listing.tiffinDetails.deliveryMode}
                </span>
              )}
              {listing.tiffinDetails?.plans?.slice(0, 2).map((p) => (
                <span
                  key={p.name}
                  className="rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-700"
                >
                  {p.name}
                </span>
              ))}
            </>
          )}
        </div>

        <div className="mt-auto flex items-end justify-between border-t border-slate-100 pt-3">
          <div>
            <span className="text-[11px] text-slate-400">Starting from</span>
            <p className="text-lg font-bold text-slate-900">
              ₹{listing.price?.toLocaleString('en-IN')}
              <span className="text-xs font-normal text-slate-500">/mo</span>
            </p>
          </div>
          <div className="flex flex-col items-end gap-1.5">
            <label
              onClick={handleCompareToggle}
              title={
                compareLimitReached
                  ? `Maximum ${maxItems} items can be compared`
                  : 'Add to comparison'
              }
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 text-[11px] font-semibold transition ${
                compared
                  ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                  : compareLimitReached
                  ? 'cursor-not-allowed border-slate-200 bg-slate-50 text-slate-400'
                  : 'cursor-pointer border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:text-indigo-600'
              }`}
            >
              <input
                type="checkbox"
                checked={compared}
                disabled={compareLimitReached}
                onChange={() => {}}
                className="h-3.5 w-3.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span>Compare</span>
            </label>
            <span className="text-xs font-semibold text-indigo-600 group-hover:underline">
              {listing.totalReviews} {listing.totalReviews === 1 ? 'review' : 'reviews'} →
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
