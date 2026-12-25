import { useState, useEffect } from 'react';
import { X, Upload, Plus, Trash2 } from 'lucide-react';
import api, { FALLBACK_IMAGE, resolveAssetUrl } from '../api/axios';
import { useToast } from '../context/ToastContext';

const AMENITY_OPTIONS = ['Wi-Fi', 'AC', 'Laundry', 'Food Included', 'Power Backup', 'CCTV', 'Parking'];
const MEAL_OPTIONS = ['Veg', 'Non-Veg', 'Jain'];

export default function ListingFormModal({ isOpen, onClose, initialData, onSaved }) {
  const { toast } = useToast();
  const isEditing = Boolean(initialData?._id);

  const [listingType, setListingType] = useState('pg');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');
  const [area, setArea] = useState('');
  const [city, setCity] = useState('');
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [price, setPrice] = useState('');
  const [securityDeposit, setSecurityDeposit] = useState('0');
  const [isAvailable, setIsAvailable] = useState(true);
  const [landmarksText, setLandmarksText] = useState('');
  const [rulesText, setRulesText] = useState('');
  const [photos, setPhotos] = useState([]);
  const [photoUrlInput, setPhotoUrlInput] = useState('');

  // PG fields
  const [gender, setGender] = useState('Boys');
  const [amenities, setAmenities] = useState(['Wi-Fi', 'Power Backup']);
  const [roomTypes, setRoomTypes] = useState([
    { type: 'Double', rent: 9500, availableBeds: 3 },
  ]);

  // Tiffin fields
  const [mealTypes, setMealTypes] = useState(['Veg']);
  const [deliveryMode, setDeliveryMode] = useState('Delivery');
  const [pricePerMeal, setPricePerMeal] = useState('90');
  const [plans, setPlans] = useState([
    { name: 'Monthly', price: 3200, mealsPerDay: 2 },
    { name: 'Weekly', price: 900, mealsPerDay: 2 },
    { name: 'Trial', price: 120, mealsPerDay: 1 },
  ]);
  const [sampleMenu, setSampleMenu] = useState([
    { day: 'Mon', lunch: 'Dal Tadka, Jeera Rice, 4 Phulkas, Sabzi', dinner: 'Paneer Curry, 4 Phulkas, Salad' },
  ]);

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialData) {
      setListingType(initialData.listingType || 'pg');
      setTitle(initialData.title || '');
      setDescription(initialData.description || '');
      setAddress(initialData.address || '');
      setArea(initialData.area || '');
      setCity(initialData.city || '');
      setLat(initialData.coordinates?.lat !== undefined ? String(initialData.coordinates.lat) : '');
      setLng(initialData.coordinates?.lng !== undefined ? String(initialData.coordinates.lng) : '');
      setContactPhone(initialData.contactPhone || '');
      setPrice(String(initialData.price || ''));
      setSecurityDeposit(String(initialData.securityDeposit || 0));
      setIsAvailable(initialData.isAvailable ?? true);
      setLandmarksText((initialData.nearbyLandmarks || []).join(', '));
      setRulesText((initialData.houseRules || []).join('\n'));
      setPhotos(initialData.photos || []);

      if (initialData.pgDetails) {
        setGender(initialData.pgDetails.gender || 'Boys');
        setAmenities(initialData.pgDetails.amenities || []);
        setRoomTypes(
          initialData.pgDetails.roomTypes?.length
            ? initialData.pgDetails.roomTypes
            : [{ type: 'Double', rent: initialData.price || 9000, availableBeds: 2 }]
        );
      }
      if (initialData.tiffinDetails) {
        setMealTypes(initialData.tiffinDetails.mealTypes || ['Veg']);
        setDeliveryMode(initialData.tiffinDetails.deliveryMode || 'Delivery');
        setPricePerMeal(String(initialData.tiffinDetails.pricePerMeal || 90));
        setPlans(
          initialData.tiffinDetails.plans?.length
            ? initialData.tiffinDetails.plans
            : [{ name: 'Monthly', price: initialData.price || 3000, mealsPerDay: 2 }]
        );
        setSampleMenu(initialData.tiffinDetails.sampleMenu || []);
      }
    } else {
      setListingType('pg');
      setTitle('');
      setDescription('');
      setAddress('');
      setArea('');
      setCity('');
      setLat('');
      setLng('');
      setContactPhone('');
      setPrice('');
      setSecurityDeposit('0');
      setIsAvailable(true);
      setLandmarksText('');
      setRulesText('');
      setPhotos([]);
    }
    setError('');
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleFileUpload = async (e) => {
    const files = e.target.files;
    if (!files?.length) return;
    setUploading(true);
    try {
      const formData = new FormData();
      Array.from(files).forEach((f) => formData.append('files', f));
      const { data } = await api.post('/uploads', formData);
      setPhotos((prev) => [...prev, ...data.urls]);
      toast.success('Photos uploaded successfully!');
    } catch (err) {
      const msg = err.response?.data?.message || 'Image upload failed';
      setError(msg);
      toast.error(msg);
    } finally {
      setUploading(false);
    }
  };

  const toggleItem = (list, setList, item) => {
    setList(list.includes(item) ? list.filter((i) => i !== item) : [...list, item]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (title.trim().length < 4) {
      setError('Listing title must be at least 4 characters');
      return;
    }
    if (description.trim().length < 15) {
      setError('Description must be at least 15 characters');
      return;
    }
    if (Number(price) <= 0 || Number.isNaN(Number(price))) {
      setError('Starting monthly price must be greater than 0');
      return;
    }
    if (lat !== '' && (Number(lat) < -90 || Number(lat) > 90)) {
      setError('Latitude must be between -90 and 90');
      return;
    }
    if (lng !== '' && (Number(lng) < -180 || Number(lng) > 180)) {
      setError('Longitude must be between -180 and 180');
      return;
    }
    if (listingType === 'pg' && roomTypes.length === 0) {
      setError('Add at least one room type for a PG / Hostel listing');
      return;
    }
    if (listingType === 'tiffin' && plans.length === 0) {
      setError('Add at least one subscription plan for a Tiffin listing');
      return;
    }

    setSaving(true);

    const payload = {
      listingType,
      title,
      description,
      address,
      area,
      city,
      coordinates:
        lat !== '' && lng !== ''
          ? { lat: Number(lat), lng: Number(lng) }
          : undefined,
      contactPhone,
      price: Number(price),
      securityDeposit: Number(securityDeposit) || 0,
      isAvailable,
      photos,
      nearbyLandmarks: landmarksText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      houseRules: rulesText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
    };

    if (listingType === 'pg') {
      payload.pgDetails = {
        gender,
        amenities,
        roomTypes: roomTypes.map((r) => ({
          type: r.type,
          rent: Number(r.rent),
          availableBeds: Number(r.availableBeds) || 0,
        })),
      };
    } else {
      payload.tiffinDetails = {
        mealTypes,
        deliveryMode,
        pricePerMeal: Number(pricePerMeal) || 0,
        plans: plans.map((p) => ({
          name: p.name,
          price: Number(p.price),
          mealsPerDay: Number(p.mealsPerDay) || 2,
        })),
        sampleMenu: sampleMenu.filter((m) => m.day.trim()),
      };
    }

    try {
      if (isEditing) {
        await api.put(`/listings/${initialData._id}`, payload);
        toast.success('Listing updated!');
      } else {
        await api.post('/listings', payload);
        toast.success('New listing created and submitted for admin review!');
      }
      onSaved();
      onClose();
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to save listing';
      setError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <h2 className="text-xl font-bold text-slate-900">
            {isEditing ? 'Edit Listing' : 'Add New PG / Tiffin Listing'}
          </h2>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          {error && (
            <div className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>
          )}

          {/* Type Selector */}
          {!isEditing && (
            <div className="grid grid-cols-2 gap-3">
              {[
                { val: 'pg', label: 'PG / Hostel' },
                { val: 'tiffin', label: 'Tiffin Service' },
              ].map((opt) => (
                <button
                  key={opt.val}
                  type="button"
                  onClick={() => setListingType(opt.val)}
                  className={`rounded-xl border py-2.5 text-sm font-bold transition ${
                    listingType === opt.val
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}

          {/* Basic Info */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-slate-600">Listing Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={
                  listingType === 'pg'
                    ? 'e.g., Sunrise Executive Boys PG'
                    : 'e.g., Annapurna Homestyle Veg Tiffin'
                }
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-600">City *</label>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Bengaluru / Pune / Delhi"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-600">Area / Locality *</label>
              <input
                type="text"
                required
                value={area}
                onChange={(e) => setArea(e.target.value)}
                placeholder="Koramangala / Kothrud"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-slate-600">Full Address *</label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-600">
                Starting Monthly Price (₹) *
              </label>
              <input
                type="number"
                required
                min={0}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-600">
                Security Deposit (₹)
              </label>
              <input
                type="number"
                min={0}
                value={securityDeposit}
                onChange={(e) => setSecurityDeposit(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-600">Contact Phone</label>
              <input
                type="text"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="+91 9876543210"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-600">
                Nearby Colleges / Offices (comma-separated)
              </label>
              <input
                type="text"
                value={landmarksText}
                onChange={(e) => setLandmarksText(e.target.value)}
                placeholder="Christ University (0.8 km), Metro Station"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-600">
                Latitude (Optional, auto-filled by city)
              </label>
              <input
                type="number"
                step="any"
                value={lat}
                onChange={(e) => setLat(e.target.value)}
                placeholder="e.g., 12.9352"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-600">
                Longitude (Optional, auto-filled by city)
              </label>
              <input
                type="number"
                step="any"
                value={lng}
                onChange={(e) => setLng(e.target.value)}
                placeholder="e.g., 77.6245"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-600">Description *</label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-600">
              House Rules / Guidelines (one per line)
            </label>
            <textarea
              rows={2}
              value={rulesText}
              onChange={(e) => setRulesText(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          {/* Type Specific Fields */}
          {listingType === 'pg' ? (
            <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-semibold text-slate-600">Gender</label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                  >
                    <option value="Boys">Boys</option>
                    <option value="Girls">Girls</option>
                    <option value="Co-ed">Co-ed</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600">Availability</label>
                  <select
                    value={String(isAvailable)}
                    onChange={(e) => setIsAvailable(e.target.value === 'true')}
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                  >
                    <option value="true">Available</option>
                    <option value="false">Currently Full</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600">Amenities</label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {AMENITY_OPTIONS.map((am) => (
                    <button
                      key={am}
                      type="button"
                      onClick={() => toggleItem(amenities, setAmenities, am)}
                      className={`rounded-lg px-3 py-1 text-xs font-semibold ${
                        amenities.includes(am)
                          ? 'bg-indigo-600 text-white'
                          : 'bg-white text-slate-700 border border-slate-200'
                      }`}
                    >
                      {am}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-600">Room Types</label>
                  <button
                    type="button"
                    onClick={() =>
                      setRoomTypes((r) => [...r, { type: 'Single', rent: 12000, availableBeds: 1 }])
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Room
                  </button>
                </div>
                <div className="mt-2 space-y-2">
                  {roomTypes.map((rt, idx) => (
                    <div key={idx} className="grid grid-cols-4 gap-2">
                      <select
                        value={rt.type}
                        onChange={(e) =>
                          setRoomTypes((prev) =>
                            prev.map((item, i) => (i === idx ? { ...item, type: e.target.value } : item))
                          )
                        }
                        className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs"
                      >
                        <option value="Single">Single</option>
                        <option value="Double">Double</option>
                        <option value="Triple">Triple</option>
                      </select>
                      <input
                        type="number"
                        placeholder="Rent ₹"
                        value={rt.rent}
                        onChange={(e) =>
                          setRoomTypes((prev) =>
                            prev.map((item, i) => (i === idx ? { ...item, rent: e.target.value } : item))
                          )
                        }
                        className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs"
                      />
                      <input
                        type="number"
                        placeholder="Beds"
                        value={rt.availableBeds}
                        onChange={(e) =>
                          setRoomTypes((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, availableBeds: e.target.value } : item
                            )
                          )
                        }
                        className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => setRoomTypes((prev) => prev.filter((_, i) => i !== idx))}
                        className="inline-flex items-center justify-center rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="text-xs font-semibold text-slate-600">Service Mode</label>
                  <select
                    value={deliveryMode}
                    onChange={(e) => setDeliveryMode(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                  >
                    <option value="Delivery">Delivery</option>
                    <option value="Dine-in">Dine-in</option>
                    <option value="Both">Both</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600">Price Per Meal (₹)</label>
                  <input
                    type="number"
                    value={pricePerMeal}
                    onChange={(e) => setPricePerMeal(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600">Availability</label>
                  <select
                    value={String(isAvailable)}
                    onChange={(e) => setIsAvailable(e.target.value === 'true')}
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                  >
                    <option value="true">Accepting Subscribers</option>
                    <option value="false">Paused</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600">Meal Types</label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {MEAL_OPTIONS.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => toggleItem(mealTypes, setMealTypes, m)}
                      className={`rounded-lg px-3 py-1 text-xs font-semibold ${
                        mealTypes.includes(m)
                          ? 'bg-amber-500 text-white'
                          : 'bg-white text-slate-700 border border-slate-200'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-600">Plans</label>
                  <button
                    type="button"
                    onClick={() =>
                      setPlans((p) => [...p, { name: 'Weekly', price: 900, mealsPerDay: 2 }])
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Plan
                  </button>
                </div>
                <div className="mt-2 space-y-2">
                  {plans.map((pl, idx) => (
                    <div key={idx} className="grid grid-cols-4 gap-2">
                      <select
                        value={pl.name}
                        onChange={(e) =>
                          setPlans((prev) =>
                            prev.map((item, i) => (i === idx ? { ...item, name: e.target.value } : item))
                          )
                        }
                        className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs"
                      >
                        <option value="Monthly">Monthly</option>
                        <option value="Weekly">Weekly</option>
                        <option value="Trial">Trial</option>
                      </select>
                      <input
                        type="number"
                        placeholder="Price ₹"
                        value={pl.price}
                        onChange={(e) =>
                          setPlans((prev) =>
                            prev.map((item, i) => (i === idx ? { ...item, price: e.target.value } : item))
                          )
                        }
                        className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs"
                      />
                      <input
                        type="number"
                        placeholder="Meals/day"
                        value={pl.mealsPerDay}
                        onChange={(e) =>
                          setPlans((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, mealsPerDay: e.target.value } : item
                            )
                          )
                        }
                        className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => setPlans((prev) => prev.filter((_, i) => i !== idx))}
                        className="inline-flex items-center justify-center rounded-lg bg-rose-50 text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Photos */}
          <div className="rounded-xl border border-slate-200 p-4">
            <label className="text-xs font-semibold text-slate-600">
              Listing Photos (Upload from Device or Paste URL)
            </label>
            <label className="mt-2 flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-indigo-200 bg-indigo-50/40 px-4 py-3 text-xs font-bold text-indigo-700 transition hover:bg-indigo-50">
              <Upload className="h-4 w-4" />
              {uploading ? 'Uploading photos...' : 'Upload PG / Tiffin Photos (Max 5 files, JPG/PNG/WEBP)'}
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
            <div className="mt-2 flex flex-wrap gap-2">
              <input
                type="url"
                placeholder="Or paste image URL..."
                value={photoUrlInput}
                onChange={(e) => setPhotoUrlInput(e.target.value)}
                className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-sm"
              />
              <button
                type="button"
                onClick={() => {
                  if (photoUrlInput.trim()) {
                    try {
                      new URL(photoUrlInput.trim());
                    } catch {
                      toast.error('Please enter a valid image URL');
                      return;
                    }
                    setPhotos((p) => [...p, photoUrlInput.trim()]);
                    setPhotoUrlInput('');
                  }
                }}
                className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"
              >
                Add URL
              </button>
            </div>
            {photos.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {photos.map((url, idx) => (
                  <div key={idx} className="relative h-16 w-20 overflow-hidden rounded-lg border">
                    <img
                      src={resolveAssetUrl(url)}
                      alt="Listing"
                      onError={(e) => {
                        e.currentTarget.src = FALLBACK_IMAGE;
                      }}
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setPhotos((p) => p.filter((_, i) => i !== idx))}
                      className="absolute right-1 top-1 rounded-full bg-black/60 p-0.5 text-white"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-indigo-600 px-6 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {saving ? 'Saving...' : isEditing ? 'Update Listing' : 'Create Listing'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
