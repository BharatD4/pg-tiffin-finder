import { useState, useEffect, useCallback } from 'react';
import { Sparkles, CheckCircle2, AlertTriangle, Award, ShieldCheck } from 'lucide-react';
import api from '../api/axios';

export default function AiReviewSummaryCard({ listingId, refreshKey }) {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  const fetchSummary = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/ai/review-summary/${listingId}`);
      setData(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load AI review summary');
    } finally {
      setLoading(false);
    }
  }, [listingId]);

  useEffect(() => {
    fetchSummary();
  }, [fetchSummary, refreshKey]);

  if (loading) {
    return (
      <div className="rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50/70 to-violet-50/60 p-6 shadow-sm">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 animate-pulse text-indigo-600" />
          <span className="text-sm font-bold text-indigo-900">
            Generating AI Verified Review Summary...
          </span>
        </div>
        <div className="mt-4 space-y-2">
          <div className="h-4 w-3/4 animate-pulse rounded bg-indigo-200/60" />
          <div className="h-4 w-2/3 animate-pulse rounded bg-indigo-200/60" />
          <div className="h-4 w-1/2 animate-pulse rounded bg-indigo-200/60" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700">
        {error}
      </div>
    );
  }

  if (!data?.hasVerifiedReviews) {
    return (
      <div className="rounded-2xl border border-dashed border-indigo-200 bg-indigo-50/40 p-5">
        <div className="flex items-center gap-2 text-sm font-bold text-indigo-900">
          <Sparkles className="h-4 w-4 text-indigo-600" />
          AI Review Summary
        </div>
        <p className="mt-1.5 text-sm text-slate-600">
          {data?.message || 'No verified reviews yet to summarize.'}
        </p>
      </div>
    );
  }

  const { summary, cached, notice } = data;

  return (
    <section className="rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50/80 via-white to-violet-50/70 p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-600 text-white">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-slate-900">AI Review Summary</h2>
            <p className="text-xs text-slate-500">
              Synthesized from {summary.reviewCount} verified{' '}
              {summary.reviewCount === 1 ? 'review' : 'reviews'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-600/20">
            <ShieldCheck className="h-3 w-3" />
            Verified Only
          </span>
          <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
            {summary.source === 'gemini' ? 'Gemini AI' : 'Smart Summary'}
            {cached ? ' • Cached' : ''}
          </span>
        </div>
      </div>

      {notice && (
        <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
          {notice}
        </div>
      )}

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {/* Pros */}
        <div className="rounded-xl border border-emerald-100 bg-white/90 p-4">
          <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-emerald-700">
            <CheckCircle2 className="h-4 w-4" /> Pros
          </h3>
          <ul className="mt-2.5 space-y-2">
            {summary.pros?.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2 text-sm text-slate-700">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Cons */}
        <div className="rounded-xl border border-amber-100 bg-white/90 p-4">
          <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-amber-700">
            <AlertTriangle className="h-4 w-4" /> Cons / Watch-outs
          </h3>
          <ul className="mt-2.5 space-y-2">
            {summary.cons?.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2 text-sm text-slate-700">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Best For */}
      {summary.bestFor && (
        <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-indigo-600 px-4 py-3 text-white shadow-sm">
          <Award className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
          <p className="text-sm font-medium">
            <strong className="font-bold">Best For:</strong> {summary.bestFor}
          </p>
        </div>
      )}
    </section>
  );
}
