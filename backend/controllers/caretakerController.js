const Caretaker = require('../models/Caretaker');
const Notification = require('../models/Notification');

exports.getCaretakers = async (req, res) => {
  try {
    const { q, city, area, category, verifiedOnly } = req.query;
    const filter = {};
    if (city) filter.city = new RegExp(city, 'i');
    if (area) filter.area = new RegExp(area, 'i');
    if (category) filter.categories = category;
    if (verifiedOnly === 'true') filter.verificationStatus = 'Approved';

    let caretakers = await Caretaker.find(filter)
      .populate('user', 'fullName email phone city area profilePicture')
      .sort({ averageRating: -1, createdAt: -1 });

    if (q) {
      const regex = new RegExp(q, 'i');
      caretakers = caretakers.filter(
        (c) =>
          regex.test(c.user?.fullName || '') ||
          regex.test(c.bio || '') ||
          regex.test(c.area || '') ||
          c.services.some((s) => regex.test(s.name))
      );
    }
    res.json({ caretakers });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getCaretakerById = async (req, res) => {
  try {
    const caretaker = await Caretaker.findById(req.params.id).populate(
      'user', 'fullName email phone city area profilePicture'
    );
    if (!caretaker) return res.status(404).json({ message: 'Caretaker not found' });
    res.json({ caretaker });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getMyCaretakerProfile = async (req, res) => {
  try {
    let profile = await Caretaker.findOne({ user: req.user._id }).populate('user', 'fullName email phone city area');
    if (!profile) {
      profile = await Caretaker.create({ user: req.user._id, city: req.user.city, area: req.user.area });
    }
    res.json({ caretaker: profile });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateOnboarding = async (req, res) => {
  try {
    const allowed = [
      'bio', 'gender', 'dateOfBirth', 'cnicNumber', 'city', 'area', 'photoUrl', 'categories',
      'totalExperienceYears', 'previousWork', 'skills', 'references', 'availability',
      'services', 'packages', 'consentGiven',
    ];
    const updates = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }
    const caretaker = await Caretaker.findOneAndUpdate(
      { user: req.user._id }, { $set: updates }, { new: true, upsert: true }
    );
    res.json({ message: 'Caretaker profile saved', caretaker });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.uploadDocument = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
    const docType = req.body.docType || 'other';
    const caretaker = await Caretaker.findOne({ user: req.user._id });
    if (!caretaker) return res.status(404).json({ message: 'Caretaker profile not found' });

    caretaker.documents.push({ docType, filename: req.file.originalname, url: `/uploads/${req.file.filename}` });
    await caretaker.save();

    await Notification.create({
      user: req.user._id,
      title: 'Document Uploaded',
      description: `Your ${docType} document has been submitted for admin review.`,
      type: 'verification',
    });
    res.json({ message: 'Document uploaded', documents: caretaker.documents });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
