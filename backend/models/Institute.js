const mongoose = require('mongoose');

const instituteSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    instituteName: { type: String, required: true, trim: true },
    instituteType: { type: String, enum: ['school', 'daycare', 'both'], default: 'daycare' },
    registrationNumber: { type: String, default: '' },
    city: { type: String, default: 'Lahore' },
    area: { type: String, default: '' },
    address: { type: String, default: '' },
    phone: { type: String, default: '' },
    email: { type: String, default: '' },
    description: { type: String, default: '' },
    ageGroups: [{ type: String }],
    minFee: { type: Number, default: 0 },
    maxFee: { type: Number, default: 0 },
    admissionFee: { type: Number, default: 0 },
    facilities: [{ type: String }],
    admissionOpen: { type: Boolean, default: true },
    openingHours: { type: String, default: '8:00 AM - 3:00 PM' },
    website: { type: String, default: '' },
    imageUrl: { type: String, default: '' },
    verificationStatus: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected', 'Suspended'],
      default: 'Pending',
    },
    adminRemarks: { type: String, default: '' },
    averageRating: { type: Number, default: 0 },
    totalReviews: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Institute', instituteSchema);
