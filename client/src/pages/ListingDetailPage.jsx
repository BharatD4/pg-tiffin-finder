import { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  MapPin,
  Star,
  ShieldCheck,
  Heart,
  Phone,
  GraduationCap,
  CheckCircle2,
  Calendar,
  ArrowLeft,
  Building2,
  UtensilsCrossed,
  Info,
} from 'lucide-react';
import api, { FALLBACK_IMAGE, resolveAssetUrl } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import ReviewSection from '../components/ReviewSection';
import AiReviewSummaryCard from '../components/AiReviewSummaryCard';

export default function ListingDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, toggleBookmark, isBookmarked } = useAuth();
  const { toast } = useToast();

  const [listing, setListing] = useState(null);
  const [isVerifiedStay, setIsVerifiedStay] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activePhoto, setActivePhoto] = useState(0);
  const [summaryRefreshKey, setSummaryRefreshKey] = useState(0);

  // Inquiry / Visit / Trial Form
  const [inquiryType, setInquiryType] = useState('visit');
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredOption, setPreferredOption] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [inquiryFeedback, setInquiryFeedback] = useState('');
  const [inquiryError, setInquiryError] = useState('');

  const fetchListing = useCallback(async () => {
    try {
      const { data } = await api.get(`/listings/${id}`);
      setListing(data.listing);
      setIsVerifiedStay(Boolean(data.isVerifiedStay));
      setInquiryType(data.listing.listingType === 'tiffin' ? 'trial' : 'visit');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchListing();
  }, [fetchListing]);

  useEffect(() => {
    if (user?.phone && !contactPhone) {
      setContactPhone(user.phone);
    }
  }, [user, contactPhone]);

  const handleInquirySubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.info('Please sign in to send an inquiry');
      navigate('/login');
      return;
    }

    setInquiryFeedback('');
    setInquiryError('');

    if (contactPhone.replace(/\D/g, '').length < 10) {
      setInquiryError('Please enter a valid 10-digit phone number');
      return;
    }
    if (preferredDate) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (new Date(preferredDate) < today) {
        setInquiryError('Preferred date cannot be in the past');
        return;
      }
    }
    if (message.trim().length < 10) {
      setInquiryError('Please enter a message of at least 10 characters');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/inquiries', {
        listingId: listing._id,
        inquiryType,
        preferredDate: preferredDate || undefined,
        preferredRoomOrPlan: preferredOption,
        contactPhone: contactPhone.trim(),
        message: message.trim(),
      });
      const okMsg =
        listing.listingType === 'tiffin'
          ? 'Trial / inquiry request sent! The provider will contact you soon.'
          : 'Visit request sent! The owner will confirm your schedule shortly.';
      setInquiryFeedback(okMsg);
      toast.success(okMsg);
      setMessage('');
      setPreferredDate('');
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to send request';
      setInquiryError(errMsg);
      toast.error(errMsg);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="h-96 animate-pulse rounded-2xl bg-slate-200" />
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h2 className="text-2xl font-bold text-slate-900">Listing not found</h2>
        <Link to="/" className="mt-4 inline-block text-indigo-600 hover:underline">
          ← Back to search
        </Link>
      </div>
    );
  }

  const isPG = listing.listingType === 'pg';
  const photos = listing.photos?.length ? listing.photos : [FALLBACK_IMAGE];
  const saved = isBookmarked(listing._id);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <Link
        to={`/?type=${listing.listingType}`}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to {isPG ? 'PG / Hostels' : 'Tiffin Services'}
      </Link>

      {/* Header */}
      <div className="mt-4 flex flex-col justify-between gap-4 md:flex-row md:items-start">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold text-white ${
                isPG ? 'bg-indigo-600' : 'bg-amber-500'
              }`}
            >
              {isPG ? (
                <>
                  <Building2 className="h-3.5 w-3.5" /> {listing.pgDetails?.gender} PG
                </>
              ) : (
                <>
                  <UtensilsCrossed className="h-3.5 w-3.5" /> Tiffin Service
                </>
              )}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
              <ShieldCheck className="h-3.5 w-3.5" />
              {listing.verifiedReviewsCount || 0} Verified Reviews
            </span>
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                listing.isAvailable
                  ? 'bg-sky-50 text-sky-700'
                  : 'bg-rose-50 text-rose-700'
              }`}
            >
              {listing.isAvailable ? 'Available Now' : 'Currently Full / Paused'}
            </span>
          </div>

          <h1 className="mt-3 text-2xl font-extrabold text-slate-900 sm:text-3xl">
            {listing.title}
          </h1>
          <p className="mt-1.5 flex items-center gap-1.5 text-sm text-slate-600">
            <MapPin className="h-4 w-4 text-indigo-500" />
            {listing.address}, {listing.area}, {listing.city}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 rounded-xl bg-amber-50 px-3.5 py-2 text-amber-700">
            <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
            <span className="text-lg font-extrabold">
              {listing.averageRating ? listing.averageRating.toFixed(1) : 'New'}
            </span>
            <span className="text-xs font-medium text-amber-600">
              ({listing.totalReviews || 0})
            </span>
          </div>

          <button
            onClick={async () => {
              if (!user) {
                toast.info('Please sign in to save listings');
                navigate('/login');
                return;
              }
              try {
                const added = await toggleBookmark(listing._id);
                toast.success(added ? 'Saved to bookmarks' : 'Removed from bookmarks');
              } catch {
                toast.error('Could not update bookmark');
              }
            }}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2 text-sm font-semibold transition ${
              saved
                ? 'border-rose-200 bg-rose-50 text-rose-600'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Heart className={`h-4 w-4 ${saved ? 'fill-rose-500 text-rose-500' : ''}`} />
            {saved ? 'Saved' : 'Save'}
          </button>
        </div>
      </div>

      {/* Photo Gallery */}
      <div className="mt-6 grid gap-3 md:grid-cols-12">
        <div className="overflow-hidden rounded-2xl bg-slate-100 md:col-span-9">
          <img
            src={resolveAssetUrl(photos[activePhoto] || photos[0])}
            alt={listing.title}
            onError={(e) => {
              e.currentTarget.src = FALLBACK_IMAGE;
            }}
            className="h-72 w-full object-cover sm:h-96"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto md:col-span-3 md:flex-col">
          {photos.map((photo, idx) => (
            <button
              key={idx}
              onClick={() => setActivePhoto(idx)}
              className={`h-20 w-28 shrink-0 overflow-hidden rounded-xl border-2 transition md:h-28 md:w-full ${
                activePhoto === idx ? 'border-indigo-600' : 'border-transparent opacity-75 hover:opacity-100'
              }`}
            >
              <img
                src={resolveAssetUrl(photo)}
                alt={`Gallery ${idx + 1}`}
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_IMAGE;
                }}
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      </div>

      {/* Main Content + Sticky Inquiry Form */}
      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          {/* Overview */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">About this {isPG ? 'PG / Hostel' : 'Tiffin Service'}</h2>
            <p className="mt-2 leading-relaxed text-slate-600">{listing.description}</p>

            {/* Landmarks */}
            {listing.nearbyLandmarks?.length > 0 && (
              <div className="mt-5 border-t border-slate-100 pt-4">
                <h3 className="flex items-center gap-1.5 text-sm font-bold text-slate-800">
                  <GraduationCap className="h-4 w-4 text-indigo-600" />
                  Nearby Colleges, Offices & Landmarks
                </h3>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {listing.nearbyLandmarks.map((lm, i) => (
                    <span
                      key={i}
                      className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700"
                    >
                      {lm}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Pricing & Room/Plan Details */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-slate-900">
                {isPG ? 'Room Options & Rent' : 'Subscription Plans & Pricing'}
              </h2>
              <span className="rounded-lg bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                Security Deposit: ₹{(listing.securityDeposit || 0).toLocaleString('en-IN')}
              </span>
            </div>

            {isPG ? (
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {listing.pgDetails?.roomTypes?.map((room) => (
                  <div
                    key={room.type}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                  >
                    <p className="text-sm font-bold text-slate-900">{room.type} Sharing</p>
                    <p className="mt-1 text-xl font-extrabold text-indigo-600">
                      ₹{room.rent?.toLocaleString('en-IN')}
                      <span className="text-xs font-normal text-slate-500">/mo</span>
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {room.availableBeds} {room.availableBeds === 1 ? 'bed' : 'beds'} available
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-4 space-y-4">
                <div className="grid gap-3 sm:grid-cols-3">
                  {listing.tiffinDetails?.plans?.map((plan) => (
                    <div
                      key={plan.name}
                      className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                    >
                      <p className="text-sm font-bold text-slate-900">{plan.name} Plan</p>
                      <p className="mt-1 text-xl font-extrabold text-amber-600">
                        ₹{plan.price?.toLocaleString('en-IN')}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {plan.mealsPerDay} {plan.mealsPerDay === 1 ? 'meal' : 'meals'}/day •{' '}
                        {listing.tiffinDetails?.deliveryMode}
                      </p>
                    </div>
                  ))}
                </div>
                {listing.tiffinDetails?.pricePerMeal > 0 && (
                  <p className="text-sm text-slate-600">
                    Single meal rate:{' '}
                    <strong className="text-slate-900">
                      ₹{listing.tiffinDetails.pricePerMeal} / meal
                    </strong>
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Amenities or Weekly Sample Menu */}
          {isPG ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-slate-900">Amenities Included</h2>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {listing.pgDetails?.amenities?.map((am) => (
                  <div
                    key={am}
                    className="flex items-center gap-2 rounded-xl bg-emerald-50/70 px-3.5 py-2.5 text-sm font-medium text-emerald-800"
                  >
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    {am}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            listing.tiffinDetails?.sampleMenu?.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="text-lg font-bold text-slate-900">Sample Weekly Menu</h2>
                <div className="mt-4 divide-y divide-slate-100 rounded-xl border border-slate-200">
                  {listing.tiffinDetails.sampleMenu.map((item, idx) => (
                    <div key={idx} className="grid gap-2 p-3.5 sm:grid-cols-12">
                      <div className="font-bold text-indigo-600 sm:col-span-2">{item.day}</div>
                      <div className="text-sm text-slate-700 sm:col-span-5">
                        <span className="font-semibold text-slate-900">Lunch: </span>
                        {item.lunch}
                      </div>
                      <div className="text-sm text-slate-700 sm:col-span-5">
                        <span className="font-semibold text-slate-900">Dinner: </span>
                        {item.dinner}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )
          )}

          {/* House Rules */}
          {listing.houseRules?.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
                <Info className="h-5 w-5 text-indigo-600" />
                {isPG ? 'House Rules' : 'Subscription Guidelines'}
              </h2>
              <ul className="mt-3 space-y-2">
                {listing.houseRules.map((rule, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm text-slate-600">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
                    {rule}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* AI Verified Review Summary */}
          <AiReviewSummaryCard
            listingId={listing._id}
            refreshKey={summaryRefreshKey}
          />

          {/* Verified Reviews Section */}
          <ReviewSection
            listing={listing}
            isVerifiedStay={isVerifiedStay}
            onReviewsUpdated={() => {
              fetchListing();
              setSummaryRefreshKey((k) => k + 1);
            }}
          />
        </div>

        {/* Sticky Sidebar: Contact & Book Visit / Trial Form */}
        <aside className="lg:col-span-4">
          <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="border-b border-slate-100 pb-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Starting Price
              </p>
              <p className="mt-1 text-3xl font-extrabold text-slate-900">
                ₹{listing.price?.toLocaleString('en-IN')}
                <span className="text-sm font-normal text-slate-500">/month</span>
              </p>
              <div className="mt-3 flex items-center justify-between rounded-xl bg-slate-50 p-3 text-sm">
                <div>
                  <p className="font-semibold text-slate-800">{listing.owner?.name}</p>
                  <p className="text-xs text-slate-500">Verified Provider</p>
                </div>
                {(listing.contactPhone || listing.owner?.phone) && (
                  <a
                    href={`tel:${listing.contactPhone || listing.owner?.phone}`}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    <Phone className="h-3.5 w-3.5" /> Call
                  </a>
                )}
              </div>
            </div>

            <form onSubmit={handleInquirySubmit} className="mt-5 space-y-3.5">
              <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
                <Calendar className="h-4 w-4 text-indigo-600" />
                {isPG ? 'Book a Visit / Send Inquiry' : 'Request Trial Tiffin / Subscribe'}
              </h3>

              {inquiryFeedback && (
                <div className="rounded-xl bg-emerald-50 p-3 text-xs font-medium text-emerald-800">
                  {inquiryFeedback}
                </div>
              )}
              {inquiryError && (
                <div className="rounded-xl bg-rose-50 p-3 text-xs font-medium text-rose-700">
                  {inquiryError}
                </div>
              )}

              <div>
                <label className="text-xs font-semibold text-slate-600">Request Type</label>
                <select
                  value={inquiryType}
                  onChange={(e) => setInquiryType(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                >
                  {isPG ? (
                    <>
                      <option value="visit">Schedule Property Visit</option>
                      <option value="general">General / Availability Inquiry</option>
                    </>
                  ) : (
                    <>
                      <option value="trial">Request Trial Tiffin</option>
                      <option value="general">Monthly / Weekly Subscription Inquiry</option>
                    </>
                  )}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600">
                  {isPG ? 'Preferred Room Type' : 'Preferred Plan'}
                </label>
                <select
                  value={preferredOption}
                  onChange={(e) => setPreferredOption(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                >
                  <option value="">Select option (optional)</option>
                  {isPG
                    ? listing.pgDetails?.roomTypes?.map((r) => (
                        <option key={r.type} value={`${r.type} Sharing (₹${r.rent})`}>
                          {r.type} Sharing — ₹{r.rent}/mo
                        </option>
                      ))
                    : listing.tiffinDetails?.plans?.map((p) => (
                        <option key={p.name} value={`${p.name} (₹${p.price})`}>
                          {p.name} — ₹{p.price}
                        </option>
                      ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600">Preferred Date</label>
                <input
                  type="date"
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600">Your Phone *</label>
                <input
                  type="text"
                  required
                  placeholder="+91 9876543210"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600">Message *</label>
                <textarea
                  required
                  rows={3}
                  placeholder={
                    isPG
                      ? 'Mention move-in date, college/office, and sharing preference...'
                      : 'Mention delivery area, veg/non-veg preference, and start date...'
                  }
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-indigo-600 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-50"
              >
                {submitting
                  ? 'Sending...'
                  : isPG
                  ? 'Book a Visit / Inquire'
                  : 'Request Trial Tiffin'}
              </button>
            </form>
          </div>
        </aside>
      </div>
    </div>
  );
}
