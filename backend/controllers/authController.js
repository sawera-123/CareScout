const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Caretaker = require('../models/Caretaker');
const Institute = require('../models/Institute');
const Notification = require('../models/Notification');

const generateToken = (id, role) =>
  jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE || '7d' });

exports.register = async (req, res) => {
  try {
    const { fullName, email, phone, password, confirmPassword, address, city, area, role } = req.body;
    if (!fullName || !email || !phone || !password || !address) {
      return res.status(400).json({ message: 'Please fill in all required fields' });
    }
    if (confirmPassword !== undefined && password !== confirmPassword) {
      return res.status(400).json({ message: 'Passwords do not match' });
    }
    const allowedRoles = ['customer', 'caretaker', 'institute'];
    const safeRole = allowedRoles.includes(role) ? role : 'customer';

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) return res.status(409).json({ message: 'An account with this email already exists' });

    const user = await User.create({
      fullName, email, phone, password, address, city: city || 'Lahore', area: area || '', role: safeRole,
    });

    if (safeRole === 'caretaker') {
      await Caretaker.create({ user: user._id, city: user.city, area: user.area });
    } else if (safeRole === 'institute') {
      await Institute.create({
        user: user._id, instituteName: fullName, city: user.city, area: user.area,
        address: user.address, phone: user.phone, email: user.email,
      });
    }

    await Notification.create({
      user: user._id,
      title: 'Welcome to CareScout!',
      description: `Your ${safeRole} account is live and saved in MongoDB Atlas.`,
      type: 'system',
    });

    res.status(201).json({
      message: 'Account created successfully',
      token: generateToken(user._id, user.role),
      user: {
        id: user._id, fullName: user.fullName, email: user.email, phone: user.phone,
        address: user.address, city: user.city, area: user.area, role: user.role, profilePicture: user.profilePicture,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error during registration' });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Please provide email and password' });

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    if (!user.isActive) return res.status(403).json({ message: 'Account suspended. Contact admin.' });

    res.json({
      token: generateToken(user._id, user.role),
      user: {
        id: user._id, fullName: user.fullName, email: user.email, phone: user.phone,
        address: user.address, city: user.city, area: user.area, role: user.role, profilePicture: user.profilePicture,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getMe = async (req, res) => res.json({ user: req.user });

exports.updateProfile = async (req, res) => {
  try {
    const { fullName, phone, address, city, area, profilePicture } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { fullName, phone, address, city, area, profilePicture },
      { new: true, runValidators: true }
    ).select('-password');
    res.json({ user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
