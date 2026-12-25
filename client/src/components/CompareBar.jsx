import { Scale, X, ArrowRight } from 'lucide-react';
import { useCompare } from '../context/CompareContext';
import { FALLBACK_IMAGE, resolveAssetUrl } from '../api/axios';

export default function CompareBar() {
  const { compareItems, removeCompare, clearCompare, openCompareModal, maxItems } =
    useCompare();

  if (!compareItems || compareItems.length === 0) return null;

  return (
    <div className="fixed bottom-4 left-1/2 z-40 w-[95%] max-w-4xl -translate-x-1/2 rounded-2xl border border-slate-200 bg-white/95 p-3 shadow-2xl backdrop-blur">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5 rounded-xl bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700">
            <Scale className="h-4 w-4" />
            <span>
              Compare ({compareItems.length}/{maxItems})
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {compareItems.map((item) => {
              const thumb = item.photos?.[0]
                ? resolveAssetUrl(item.photos[0])
                : FALLBACK_IMAGE;
              return (
                <div
                  key={item._id}
                  className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 py-1 pl-1.5 pr-2"
                >
                  <img
                    src={thumb}
                    alt={item.title}
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_IMAGE;
                    }}
                    className="h-7 w-7 rounded-lg object-cover"
                  />
                  <div className="max-w-[130px] leading-tight">
                    <p className="truncate text-xs font-semibold text-slate-800">
                      {item.title}
                    </p>
                    <p className="text-[10px] font-medium text-slate-500">
                      ₹{item.price?.toLocaleString('en-IN')}/mo
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeCompare(item._id)}
                    aria-label={`Remove ${item.title}`}
                    className="rounded-full p-0.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex shrink-0 items-center justify-end gap-2">
          <button
            type="button"
            onClick={clearCompare}
            className="rounded-xl px-3 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-100 hover:text-slate-800"
          >
            Clear
          </button>
          <button
            type="button"
            onClick={openCompareModal}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-indigo-700"
          >
            Compare Now
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
