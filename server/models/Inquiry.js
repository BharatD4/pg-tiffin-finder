const mongoose = require('mongoose');

const inquirySchema = new mongoose.Schema(
  {
    listing: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Listing',
      required: true,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    inquiryType: {
      type: String,
      enum: ['visit', 'trial', 'general'],
      default: 'visit',
    },
    preferredDate: {
      type: Date,
    },
    preferredRoomOrPlan: {
      type: String,
      default: '',
    },
    contactPhone: {
      type: String,
      required: [true, 'Contact phone is required'],
      trim: true,
    },
    message: {
      type: String,
      required: [true, 'Message is required'],
      trim: true,
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected', 'contacted', 'scheduled', 'completed', 'cancelled'],
      default: 'pending',
    },
    stayVerified: {
      type: Boolean,
      default: false,
    },
    bookingReference: {
      type: String,
      default: '',
    },
    ownerNote: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Inquiry', inquirySchema);
