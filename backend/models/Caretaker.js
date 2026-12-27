const mongoose = require('mongoose');

const pricingSchema = new mongoose.Schema(
  {
    hourly: { enabled: { type: Boolean, default: false }, price: { type: Number, default: 0 } },
    daily: { enabled: { type: Boolean, default: false }, price: { type: Number, default: 0 } },
    weekly: { enabled: { type: Boolean, default: false }, price: { type: Number, default: 0 } },
    monthly: { enabled: { type: Boolean, default: false }, price: { type: Number, default: 0 } },
  },
  { _id: false }
);

const serviceItemSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  category: { type: String, enum: ['household', 'childcare'], required: true },
  description: { type: String, default: '' },
  experienceYears: { type: Number, default: 0 },
  pricing: { type: pricingSchema, default: () => ({}) },
  isActive: { type: Boolean, default: true },
});

const packageSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  includedServices: [{ type: String }],
  pricing: { type: pricingSchema, default: () => ({}) },
  isActive: { type: Boolean, default: true },
});

const caretakerSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    bio: { type: String, default: '' },
    gender: { type: String, enum: ['female', 'male', 'other', ''], default: '' },
    dateOfBirth: { type: String, default: '' },
    cnicNumber: { type: String, default: '' },
    city: { type: String, default: 'Lahore' },
    area: { type: String, default: '' },
    photoUrl: { type: String, default: '' },
    categories: [{ type: String, enum: ['household', 'childcare'] }],
    totalExperienceYears: { type: Number, default: 0 },
    previousWork: { type: String, default: '' },
    skills: [{ type: String }],
    references: [
      {
        name: String,
        phone: String,
        relation: String,
        contacted: { type: Boolean, default: false },
      },
    ],
    documents: [
      {
        docType: { type: String, enum: ['cnic_front', 'cnic_back', 'certificate', 'experience', 'other'] },
        filename: String,
        url: String,
        uploadedAt: { type: Date, default: Date.now },
      },
    ],
    availability: {
      days: [{ type: String }],
      startTime: { type: String, default: '09:00' },
      endTime: { type: String, default: '18:00' },
      type: { type: String, enum: ['full-day', 'part-time', 'flexible'], default: 'full-day' },
      blockedDates: [{ type: String }],
    },
    services: [serviceItemSchema],
    packages: [packageSchema],
    verificationStatus: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected', 'Info Required', 'Suspended'],
      default: 'Pending',
    },
    adminRemarks: { type: String, default: '' },
    averageRating: { type: Number, default: 0 },
    totalReviews: { type: Number, default: 0 },
    consentGiven: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Caretaker', caretakerSchema);
