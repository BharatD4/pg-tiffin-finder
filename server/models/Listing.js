const mongoose = require('mongoose');

const roomTypeSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['Single', 'Double', 'Triple'],
      required: true,
    },
    rent: {
      type: Number,
      required: true,
      min: 0,
    },
    availableBeds: {
      type: Number,
      default: 1,
      min: 0,
    },
  },
  { _id: false }
);

const tiffinPlanSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      enum: ['Monthly', 'Weekly', 'Trial'],
      required: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    mealsPerDay: {
      type: Number,
      default: 2,
      min: 1,
      max: 4,
    },
  },
  { _id: false }
);

const menuDaySchema = new mongoose.Schema(
  {
    day: { type: String, required: true },
    lunch: { type: String, default: '' },
    dinner: { type: String, default: '' },
  },
  { _id: false }
);

const listingSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    listingType: {
      type: String,
      enum: ['pg', 'tiffin'],
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Listing title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
    },
    photos: {
      type: [String],
      default: [],
    },
    address: {
      type: String,
      required: [true, 'Address is required'],
      trim: true,
    },
    area: {
      type: String,
      required: [true, 'Area/Locality is required'],
      trim: true,
      index: true,
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
      index: true,
    },
    coordinates: {
      lat: { type: Number, default: 12.9716 },
      lng: { type: Number, default: 77.5946 },
    },
    nearbyLandmarks: {
      type: [String],
      default: [],
    },
    houseRules: {
      type: [String],
      default: [],
    },
    contactPhone: {
      type: String,
      default: '',
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
    moderationStatus: {
      type: String,
      enum: ['pending', 'approved', 'flagged'],
      default: 'approved',
      index: true,
    },
    moderationNote: {
      type: String,
      default: '',
    },
    // Base starting monthly price for unified search/filter/sort
    price: {
      type: Number,
      required: [true, 'Base price is required'],
      min: 0,
      index: true,
    },
    securityDeposit: {
      type: Number,
      default: 0,
      min: 0,
    },
    pgDetails: {
      gender: {
        type: String,
        enum: ['Boys', 'Girls', 'Co-ed'],
      },
      roomTypes: [roomTypeSchema],
      amenities: {
        type: [String],
        default: [],
      },
    },
    tiffinDetails: {
      mealTypes: {
        type: [String],
        enum: ['Veg', 'Non-Veg', 'Jain'],
        default: [],
      },
      plans: [tiffinPlanSchema],
      deliveryMode: {
        type: String,
        enum: ['Delivery', 'Dine-in', 'Both'],
      },
      pricePerMeal: {
        type: Number,
        default: 0,
        min: 0,
      },
      sampleMenu: [menuDaySchema],
    },
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    ratingBreakdown: {
      cleanliness: { type: Number, default: 0 },
      foodQuality: { type: Number, default: 0 },
      safety: { type: Number, default: 0 },
      ownerBehavior: { type: Number, default: 0 },
      valueForMoney: { type: Number, default: 0 },
    },
    totalReviews: {
      type: Number,
      default: 0,
    },
    verifiedReviewsCount: {
      type: Number,
      default: 0,
      index: true,
    },
    aiSummary: {
      pros: { type: [String], default: [] },
      cons: { type: [String], default: [] },
      bestFor: { type: String, default: '' },
      reviewCount: { type: Number, default: 0 },
      source: { type: String, enum: ['gemini', 'fallback'], default: 'fallback' },
      generatedAt: { type: Date },
    },
  },
  { timestamps: true }
);

listingSchema.index({
  title: 'text',
  city: 'text',
  area: 'text',
  nearbyLandmarks: 'text',
  description: 'text',
});

module.exports = mongoose.model('Listing', listingSchema);
