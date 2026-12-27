const User = require('../models/User');
const Caretaker = require('../models/Caretaker');
const Institute = require('../models/Institute');
const Booking = require('../models/Booking');
const Complaint = require('../models/Complaint');
const Review = require('../models/Review');
const PlatformSettings = require('../models/PlatformSettings');
const Notification = require('../models/Notification');

exports.getOverview = async (req, res) => {
  try {
    const [
      totalUsers, totalCustomers, totalCaretakers, totalInstitutes,
      pendingCaretakers, pendingInstitutes, totalBookings, completedBookings,
      openComplaints, settings,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'customer' }),
      User.countDocuments({ role: 'caretaker' }),
      User.countDocuments({ role: 'institute' }),
      Caretaker.countDocuments({ verificationStatus: 'Pending' }),
      Institute.countDocuments({ verificationStatus: 'Pending' }),
      Booking.countDocuments(),
      Booking.countDocuments({ status: 'Completed' }),
      Complaint.countDocuments({ status: { $in: ['Open', 'Under Review'] } }),
      PlatformSettings.findOne(),
    ]);

    const revenueAgg = await Booking.aggregate([
      { $match: { status: { $in: ['Accepted', 'Confirmed', 'In Progress', 'Completed'] } } },
      { $group: { _id: null, commissionRevenue: { $sum: '$commissionAmount' }, totalVolume: { $sum: '$finalAmount' } } },
    ]);

    res.json({
      stats: {
        totalUsers, totalCustomers, totalCaretakers, totalInstitutes,
        pendingApplications: pendingCaretakers + pendingInstitutes,
        totalBookings, completedBookings, openComplaints,
        commissionRevenue: revenueAgg[0]?.commissionRevenue || 0,
        totalVolume: revenueAgg[0]?.totalVolume || 0,
        globalCommissionPercent: settings?.globalCommissionPercent ?? 15,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json({ users });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.toggleUserActive = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.role === 'admin') return res.status(400).json({ message: 'Cannot suspend admin' });
    user.isActive = !user.isActive;
    await user.save();
    res.json({ user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getPendingVerifications = async (req, res) => {
  try {
    const [caretakers, institutes] = await Promise.all([
      Caretaker.find().populate('user', 'fullName email phone city').sort({ createdAt: -1 }),
      Institute.find().sort({ createdAt: -1 }),
    ]);
    res.json({ caretakers, institutes });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.verifyCaretaker = async (req, res) => {
  try {
    const { status, remarks = '' } = req.body;
    const caretaker = await Caretaker.findByIdAndUpdate(
      req.params.id, { verificationStatus: status, adminRemarks: remarks }, { new: true }
    ).populate('user', 'fullName email');
    if (!caretaker) return res.status(404).json({ message: 'Caretaker not found' });
    await Notification.create({
      user: caretaker.user._id, title: `Verification ${status}`,
      description: remarks || `Your status is now ${status}.`, type: 'verification',
    });
    res.json({ caretaker });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.verifyInstitute = async (req, res) => {
  try {
    const { status, remarks = '' } = req.body;
    const institute = await Institute.findByIdAndUpdate(
      req.params.id, { verificationStatus: status, adminRemarks: remarks }, { new: true }
    );
    if (!institute) return res.status(404).json({ message: 'Institute not found' });
    await Notification.create({
      user: institute.user, title: `Institute Verification ${status}`,
      description: remarks || `Your institute status is now ${status}.`, type: 'verification',
    });
    res.json({ institute });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateCommission = async (req, res) => {
  try {
    const { globalCommissionPercent } = req.body;
    if (globalCommissionPercent < 0 || globalCommissionPercent > 50) {
      return res.status(400).json({ message: 'Commission must be between 0% and 50%' });
    }
    let settings = await PlatformSettings.findOne();
    if (!settings) settings = await PlatformSettings.create({ globalCommissionPercent, updatedBy: req.user._id });
    else {
      settings.globalCommissionPercent = globalCommissionPercent;
      settings.updatedBy = req.user._id;
      await settings.save();
    }
    res.json({ message: 'Commission updated (applies to new bookings only)', settings });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getAllReviews = async (req, res) => {
  try {
    const reviews = await Review.find()
      .populate('reviewer', 'fullName email')
      .populate({ path: 'caretaker', populate: { path: 'user', select: 'fullName' } })
      .sort({ createdAt: -1 });
    res.json({ reviews });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.moderateReview = async (req, res) => {
  try {
    const { status, moderationReason = '' } = req.body;
    const review = await Review.findByIdAndUpdate(req.params.id, { status, moderationReason }, { new: true });
    if (!review) return res.status(404).json({ message: 'Review not found' });
    res.json({ review });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.resolveComplaint = async (req, res) => {
  try {
    const { status, adminRemarks = '' } = req.body;
    const complaint = await Complaint.findByIdAndUpdate(
      req.params.id,
      { status, adminRemarks, resolvedAt: status === 'Resolved' ? new Date() : undefined },
      { new: true }
    );
    if (!complaint) return res.status(404).json({ message: 'Complaint not found' });
    res.json({ complaint });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
