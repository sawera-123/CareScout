const mongoose = require('mongoose');

const platformSettingsSchema = new mongoose.Schema(
  {
    globalCommissionPercent: { type: Number, default: 15, min: 0, max: 50 },
    paymentMode: { type: String, enum: ['sandbox', 'live'], default: 'sandbox' },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('PlatformSettings', platformSettingsSchema);
