import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  CheckCircle,
  XCircle,
  Trash2,
  ExternalLink,
  Flag,
  Users,
  Building2,
  FileCheck,
} from 'lucide-react';
import api, { resolveAssetUrl } from '../api/axios';
import { useToast } from '../context/ToastContext';

export default function AdminDashboard() {
  const { toast } = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('verifications');

  const loadOverview = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/overview');
      setData(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const handleVerifyReview = async (reviewId, decision) => {
    try {
      let rejectionReason = '';
      if (decision === 'rejected') {
        rejectionReason =
          window.prompt('Optional rejection reason for the student:', 'Receipt unclear or invalid') ||
          '';
      }
      await api.patch(`/reviews/${reviewId}/verify`, { decision, rejectionReason });
      toast.success(
        decision === 'verified'
          ? 'Review verified and student notified!'
          : 'Review proof rejected and student notified'
      );
      await loadOverview();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    }
  };

  const handleVerifyInquiryStay = async (inquiryId) => {
    try {
      await api.patch(`/inquiries/${inquiryId}/verify-stay`);
      toast.success('Resident / Subscriber stay verified!');
      await loadOverview();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Stay verification failed');
    }
  };

  const handleModerateListing = async (listingId, moderationStatus) => {
    try {
      let moderationNote = '';
      if (moderationStatus === 'flagged') {
        moderationNote =
          window.prompt('Reason for flagging this listing:', 'Needs verification / inaccurate info') ||
          '';
      }
      await api.patch(`/admin/listings/${listingId}/moderate`, {
        moderationStatus,
        moderationNote,
      });
      toast.success(`Listing ${moderationStatus} — owner notified`);
      await loadOverview();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Moderation failed');
    }
  };

  const handleDeleteListing = async (listingId) => {
    if (!window.confirm('Delete this listing permanently?')) return;
    try {
      await api.delete(`/listings/${listingId}`);
      toast.success('Listing deleted permanently');
      await loadOverview();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="h-8 w-64 animate-pulse rounded-lg bg-slate-200" />
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-24 animate-pulse rounded-2xl bg-slate-200" />
          ))}
        </div>
        <div className="mt-6 h-72 animate-pulse rounded-2xl bg-slate-200" />
      </div>
    );
  }

  const stats = data?.stats || {};

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-extrabold text-slate-900">Admin Verification & Moderation</h1>
      <p className="mt-1 text-sm text-slate-500">
        Inspect uploaded rent receipts, verify genuine residents/subscribers, moderate listings, and
        monitor platform analytics.
      </p>

      {/* Analytics Cards */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Total Users
            </p>
            <Users className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="mt-1 text-2xl font-extrabold text-slate-900">{stats.totalUsers || 0}</p>
          <p className="mt-1 text-xs text-slate-500">
            {stats.studentCount || 0} students • {stats.ownerCount || 0} providers
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Active Listings
            </p>
            <Building2 className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-1 text-2xl font-extrabold text-slate-900">
            {stats.activeListings || 0} / {stats.totalListings || 0}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {stats.pgCount || 0} PGs • {stats.tiffinCount || 0} Tiffins •{' '}
            {stats.pendingModerationCount || 0} pending review
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Verified Reviews
            </p>
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-1 text-2xl font-extrabold text-emerald-700">
            {stats.verifiedReviews || 0} / {stats.totalReviews || 0}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {stats.pendingVerifications || 0} receipts awaiting review
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Moderation Alerts
            </p>
            <Flag className="h-4 w-4 text-rose-500" />
          </div>
          <p className="mt-1 text-2xl font-extrabold text-slate-900">
            {(stats.pendingModerationCount || 0) + (stats.flaggedListingsCount || 0)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {stats.flaggedListingsCount || 0} flagged • {stats.totalInquiries || 0} total inquiries
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        {[
          {
            id: 'verifications',
            label: `Receipt & Resident Proofs (${data?.pendingReviews?.length || 0})`,
            icon: FileCheck,
          },
          {
            id: 'listings',
            label: `Listing Moderation (${data?.listings?.length || 0})`,
            icon: Building2,
          },
          {
            id: 'stays',
            label: `Unverified Visit/Trial Stays (${data?.pendingInquiries?.length || 0})`,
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
        {activeTab === 'verifications' ? (
          !data?.pendingReviews?.length ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-white py-12 text-center text-sm text-slate-500">
              All uploaded resident/subscriber verification proofs are up to date.
            </div>
          ) : (
            <div className="space-y-4">
              {data.pendingReviews.map((rev) => (
                <div
                  key={rev._id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:flex-row lg:items-center"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-slate-900">{rev.user?.name}</span>
                      <span className="text-xs text-slate-500">({rev.user?.email})</span>
                      <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                        {rev.listingType === 'tiffin' ? 'Subscriber Proof' : 'Resident Proof'}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-indigo-600">
                      {rev.listing?.title} ({rev.listing?.area}, {rev.listing?.city})
                    </p>
                    <p className="text-sm font-semibold text-slate-800">{rev.title}</p>
                    <p className="text-sm text-slate-600">{rev.comment}</p>
                    <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-600">
                      {rev.verificationProof?.bookingId && (
                        <span className="rounded bg-slate-100 px-2 py-0.5 font-mono">
                          Booking ID: {rev.verificationProof.bookingId}
                        </span>
                      )}
                      {rev.verificationProof?.receiptUrl && (
                        <a
                          href={resolveAssetUrl(rev.verificationProof.receiptUrl)}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1 font-semibold text-indigo-700 hover:bg-indigo-100"
                        >
                          View Uploaded Receipt <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <button
                      onClick={() => handleVerifyReview(rev._id, 'verified')}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                    >
                      <CheckCircle className="h-4 w-4" /> Approve & Verify
                    </button>
                    <button
                      onClick={() => handleVerifyReview(rev._id, 'rejected')}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
                    >
                      <XCircle className="h-4 w-4" /> Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : activeTab === 'listings' ? (
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Listing</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">City / Area</th>
                  <th className="px-4 py-3">Owner</th>
                  <th className="px-4 py-3">Moderation</th>
                  <th className="px-4 py-3">Verified Reviews</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data?.listings?.map((l) => (
                  <tr key={l._id}>
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      <Link to={`/listings/${l._id}`} className="hover:text-indigo-600">
                        {l.title}
                      </Link>
                      {l.moderationNote && l.moderationStatus === 'flagged' && (
                        <p className="text-[11px] font-normal text-rose-600">
                          Flag: {l.moderationNote}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs font-bold uppercase text-slate-600">
                      {l.listingType}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {l.area}, {l.city}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{l.owner?.name}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold capitalize ${
                          l.moderationStatus === 'approved'
                            ? 'bg-emerald-50 text-emerald-700'
                            : l.moderationStatus === 'flagged'
                            ? 'bg-rose-100 text-rose-700'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {l.moderationStatus || 'approved'}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-semibold text-emerald-700">
                      {l.verifiedReviewsCount} / {l.totalReviews}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1.5">
                        {l.moderationStatus !== 'approved' && (
                          <button
                            onClick={() => handleModerateListing(l._id, 'approved')}
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                          >
                            <CheckCircle className="h-3.5 w-3.5" /> Approve
                          </button>
                        )}
                        {l.moderationStatus !== 'flagged' && (
                          <button
                            onClick={() => handleModerateListing(l._id, 'flagged')}
                            className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 hover:bg-amber-100"
                          >
                            <Flag className="h-3.5 w-3.5" /> Flag
                          </button>
                        )}
                        <button
                          onClick={() => handleDeleteListing(l._id)}
                          className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Remove
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : !data?.pendingInquiries?.length ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white py-12 text-center text-sm text-slate-500">
            No unverified stay/subscription inquiries remaining.
          </div>
        ) : (
          <div className="space-y-3">
            {data.pendingInquiries.map((inq) => (
              <div
                key={inq._id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-slate-900">{inq.user?.name}</span>
                    <span className="text-xs text-slate-500">({inq.contactPhone})</span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold capitalize text-slate-700">
                      {inq.inquiryType} • {inq.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-semibold text-indigo-600">
                    {inq.listing?.title} ({inq.listing?.area}, {inq.listing?.city})
                  </p>
                  <p className="mt-1 text-sm text-slate-600">{inq.message}</p>
                </div>
                <button
                  onClick={() => handleVerifyInquiryStay(inq._id)}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                >
                  <ShieldCheck className="h-4 w-4" /> Verify Resident / Subscriber
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
