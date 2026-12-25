import { useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Star, ShieldCheck, MapPin, ArrowRight } from 'lucide-react';
import { FALLBACK_IMAGE, resolveAssetUrl } from '../api/axios';

function FitBounds({ points }) {
  const map = useMap();

  useEffect(() => {
    if (!points || points.length === 0) return;
    if (points.length === 1) {
      map.setView(points[0], 14, { animate: true });
      return;
    }
    const bounds = L.latLngBounds(points);
    map.fitBounds(bounds, { padding: [48, 48], maxZoom: 14, animate: true });
  }, [map, points]);

  return null;
}

function createPriceIcon(listing) {
  const formatted = `₹${Number(listing.price || 0).toLocaleString('en-IN')}`;
  const isPG = listing.listingType === 'pg';
  const verifiedDot =
    listing.verifiedReviewsCount > 0
      ? '<span style="width:7px;height:7px;border-radius:9999px;background:#34d399;display:inline-block;"></span>'
      : '';

  return L.divIcon({
    className: 'custom-price-marker',
    html: `<div class="price-pin ${isPG ? 'price-pin--pg' : 'price-pin--tiffin'}">${verifiedDot}<span>${formatted}</span></div>`,
    iconSize: [86, 32],
    iconAnchor: [43, 16],
    popupAnchor: [0, -18],
  });
}

export default function MapView({ listings }) {
  const mappableListings = useMemo(
    () =>
      (listings || []).filter(
        (item) =>
          item.coordinates &&
          typeof item.coordinates.lat === 'number' &&
          typeof item.coordinates.lng === 'number'
      ),
    [listings]
  );

  const points = useMemo(
    () => mappableListings.map((item) => [item.coordinates.lat, item.coordinates.lng]),
    [mappableListings]
  );

  const defaultCenter = points[0] || [20.5937, 78.9629];

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50 px-4 py-2.5 text-xs text-slate-600">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <span className="h-2.5 w-2.5 rounded-full bg-indigo-600" />
            PG / Hostel Pin
          </span>
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-600" />
            Tiffin Service Pin
          </span>
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
            Has Verified Reviews
          </span>
        </div>
        <span>Click any price pin for preview</span>
      </div>

      <div className="h-[560px] w-full">
        <MapContainer
          center={defaultCenter}
          zoom={12}
          scrollWheelZoom
          className="h-full w-full z-0"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <FitBounds points={points} />

          {mappableListings.map((item) => {
            const coverImg = item.photos?.[0]
              ? resolveAssetUrl(item.photos[0])
              : FALLBACK_IMAGE;
            const isPG = item.listingType === 'pg';

            return (
              <Marker
                key={item._id}
                position={[item.coordinates.lat, item.coordinates.lng]}
                icon={createPriceIcon(item)}
              >
                <Popup className="staybite-leaflet-popup" closeButton>
                  <div className="bg-white font-sans">
                    <div className="relative h-32 w-full bg-slate-100">
                      <img
                        src={coverImg}
                        alt={item.title}
                        onError={(e) => {
                          e.currentTarget.src = FALLBACK_IMAGE;
                        }}
                        className="h-full w-full object-cover"
                      />
                      <span
                        className={`absolute left-2.5 top-2.5 rounded-full px-2 py-0.5 text-[10px] font-bold text-white shadow ${
                          isPG ? 'bg-indigo-600' : 'bg-amber-500'
                        }`}
                      >
                        {isPG ? `${item.pgDetails?.gender || 'PG'}` : 'Tiffin'}
                      </span>
                      {item.verifiedReviewsCount > 0 && (
                        <span className="absolute bottom-2 left-2.5 inline-flex items-center gap-1 rounded-full bg-emerald-600/95 px-2 py-0.5 text-[10px] font-semibold text-white">
                          <ShieldCheck className="h-3 w-3" />
                          {item.verifiedReviewsCount} Verified
                        </span>
                      )}
                    </div>

                    <div className="p-3">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-bold leading-snug text-slate-900">
                          {item.title}
                        </h3>
                        <span className="inline-flex shrink-0 items-center gap-0.5 rounded bg-amber-50 px-1.5 py-0.5 text-[11px] font-bold text-amber-700">
                          <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                          {item.averageRating ? item.averageRating.toFixed(1) : 'New'}
                        </span>
                      </div>

                      <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                        <MapPin className="h-3 w-3 shrink-0 text-slate-400" />
                        {item.area}, {item.city}
                      </p>

                      <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5">
                        <div>
                          <span className="text-[10px] text-slate-400">Starting</span>
                          <p className="text-sm font-extrabold text-slate-900">
                            ₹{item.price?.toLocaleString('en-IN')}
                            <span className="text-[11px] font-normal text-slate-500">/mo</span>
                          </p>
                        </div>

                        <Link
                          to={`/listings/${item._id}`}
                          className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-bold !text-white no-underline transition hover:bg-indigo-700"
                        >
                          View Details
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>
      </div>
    </div>
  );
}
