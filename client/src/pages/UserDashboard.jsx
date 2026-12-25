import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Heart,
  CalendarCheck,
  Star,
  ShieldCheck,
  Upload,
  FileCheck,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import ListingCard from '../components/ListingCard';
import VerifiedBadge from '../components/VerifiedBadge';

export default function UserDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('bookmarks');
  const [bookmarks, setBookmarks] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  // Proof Modal State
  const [proofReviewId, setProofReviewId] = useState(null);
  const [bookingId, setBookingId] = useState('');
  const [receiptUrl, setReceiptUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [submittingProof, setSubmittingProof] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [bmRes, inqRes, revRes] = await Promise.all([
        api.get('/auth/bookmarks'),
        api.get('/inquiries/my'),
        api.get('/reviews/my'),
      ]);
      setBookmarks(bmRes.data || []);
      setInquiries(inqRes.data || []);
      setReviews(revRes.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleUploadReceipt = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('files', file);
      const { data } = await api.post('/uploads', formData);
      if (data.urls?.[0]) {
        setReceiptUrl(data.urls[0]);
        toast.success('Receipt file uploaded!');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Receipt upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmitProof = async (e) => {
    e.preventDefault();
    if (!bookingId.trim() && !receiptUrl.trim()) {
      toast.error('Please upload a receipt or enter a Booking ID');
      return;
    }
    setSubmittingProof(true);
    try {
      await api.patch(`/reviews/${proofReviewId}/proof`, { bookingId, receiptUrl });
      toast.success('Verification proof submitted! Pending owner/admin review.');
      setProofReviewId(null);
      setBookingId('');
      setReceiptUrl('');
      await loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit verification proof');
    } finally {
      setSubmittingProof(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Welcome back, {user?.name}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Track your saved PGs & Tiffins, visit/trial requests, and verified review status.
          </p>
        </div>
        <Link
          to="/"
          className="inline-flex items-center justify-center rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Explore Listings
        </Link>
      </div>

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        {[
          { id: 'bookmarks', label: `Saved Listings (${bookmarks.length})`, icon: Heart },
          { id: 'inquiries', label: `My Inquiries & Visits (${inquiries.length})`, icon: CalendarCheck },
          { id: 'reviews', label: `My Reviews (${reviews.length})`, icon: Star },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
              activeTab === id
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-24 animate-pulse rounded-2xl bg-slate-200" />
            ))}
          </div>
        ) : activeTab === 'bookmarks' ? (
          bookmarks.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-14 text-center">
              <p className="font-semibold text-slate-700">No saved listings yet</p>
              <Link to="/" className="mt-2 inline-block text-sm text-indigo-600 hover:underline">
                Browse PGs & Tiffins →
              </Link>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {bookmarks.map((item) => (
                <ListingCard key={item._id} listing={item} />
              ))}
            </div>
          )
        ) : activeTab === 'inquiries' ? (
          inquiries.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-14 text-center text-sm text-slate-500">
              You have not sent any visit or trial requests yet.
            </div>
          ) : (
            <div className="space-y-4">
              {inquiries.map((inq) => (
                <div
                  key={inq._id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        to={`/listings/${inq.listing?._id}`}
                        className="text-base font-bold text-slate-900 hover:text-indigo-600"
                      >
                        {inq.listing?.title || 'Listing'}
                      </Link>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold capitalize text-slate-700">
                        {inq.inquiryType}
                      </span>
                      {inq.stayVerified && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                          <ShieldCheck className="h-3.5 w-3.5" />
                          Verified Stay/Sub ({inq.bookingReference})
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm text-slate-600">{inq.message}</p>
                    <p className="mt-1 text-xs text-slate-400">
                      {inq.preferredRoomOrPlan && `${inq.preferredRoomOrPlan} • `}
                      {inq.preferredDate &&
                        `Preferred Date: ${new Date(inq.preferredDate).toLocaleDateString('en-IN')}`}
                    </p>
                    {inq.ownerNote && (
                      <p className="mt-2 rounded-lg bg-indigo-50 px-3 py-1.5 text-xs text-indigo-800">
                        <strong>Provider note:</strong> {inq.ownerNote}
                      </p>
                    )}
                  </div>

                  <div className="shrink-0">
                    <span
                      className={`inline-block rounded-full px-3 py-1 text-xs font-bold capitalize ${
                        inq.status === 'completed' || inq.status === 'accepted'
                          ? 'bg-emerald-100 text-emerald-800'
                          : inq.status === 'scheduled' || inq.status === 'contacted'
                          ? 'bg-indigo-100 text-indigo-800'
                          : inq.status === 'cancelled' || inq.status === 'rejected'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {inq.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : reviews.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-14 text-center text-sm text-slate-500">
            You haven&apos;t posted any reviews yet.
          </div>
        ) : (
          <div className="space-y-4">
            {reviews.map((rev) => (
              <div
                key={rev._id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        to={`/listings/${rev.listing?._id}`}
                        className="text-base font-bold text-slate-900 hover:text-indigo-600"
                      >
                        {rev.listing?.title}
                      </Link>
                      <VerifiedBadge
                        status={rev.verificationStatus}
                        listingType={rev.listingType}
                        showUnverified
                      />
                    </div>
                    <p className="mt-1 text-sm font-semibold text-slate-800">{rev.title}</p>
                    <p className="mt-1 text-sm text-slate-600">{rev.comment}</p>
                    {rev.verificationProof?.rejectionReason && rev.verificationStatus === 'rejected' && (
                      <p className="mt-2 text-xs font-medium text-rose-600">
                        Rejection Note: {rev.verificationProof.rejectionReason}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1 text-sm font-bold text-amber-700">
                      <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                      {rev.overallRating?.toFixed(1)}
                    </span>

                    {(rev.verificationStatus === 'unverified' ||
                      rev.verificationStatus === 'rejected') && (
                      <button
                        onClick={() => setProofReviewId(rev._id)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                      >
                        <FileCheck className="h-3.5 w-3.5" />
                        Upload Proof to Verify
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Verification Proof Modal */}
      {proofReviewId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleSubmitProof}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
          >
            <h3 className="text-lg font-bold text-slate-900">Submit Verification Proof</h3>
            <p className="mt-1 text-xs text-slate-500">
              Provide your booking ID or upload a rent/tiffin receipt for owner/admin confirmation.
            </p>

            <div className="mt-4 space-y-3">
              <label className="flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-emerald-300 bg-emerald-50/50 px-4 py-4 text-center transition hover:bg-emerald-50">
                <Upload className="h-5 w-5 text-emerald-600" />
                <span className="text-xs font-bold text-emerald-800">
                  {uploading
                    ? 'Uploading receipt...'
                    : receiptUrl
                    ? 'Receipt Uploaded! Click to replace'
                    : 'Upload Rent Receipt / Payment Screenshot (JPG, PNG, PDF)'}
                </span>
                <input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={handleUploadReceipt}
                  className="hidden"
                />
              </label>

              <input
                type="text"
                placeholder="Booking ID / Reference Number (optional)"
                value={bookingId}
                onChange={(e) => setBookingId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Or paste Receipt URL"
                value={receiptUrl}
                onChange={(e) => setReceiptUrl(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setProofReviewId(null)}
                className="rounded-xl px-4 py-2 text-sm text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submittingProof}
                className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                {submittingProof ? 'Submitting...' : 'Submit for Verification'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
