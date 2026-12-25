import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Building2,
  Inbox,
  ShieldCheck,
  Edit3,
  Trash2,
  CheckCircle,
  XCircle,
  ExternalLink,
} from 'lucide-react';
import api, { resolveAssetUrl } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import ListingFormModal from '../components/ListingFormModal';

export default function OwnerDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('listings');
  const [listings, setListings] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [pendingReviews, setPendingReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingListing, setEditingListing] = useState(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const [listRes, inqRes, revRes] = await Promise.all([
        api.get('/listings/owner/mine'),
        api.get('/inquiries/owner'),
        api.get('/reviews/pending-verifications'),
      ]);
      setListings(listRes.data || []);
      setInquiries(inqRes.data || []);
      setPendingReviews(revRes.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleDeleteListing = async (id) => {
    if (!window.confirm('Delete this listing and its reviews/inquiries?')) return;
    try {
      await api.delete(`/listings/${id}`);
      toast.success('Listing deleted');
      await loadDashboard();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const handleStatusChange = async (inquiryId, status) => {
    try {
      await api.patch(`/inquiries/${inquiryId}/status`, { status });
      toast.success(`Inquiry marked as ${status} — student notified`);
      await loadDashboard();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status');
    }
  };

  const handleVerifyStay = async (inquiryId) => {
    try {
      await api.patch(`/inquiries/${inquiryId}/verify-stay`);
      toast.success('Tenant / Subscriber stay verified — student notified');
      await loadDashboard();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Verification failed');
    }
  };

  const handleVerifyReview = async (reviewId, decision) => {
    try {
      await api.patch(`/reviews/${reviewId}/verify`, { decision });
      toast.success(
        decision === 'verified'
          ? 'Review verified and badge awarded!'
          : 'Verification proof rejected'
      );
      await loadDashboard();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to process review verification');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Owner / Provider Dashboard</h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage your PG / Tiffin listings, respond to inquiries, and verify genuine tenants
            & subscribers ({user?.name}).
          </p>
        </div>

        <button
          onClick={() => {
            setEditingListing(null);
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          Add New Listing
        </button>
      </div>

      {/* Stats */}
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            Active Listings
          </p>
          <p className="mt-1 text-3xl font-extrabold text-slate-900">{listings.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            Total Inquiries / Visits
          </p>
          <p className="mt-1 text-3xl font-extrabold text-indigo-600">{inquiries.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            Pending Review Proofs
          </p>
          <p className="mt-1 text-3xl font-extrabold text-emerald-600">
            {pendingReviews.length}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        {[
          { id: 'listings', label: `My Listings (${listings.length})`, icon: Building2 },
          { id: 'inquiries', label: `Inquiries & Stay Verify (${inquiries.length})`, icon: Inbox },
          {
            id: 'verifications',
            label: `Pending Review Proofs (${pendingReviews.length})`,
            icon: ShieldCheck,
          },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
              activeTab === id
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="mt-6">
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-24 animate-pulse rounded-2xl bg-slate-200" />
            ))}
          </div>
        ) : activeTab === 'listings' ? (
          listings.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-14 text-center">
              <p className="font-semibold text-slate-700">No listings created yet</p>
              <button
                onClick={() => {
                  setEditingListing(null);
                  setModalOpen(true);
                }}
                className="mt-3 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white"
              >
                Create Your First Listing
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {listings.map((item) => (
                <div
                  key={item._id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold text-white ${
                          item.listingType === 'pg' ? 'bg-indigo-600' : 'bg-amber-500'
                        }`}
                      >
                        {item.listingType === 'pg' ? 'PG / Hostel' : 'Tiffin'}
                      </span>
                      <Link
                        to={`/listings/${item._id}`}
                        className="text-base font-bold text-slate-900 hover:text-indigo-600"
                      >
                        {item.title}
                      </Link>
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                          item.isAvailable
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-rose-50 text-rose-700'
                        }`}
                      >
                        {item.isAvailable ? 'Available' : 'Full/Paused'}
                      </span>
                      {item.moderationStatus && (
                        <span
                          className={`rounded-full px-2 py-0.5 text-xs font-semibold capitalize ${
                            item.moderationStatus === 'approved'
                              ? 'bg-sky-50 text-sky-700'
                              : item.moderationStatus === 'flagged'
                              ? 'bg-rose-100 text-rose-700'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {item.moderationStatus === 'pending'
                            ? 'Admin Review Pending'
                            : item.moderationStatus}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm text-slate-500">
                      {item.area}, {item.city} • ₹{item.price?.toLocaleString('en-IN')}/mo •{' '}
                      {item.verifiedReviewsCount || 0} verified reviews
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setEditingListing(item);
                        setModalOpen(true);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Edit3 className="h-3.5 w-3.5" /> Edit
                    </button>
                    <button
                      onClick={() => handleDeleteListing(item._id)}
                      className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : activeTab === 'inquiries' ? (
          inquiries.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-14 text-center text-sm text-slate-500">
              No inquiries received yet.
            </div>
          ) : (
            <div className="space-y-4">
              {inquiries.map((inq) => (
                <div
                  key={inq._id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:flex-row lg:items-center"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-slate-900">{inq.user?.name}</span>
                      <span className="text-xs text-slate-500">({inq.contactPhone})</span>
                      <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold capitalize text-indigo-700">
                        {inq.inquiryType}
                      </span>
                      {inq.stayVerified && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                          <ShieldCheck className="h-3.5 w-3.5" />
                          Verified ({inq.bookingReference})
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-medium text-slate-500">
                      For: <strong>{inq.listing?.title}</strong>
                      {inq.preferredRoomOrPlan && ` • ${inq.preferredRoomOrPlan}`}
                    </p>
                    <p className="text-sm text-slate-700">{inq.message}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {inq.status === 'pending' && (
                      <>
                        <button
                          onClick={() => handleStatusChange(inq._id, 'accepted')}
                          className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-700"
                        >
                          <CheckCircle className="h-3.5 w-3.5" /> Accept
                        </button>
                        <button
                          onClick={() => handleStatusChange(inq._id, 'rejected')}
                          className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
                        >
                          <XCircle className="h-3.5 w-3.5" /> Reject
                        </button>
                      </>
                    )}

                    <select
                      value={inq.status}
                      onChange={(e) => handleStatusChange(inq._id, e.target.value)}
                      className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700"
                    >
                      <option value="pending">Pending</option>
                      <option value="accepted">Accepted</option>
                      <option value="rejected">Rejected</option>
                      <option value="contacted">Contacted</option>
                      <option value="scheduled">Scheduled</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>

                    {!inq.stayVerified && (
                      <button
                        onClick={() => handleVerifyStay(inq._id)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                      >
                        <ShieldCheck className="h-3.5 w-3.5" />
                        Verify Tenant / Subscriber
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )
        ) : pendingReviews.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-14 text-center text-sm text-slate-500">
            No pending review verifications at the moment.
          </div>
        ) : (
          <div className="space-y-4">
            {pendingReviews.map((rev) => (
              <div
                key={rev._id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:flex-row lg:items-center"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-slate-900">{rev.user?.name}</span>
                    <span className="text-xs text-slate-500">({rev.user?.email})</span>
                    <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                      Pending Proof
                    </span>
                  </div>
                  <p className="text-xs font-medium text-indigo-700">
                    Listing: {rev.listing?.title}
                  </p>
                  <p className="text-sm font-semibold text-slate-800">{rev.title}</p>
                  <p className="text-sm text-slate-600">{rev.comment}</p>
                  <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-600">
                    {rev.verificationProof?.bookingId && (
                      <span>
                        <strong>Booking ID / Ref:</strong> {rev.verificationProof.bookingId}
                      </span>
                    )}
                    {rev.verificationProof?.receiptUrl && (
                      <a
                        href={resolveAssetUrl(rev.verificationProof.receiptUrl)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:underline"
                      >
                        View Receipt <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    onClick={() => handleVerifyReview(rev._id, 'verified')}
                    className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                  >
                    <CheckCircle className="h-4 w-4" />
                    Approve & Verify
                  </button>
                  <button
                    onClick={() => handleVerifyReview(rev._id, 'rejected')}
                    className="inline-flex items-center gap-1 rounded-xl bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
                  >
                    <XCircle className="h-4 w-4" />
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <ListingFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        initialData={editingListing}
        onSaved={loadDashboard}
      />
    </div>
  );
}
