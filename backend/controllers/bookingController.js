const Booking = require('../models/Booking');
const Caretaker = require('../models/Caretaker');
const PlatformSettings = require('../models/PlatformSettings');
const Notification = require('../models/Notification');

const getCommissionPercent = async () => {
  let settings = await PlatformSettings.findOne();
  if (!settings) settings = await PlatformSettings.create({ globalCommissionPercent: 15 });
  return settings.globalCommissionPercent;
};

exports.createBooking = async (req, res) => {
  try {
    const {
      caretakerId, bookingType, serviceIds = [], packageId, duration,
      quantity = 1, bookingDate, startTime, endTime, paymentMethod = 'cash', notes = '',
    } = req.body;

    if (!caretakerId || !bookingType || !duration || !bookingDate || !startTime || !endTime) {
      return res.status(400).json({ message: 'Missing required booking fields' });
    }
    const caretaker = await Caretaker.findById(caretakerId).populate('user', 'fullName');
    if (!caretaker) return res.status(404).json({ message: 'Caretaker not found' });

    const conflict = await Booking.findOne({
      caretaker: caretaker._id,
      bookingDate,
      status: { $in: ['Pending', 'Accepted', 'Confirmed', 'In Progress'] },
      $or: [{ startTime: { $lt: endTime }, endTime: { $gt: startTime } }],
    });
    if (conflict) {
      return res.status(409).json({ message: 'This caretaker is already booked during the selected time slot.' });
    }

    let baseAmount = 0;
    const selectedServices = [];
    let selectedPackage = undefined;

    if (bookingType === 'package') {
      const pkg = caretaker.packages.id(packageId);
      if (!pkg || !pkg.isActive) return res.status(404).json({ message: 'Selected package not found' });
      const tier = pkg.pricing[duration];
      if (!tier || !tier.enabled || tier.price <= 0) {
        return res.status(400).json({ message: `Package does not support ${duration} pricing` });
      }
      baseAmount = Math.round(tier.price * quantity);
      selectedPackage = { packageId: pkg._id, name: pkg.name, basePrice: tier.price };
    } else {
      if (!Array.isArray(serviceIds) || serviceIds.length === 0) {
        return res.status(400).json({ message: 'Select at least one service' });
      }
      for (const sid of serviceIds) {
        const svc = caretaker.services.id(sid);
        if (!svc || !svc.isActive) return res.status(404).json({ message: 'Service not found' });
        const tier = svc.pricing[duration];
        if (!tier || !tier.enabled || tier.price <= 0) {
          return res.status(400).json({ message: `Service "${svc.name}" does not support ${duration} pricing` });
        }
        selectedServices.push({ serviceId: svc._id, name: svc.name, basePrice: tier.price });
        baseAmount += Math.round(tier.price * quantity);
      }
    }

    const commissionPercentUsed = await getCommissionPercent();
    const commissionAmount = Math.round((baseAmount * commissionPercentUsed) / 100);
    const finalAmount = baseAmount + commissionAmount;
    const isSandboxPaid = paymentMethod !== 'cash';

    const booking = await Booking.create({
      customer: req.user._id, caretaker: caretaker._id, bookingType, selectedServices, selectedPackage,
      duration, quantity, bookingDate, startTime, endTime, notes,
      baseAmount, commissionPercentUsed, commissionAmount, finalAmount, caretakerEarnings: baseAmount,
      paymentMethod, paymentStatus: isSandboxPaid ? 'Paid' : 'Pending',
      transactionId: isSandboxPaid ? `SBX-${Date.now()}` : '',
    });

    await Notification.create({
      user: caretaker.user._id,
      title: 'New Booking Request',
      description: `${req.user.fullName} requested a ${duration} booking on ${bookingDate}.`,
      type: 'booking',
    });

    res.status(201).json({ message: 'Booking created successfully', booking });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getMyBookings = async (req, res) => {
  try {
    let filter = {};
    if (req.user.role === 'customer') filter.customer = req.user._id;
    else if (req.user.role === 'caretaker') {
      const ct = await Caretaker.findOne({ user: req.user._id });
      if (!ct) return res.json({ bookings: [] });
      filter.caretaker = ct._id;
    }
    const bookings = await Booking.find(filter)
      .populate('customer', 'fullName email phone profilePicture')
      .populate({ path: 'caretaker', populate: { path: 'user', select: 'fullName email phone profilePicture' } })
      .sort({ createdAt: -1 });
    res.json({ bookings });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateBookingStatus = async (req, res) => {
  try {
    const { status, rejectionReason = '' } = req.body;
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    booking.status = status;
    if (rejectionReason) booking.rejectionReason = rejectionReason;
    await booking.save();

    await Notification.create({
      user: booking.customer,
      title: `Booking ${status}`,
      description: `Your booking on ${booking.bookingDate} is now ${status}.`,
      type: 'booking',
    });
    res.json({ message: `Booking updated to ${status}`, booking });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
