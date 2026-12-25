import { Link } from 'react-router-dom';
import {
  X,
  Star,
  ShieldCheck,
  GraduationCap,
  CheckCircle2,
  XCircle,
  Scale,
  MapPin,
} from 'lucide-react';
import { useCompare } from '../context/CompareContext';
import { FALLBACK_IMAGE, resolveAssetUrl } from '../api/axios';

export default function CompareModal() {
  const { compareItems, isModalOpen, closeCompareModal, removeCompare } = useCompare();

  if (!isModalOpen || compareItems.length === 0) return null;

  const lowestPrice = Math.min(...compareItems.map((i) => Number(i.price) || Infinity));
  const highestRating = Math.max(...compareItems.map((i) => Number(i.averageRating) || 0));

  const getFoodSummary = (item) => {
    if (item.listingType === 'tiffin') {
      const types = item.tiffinDetails?.mealTypes?.join(', ') || 'Homestyle Meals';
      const perMeal = item.tiffinDetails?.pricePerMeal
        ? ` (₹${item.tiffinDetails.pricePerMeal}/meal)`
        : '';
      return { included: true, text: `${types}${perMeal}` };
    }
    const hasFood = item.pgDetails?.amenities?.includes('Food Included');
    return {
      included: hasFood,
      text: hasFood ? 'Food Included in Rent' : 'Not Included (Self / External Tiffin)',
    };
  };

  const getAmenitiesOrService = (item) => {
    if (item.listingType === 'pg') {
      return item.pgDetails?.amenities || [];
    }
    const plans = item.tiffinDetails?.plans?.map((p) => `${p.name}: ₹${p.price}`) || [];
    const mode = item.tiffinDetails?.deliveryMode
      ? [`Mode: ${item.tiffinDetails.deliveryMode}`]
      : [];
    return [...mode, ...plans];
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-5xl overflow-hidden rounded-2xl bg-white shadow-2xl flex flex-col">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Scale className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">
                Side-by-Side Comparison ({compareItems.length})
              </h2>
              <p className="text-xs text-slate-500">
                Compare rent, deposit, amenities, food, verified ratings, and college distance
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeCompareModal}
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Table Body */}
        <div className="overflow-auto p-6">
          {compareItems.length < 2 && (
            <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-medium text-amber-800">
              Tip: Select at least 2 listings (up to 3) from the search results to compare them
              side-by-side.
            </div>
          )}

          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="w-44 py-3 pr-4 align-top text-xs font-bold uppercase tracking-wide text-slate-400">
                  Comparison Criteria
                </th>
                {compareItems.map((item) => {
                  const thumb = item.photos?.[0]
                    ? resolveAssetUrl(item.photos[0])
                    : FALLBACK_IMAGE;
                  return (
                    <th key={item._id} className="w-64 px-3 pb-4 align-top">
                      <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                        <img
                          src={thumb}
                          alt={item.title}
                          onError={(e) => {
                            e.currentTarget.src = FALLBACK_IMAGE;
                          }}
                          className="h-28 w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => removeCompare(item._id)}
                          title="Remove from comparison"
                          className="absolute right-2 top-2 rounded-full bg-white/90 p-1 text-slate-600 shadow hover:bg-white hover:text-rose-600"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                        <span
                          className={`absolute left-2 top-2 rounded-full px-2 py-0.5 text-[10px] font-bold text-white ${
                            item.listingType === 'pg' ? 'bg-indigo-600' : 'bg-amber-500'
                          }`}
                        >
                          {item.listingType === 'pg'
                            ? `${item.pgDetails?.gender || 'PG'}`
                            : 'Tiffin'}
                        </span>
                      </div>
                      <Link
                        to={`/listings/${item._id}`}
                        onClick={closeCompareModal}
                        className="mt-2.5 block text-sm font-bold text-slate-900 hover:text-indigo-600"
                      >
                        {item.title}
                      </Link>
                      <p className="mt-0.5 flex items-center gap-1 text-xs font-normal text-slate-500">
                        <MapPin className="h-3 w-3 shrink-0" />
                        {item.area}, {item.city}
                      </p>
                    </th>
                  );
                })}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {/* Rent / Plan Price */}
              <tr>
                <td className="py-3.5 pr-4 font-semibold text-slate-700">
                  Rent / Monthly Price
                </td>
                {compareItems.map((item) => {
                  const isLowest = compareItems.length > 1 && item.price === lowestPrice;
                  return (
                    <td key={item._id} className="px-3 py-3.5 align-top">
                      <div className="flex items-center gap-2">
                        <span className="text-base font-extrabold text-slate-900">
                          ₹{item.price?.toLocaleString('en-IN')}/mo
                        </span>
                        {isLowest && (
                          <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                            Best Price
                          </span>
                        )}
                      </div>
                      {item.listingType === 'pg' && item.pgDetails?.roomTypes?.length > 0 && (
                        <p className="mt-1 text-xs text-slate-500">
                          {item.pgDetails.roomTypes
                            .map((r) => `${r.type}: ₹${r.rent.toLocaleString('en-IN')}`)
                            .join(' • ')}
                        </p>
                      )}
                    </td>
                  );
                })}
              </tr>

              {/* Deposit */}
              <tr>
                <td className="py-3.5 pr-4 font-semibold text-slate-700">Security Deposit</td>
                {compareItems.map((item) => (
                  <td key={item._id} className="px-3 py-3.5 align-top font-medium text-slate-800">
                    {item.securityDeposit > 0
                      ? `₹${item.securityDeposit.toLocaleString('en-IN')}`
                      : 'Zero Deposit'}
                  </td>
                ))}
              </tr>

              {/* Amenities / Plans */}
              <tr>
                <td className="py-3.5 pr-4 font-semibold text-slate-700">
                  Amenities & Plans
                </td>
                {compareItems.map((item) => {
                  const list = getAmenitiesOrService(item);
                  return (
                    <td key={item._id} className="px-3 py-3.5 align-top">
                      <div className="flex flex-wrap gap-1.5">
                        {list.length > 0 ? (
                          list.map((tag) => (
                            <span
                              key={tag}
                              className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700"
                            >
                              {tag}
                            </span>
                          ))
                        ) : (
                          <span className="text-xs text-slate-400">Standard</span>
                        )}
                      </div>
                    </td>
                  );
                })}
              </tr>

              {/* Food */}
              <tr>
                <td className="py-3.5 pr-4 font-semibold text-slate-700">Food</td>
                {compareItems.map((item) => {
                  const food = getFoodSummary(item);
                  return (
                    <td key={item._id} className="px-3 py-3.5 align-top">
                      <div
                        className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                          food.included ? 'text-emerald-700' : 'text-slate-600'
                        }`}
                      >
                        {food.included ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                        ) : (
                          <XCircle className="h-4 w-4 shrink-0 text-slate-400" />
                        )}
                        <span>{food.text}</span>
                      </div>
                    </td>
                  );
                })}
              </tr>

              {/* Verified Rating */}
              <tr>
                <td className="py-3.5 pr-4 font-semibold text-slate-700">Verified Rating</td>
                {compareItems.map((item) => {
                  const isTop =
                    compareItems.length > 1 &&
                    highestRating > 0 &&
                    item.averageRating === highestRating;
                  return (
                    <td key={item._id} className="px-3 py-3.5 align-top">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2 py-0.5 text-xs font-bold text-amber-700">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          {item.averageRating ? item.averageRating.toFixed(1) : 'New'} / 5
                        </span>
                        {isTop && (
                          <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-bold text-indigo-700">
                            Top Rated
                          </span>
                        )}
                      </div>
                      <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        {item.verifiedReviewsCount || 0} Verified of {item.totalReviews || 0}{' '}
                        reviews
                      </p>
                      {item.ratingBreakdown && (
                        <p className="mt-1 text-[11px] text-slate-500">
                          Cleanliness: {item.ratingBreakdown.cleanliness?.toFixed(1) || 0} • Food:{' '}
                          {item.ratingBreakdown.foodQuality?.toFixed(1) || 0} • Safety:{' '}
                          {item.ratingBreakdown.safety?.toFixed(1) || 0}
                        </p>
                      )}
                    </td>
                  );
                })}
              </tr>

              {/* Distance from College */}
              <tr>
                <td className="py-3.5 pr-4 font-semibold text-slate-700">
                  Distance from College / Landmarks
                </td>
                {compareItems.map((item) => (
                  <td key={item._id} className="px-3 py-3.5 align-top">
                    {item.nearbyLandmarks?.length > 0 ? (
                      <ul className="space-y-1 text-xs text-slate-700">
                        {item.nearbyLandmarks.map((lm, i) => (
                          <li key={i} className="flex items-start gap-1.5">
                            <GraduationCap className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-600" />
                            <span>{lm}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <span className="text-xs text-slate-400">Not specified</span>
                    )}
                  </td>
                ))}
              </tr>

              {/* Action */}
              <tr>
                <td className="py-4 pr-4" />
                {compareItems.map((item) => (
                  <td key={item._id} className="px-3 py-4">
                    <Link
                      to={`/listings/${item._id}`}
                      onClick={closeCompareModal}
                      className="inline-flex w-full items-center justify-center rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-indigo-700"
                    >
                      View Full Details →
                    </Link>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
