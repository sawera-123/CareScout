const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    caretaker: { type: mongoose.Schema.Types.ObjectId, ref: 'Caretaker', required: true },
    bookingType: { type: String, enum: ['individual', 'multiple', 'package'], required: true },
    selectedServices: [
      { serviceId: mongoose.Schema.Types.ObjectId, name: String, basePrice: Number },
    ],
    selectedPackage: {
      packageId: mongoose.Schema.Types.ObjectId,
      name: String,
      basePrice: Number,
    },
    duration: { type: String, enum: ['hourly', 'daily', 'weekly', 'monthly'], required: true },
    quantity: { type: Number, default: 1, min: 1 },
    bookingDate: { type: String, required: true },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    notes: { type: String, default: '' },
    baseAmount: { type: Number, required: true },
    commissionPercentUsed: { type: Number, required: true },
    commissionAmount: { type: Number, required: true },
    finalAmount: { type: Number, required: true },
    caretakerEarnings: { type: Number, required: true },
    paymentMethod: { type: String, enum: ['cash', 'jazzcash_sandbox', 'online_sandbox'], default: 'cash' },
    paymentStatus: { type: String, enum: ['Pending', 'Paid', 'Refunded'], default: 'Pending' },
    transactionId: { type: String, default: '' },
    status: {
      type: String,
      enum: ['Pending', 'Accepted', 'Rejected', 'Confirmed', 'In Progress', 'Completed', 'Cancelled', 'Disputed'],
      default: 'Pending',
    },
    rejectionReason: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Booking', bookingSchema);
