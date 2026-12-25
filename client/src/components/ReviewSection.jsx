import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Star,
  ThumbsUp,
  ShieldCheck,
  Upload,
  Plus,
  X,
  Image as ImageIcon,
  FileCheck,
} from 'lucide-react';
import api, { FALLBACK_IMAGE, resolveAssetUrl } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import VerifiedBadge from './VerifiedBadge';

const RATING_CATEGORIES = [
  { key: 'cleanliness', label: 'Cleanliness' },
  { key: 'foodQuality', label: 'Food Quality' },
  { key: 'safety', label: 'Safety' },
  { key: 'ownerBehavior', label: 'Owner Behavior' },
  { key: 'valueForMoney', label: 'Value for Money' },
];

export default function ReviewSection({ listing, isVerifiedStay, onReviewsUpdated }) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [sortBy, setSortBy] = useState('helpful');

  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadingReceipt, setUploadingReceipt] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [ratings, setRatings] = useState({
    cleanliness: 5,
    foodQuality: 5,
    safety: 5,
    ownerBehavior: 5,
    valueForMoney: 5,
  });
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [photoInput, setPhotoInput] = useState('');
  const [photos, setPhotos] = useState([]);
  const [bookingId, setBookingId] = useState('');
  const [receiptUrl, setReceiptUrl] = useState('');

  const fetchReviews = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/reviews/listing/${listing._id}`, {
        params: {
          verifiedOnly: verifiedOnly ? 'true' : undefined,
          sort: sortBy,
        },
      });
      setReviews(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [listing._id, verifiedOnly, sortBy]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const handlePhotoUpload = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploadingPhoto(true);
    try {
      const formData = new FormData();
      Array.from(files).forEach((f) => formData.append('files', f));
      const { data } = await api.post('/uploads', formData);
      setPhotos((prev) => [...prev, ...data.urls]);
      toast.success('Review photos uploaded!');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to upload photos';
      setError(msg);
      toast.error(msg);
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleReceiptUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingReceipt(true);
    try {
      const formData = new FormData();
      formData.append('files', file);
      const { data } = await api.post('/uploads', formData);
      if (data.urls?.[0]) {
        setReceiptUrl(data.urls[0]);
        toast.success('Receipt uploaded!');
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to upload receipt';
      setError(msg);
      toast.error(msg);
    } finally {
      setUploadingReceipt(false);
    }
  };

  const addPhotoUrl = () => {
    if (!photoInput.trim()) return;
    try {
      new URL(photoInput.trim());
    } catch {
      toast.error('Please enter a valid image URL (starting with https://)');
      return;
    }
    setPhotos((prev) => [...prev, photoInput.trim()]);
    setPhotoInput('');
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (title.trim().length < 5) {
      setError('Review headline must be at least 5 characters');
      return;
    }
    if (comment.trim().length < 15) {
      setError('Please write at least 15 characters in your review');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/reviews', {
        listingId: listing._id,
        ratings,
        title: title.trim(),
        comment: comment.trim(),
        photos,
        bookingId,
        receiptUrl,
      });
      const msg = isVerifiedStay
        ? 'Review published with Verified badge!'
        : bookingId || receiptUrl
        ? 'Review published! Verification proof submitted for owner/admin review.'
        : 'Review published! Attach a receipt or ask the owner to verify your stay for a Verified badge.';
      setSuccessMsg(msg);
      toast.success(msg);
      setShowForm(false);
      setTitle('');
      setComment('');
      setPhotos([]);
      setBookingId('');
      setReceiptUrl('');
      await fetchReviews();
      if (onReviewsUpdated) onReviewsUpdated();
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Could not submit review';
      setError(errMsg);
      toast.error(errMsg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleHelpfulToggle = async (reviewId) => {
    if (!user) {
      toast.info('Please sign in to mark reviews helpful');
      return;
    }
    try {
      const { data } = await api.post(`/reviews/${reviewId}/helpful`);
      setReviews((prev) =>
        prev.map((r) =>
          r._id === reviewId
            ? { ...r, helpfulCount: data.helpfulCount, helpfulVotes: data.helpfulVotes }
            : r
        )
      );
      toast.info(data.helpful ? 'Marked review as helpful' : 'Removed helpful vote');
    } catch {
      toast.error('Failed to update helpful vote');
    }
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-xl font-bold text-slate-900">Reviews & Verified Ratings</h2>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
              <ShieldCheck className="h-3.5 w-3.5" />
              {listing.verifiedReviewsCount || 0} Verified
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-500">
            Verified badges are awarded only when a stay or subscription is confirmed by the
            provider, admin, or rent/payment receipt.
          </p>
        </div>

        {user ? (
          <button
            onClick={() => setShowForm(!showForm)}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            {showForm ? 'Close Form' : 'Write a Review'}
          </button>
        ) : (
          <Link
            to="/login"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-sm font-semibold text-indigo-700 hover:bg-indigo-100"
          >
            Sign in to Review
          </Link>
        )}
      </div>

      {/* Rating Summary & 5-category Breakdown */}
      <div className="mt-6 grid gap-6 rounded-xl bg-slate-50 p-5 md:grid-cols-3">
        <div className="flex flex-col items-center justify-center border-b border-slate-200 pb-4 md:border-b-0 md:border-r md:pb-0">
          <div className="flex items-center gap-2">
            <span className="text-4xl font-extrabold text-slate-900">
              {listing.averageRating ? listing.averageRating.toFixed(1) : '0.0'}
            </span>
            <Star className="h-7 w-7 fill-amber-400 text-amber-400" />
          </div>
          <p className="mt-1 text-sm font-medium text-slate-600">
            Based on {listing.totalReviews || 0}{' '}
            {listing.totalReviews === 1 ? 'review' : 'reviews'}
          </p>
          <p className="mt-0.5 text-xs font-semibold text-emerald-700">
            {listing.verifiedReviewsCount || 0} Verified{' '}
            {listing.listingType === 'tiffin' ? 'Subscribers' : 'Residents'}
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 md:col-span-2">
          {RATING_CATEGORIES.map(({ key, label }) => {
            const val = listing.ratingBreakdown?.[key] || 0;
            const pct = Math.min(100, (val / 5) * 100);
            return (
              <div key={key} className="space-y-1">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                  <span>{label}</span>
                  <span>{val.toFixed(1)} / 5</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-indigo-600 transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {successMsg && (
        <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          {successMsg}
        </div>
      )}

      {/* Write Review Form */}
      {showForm && (
        <form
          onSubmit={handleSubmitReview}
          className="mt-6 rounded-2xl border border-indigo-200 bg-indigo-50/40 p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-bold text-slate-900">Share Your Experience</h3>
            {isVerifiedStay ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
                <ShieldCheck className="h-3.5 w-3.5" />
                Your stay is confirmed — review will be auto-verified!
              </span>
            ) : (
              <span className="text-xs text-slate-600">
                Attach a Booking ID or Receipt below to request a Verified badge
              </span>
            )}
          </div>

          {error && (
            <div className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {error}
            </div>
          )}

          {/* 5 Sub-rating Selectors */}
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {RATING_CATEGORIES.map(({ key, label }) => (
              <div key={key} className="rounded-xl bg-white p-3 shadow-sm">
                <p className="text-xs font-semibold text-slate-700">{label}</p>
                <div className="mt-1.5 flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRatings((prev) => ({ ...prev, [key]: star }))}
                      className="focus:outline-none"
                    >
                      <Star
                        className={`h-4 w-4 ${
                          star <= ratings[key]
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-slate-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 space-y-3">
            <input
              type="text"
              required
              placeholder="Review headline (e.g., Clean rooms and homely food)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
            />
            <textarea
              required
              rows={3}
              placeholder="Describe hygiene, food taste, safety, owner responsiveness, and value..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          {/* Photo URLs or File Upload */}
          <div className="mt-4 rounded-xl bg-white p-4">
            <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Review Photos (Optional)
            </label>
            <div className="mt-2 flex flex-wrap gap-2">
              <input
                type="url"
                placeholder="Paste image URL..."
                value={photoInput}
                onChange={(e) => setPhotoInput(e.target.value)}
                className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-sm focus:border-indigo-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={addPhotoUrl}
                className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"
              >
                Add URL
              </button>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100">
                <Upload className="h-3.5 w-3.5" />
                {uploadingPhoto ? 'Uploading...' : 'Upload Image'}
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>
            </div>
            {photos.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {photos.map((url, idx) => (
                  <div key={idx} className="relative h-16 w-16 overflow-hidden rounded-lg border">
                    <img
                      src={resolveAssetUrl(url)}
                      alt="Review preview"
                      onError={(e) => {
                        e.currentTarget.src = FALLBACK_IMAGE;
                      }}
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setPhotos((p) => p.filter((_, i) => i !== idx))}
                      className="absolute right-0.5 top-0.5 rounded-full bg-black/60 p-0.5 text-white"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Verification Proof */}
          {!isVerifiedStay && (
            <div className="mt-4 rounded-xl border border-emerald-200 bg-white p-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-emerald-700">
                <FileCheck className="h-4 w-4" />
                Verify Your Stay / Subscription (Upload Rent Receipt or Booking ID)
              </div>
              <div className="mt-2.5 grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  placeholder="Booking ID / Rent Receipt Ref (e.g., RCPT-102)"
                  value={bookingId}
                  onChange={(e) => setBookingId(e.target.value)}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
                />
                <div className="flex items-center gap-2">
                  <label className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-dashed border-emerald-400 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-100">
                    <Upload className="h-3.5 w-3.5" />
                    {uploadingReceipt
                      ? 'Uploading receipt...'
                      : receiptUrl
                      ? 'Receipt Uploaded ✓'
                      : 'Upload Receipt (Image / PDF)'}
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      onChange={handleReceiptUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
              <input
                type="text"
                placeholder="Or paste Receipt Image URL (optional)"
                value={receiptUrl}
                onChange={(e) => setReceiptUrl(e.target.value)}
                className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs focus:border-emerald-500 focus:outline-none"
              />
            </div>
          )}

          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-xl px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {submitting ? 'Submitting...' : 'Submit Review'}
            </button>
          </div>
        </form>
      )}

      {/* Filter & Sort Controls */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setVerifiedOnly(false)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              !verifiedOnly
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            All Reviews
          </button>
          <button
            onClick={() => setVerifiedOnly(true)}
            className={`inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              verifiedOnly
                ? 'bg-emerald-600 text-white'
                : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Verified Only
          </button>
        </div>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
        >
          <option value="helpful">Most Helpful</option>
          <option value="newest">Newest First</option>
          <option value="verified_first">Verified First</option>
        </select>
      </div>

      {/* Review List */}
      <div className="mt-5 space-y-4">
        {loading ? (
          <p className="py-6 text-center text-sm text-slate-500">Loading reviews...</p>
        ) : reviews.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 py-10 text-center text-sm text-slate-500">
            {verifiedOnly
              ? 'No verified reviews yet for this listing.'
              : 'No reviews yet. Be the first to share your experience!'}
          </div>
        ) : (
          reviews.map((rev) => {
            const hasUpvoted =
              user && rev.helpfulVotes?.some((id) => id === user._id || id?._id === user._id);

            return (
              <div
                key={rev._id}
                className="rounded-xl border border-slate-200 bg-white p-4 transition hover:border-slate-300"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-50 font-bold text-indigo-700">
                      {rev.user?.name?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-slate-900">
                          {rev.user?.name || 'Resident'}
                        </span>
                        <VerifiedBadge
                          status={rev.verificationStatus}
                          listingType={listing.listingType}
                          showUnverified={rev.verificationStatus !== 'verified'}
                        />
                      </div>
                      <p className="text-xs text-slate-400">
                        {new Date(rev.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1 text-sm font-bold text-amber-700">
                    <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                    <span>{rev.overallRating?.toFixed(1)}</span>
                  </div>
                </div>

                <h4 className="mt-3 font-semibold text-slate-900">{rev.title}</h4>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">{rev.comment}</p>

                {/* Sub-rating pills */}
                <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-slate-500">
                  {RATING_CATEGORIES.map(({ key, label }) => (
                    <span key={key} className="rounded-md bg-slate-100 px-2 py-0.5">
                      {label}: <strong className="text-slate-700">{rev.ratings?.[key]}/5</strong>
                    </span>
                  ))}
                </div>

                {/* Review Photos */}
                {rev.photos?.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {rev.photos.map((photo, idx) => (
                      <a
                        key={idx}
                        href={resolveAssetUrl(photo)}
                        target="_blank"
                        rel="noreferrer"
                        className="group relative h-20 w-24 overflow-hidden rounded-lg border border-slate-200"
                      >
                        <img
                          src={resolveAssetUrl(photo)}
                          alt="Resident upload"
                          onError={(e) => {
                            e.currentTarget.src = FALLBACK_IMAGE;
                          }}
                          className="h-full w-full object-cover transition group-hover:scale-105"
                        />
                        <span className="absolute bottom-1 right-1 rounded bg-black/50 p-0.5 text-white opacity-0 transition group-hover:opacity-100">
                          <ImageIcon className="h-3 w-3" />
                        </span>
                      </a>
                    ))}
                  </div>
                )}

                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
                  <button
                    onClick={() => handleHelpfulToggle(rev._id)}
                    disabled={!user}
                    title={user ? 'Mark review as helpful' : 'Sign in to upvote'}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-semibold transition ${
                      hasUpvoted
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200 disabled:opacity-60'
                    }`}
                  >
                    <ThumbsUp className="h-3.5 w-3.5" />
                    Helpful ({rev.helpfulCount || 0})
                  </button>

                  {rev.verificationProof?.bookingId && rev.verificationStatus === 'verified' && (
                    <span className="text-[11px] text-emerald-700">
                      Ref: {rev.verificationProof.bookingId}
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
