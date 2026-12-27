const Review = require('../models/Review');
const Caretaker = require('../models/Caretaker');
const Institute = require('../models/Institute');
const Booking = require('../models/Booking');
const Complaint = require('../models/Complaint');
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const Notification = require('../models/Notification');

exports.createReview = async (req, res) => {
  try {
    const { caretakerId, bookingId, rating, comment } = req.body;
    const booking = await Booking.findOne({ _id: bookingId, customer: req.user._id, status: 'Completed' });
    if (!booking) return res.status(400).json({ message: 'Only completed bookings are eligible for verified reviews' });
    const review = await Review.create({ reviewer: req.user._id, caretaker: caretakerId, booking: bookingId, rating, comment });
    const all = await Review.find({ caretaker: caretakerId, status: 'Approved' });
    const avg = all.reduce((s, r) => s + r.rating, 0) / (all.length || 1);
    await Caretaker.findByIdAndUpdate(caretakerId, { averageRating: Number(avg.toFixed(1)), totalReviews: all.length });
    res.status(201).json({ review });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getCaretakerReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ caretaker: req.params.caretakerId, status: 'Approved' })
      .populate('reviewer', 'fullName').sort({ createdAt: -1 });
    res.json({ reviews });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.createComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.create({ submittedBy: req.user._id, subject: req.body.subject, description: req.body.description });
    res.status(201).json({ complaint });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getMyComplaints = async (req, res) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { submittedBy: req.user._id };
    const complaints = await Complaint.find(filter).populate('submittedBy', 'fullName email role').sort({ createdAt: -1 });
    res.json({ complaints });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getConversations = async (req, res) => {
  try {
    const conversations = await Conversation.find({ participants: req.user._id })
      .populate('participants', 'fullName role email').sort({ lastMessageAt: -1 });
    res.json({ conversations });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.sendMessage = async (req, res) => {
  try {
    const { recipientId, text } = req.body;
    let convo = await Conversation.findOne({ participants: { $all: [req.user._id, recipientId] } });
    if (!convo) convo = await Conversation.create({ participants: [req.user._id, recipientId] });
    const message = await Message.create({ conversation: convo._id, sender: req.user._id, text });
    convo.lastMessage = text; convo.lastMessageAt = new Date(); await convo.save();
    await Notification.create({ user: recipientId, title: 'New Message', description: `${req.user.fullName}: ${text.slice(0, 60)}`, type: 'message' });
    res.status(201).json({ message, conversationId: convo._id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getMessages = async (req, res) => {
  try {
    const messages = await Message.find({ conversation: req.params.conversationId })
      .populate('sender', 'fullName role').sort({ createdAt: 1 });
    res.json({ messages });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(30);
    res.json({ notifications });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.markNotificationRead = async (req, res) => {
  try {
    await Notification.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, { isRead: true });
    res.json({ ok: true });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.smartSearch = async (req, res) => {
  try {
    const query = (req.body.query || '').toLowerCase();
    const keywords = query.split(/\s+/).filter((w) => w.length > 2);
    const caretakers = await Caretaker.find({ verificationStatus: 'Approved' }).populate('user', 'fullName city area profilePicture');
    const matches = caretakers
      .map((c) => {
        const haystack = [c.city, c.area, c.bio, ...c.categories, ...c.skills, ...c.services.map((s) => s.name)].join(' ').toLowerCase();
        const score = keywords.reduce((acc, kw) => acc + (haystack.includes(kw) ? 1 : 0), 0);
        return { caretaker: c, score };
      })
      .filter((m) => keywords.length === 0 || m.score > 0)
      .sort((a, b) => b.score - a.score || b.caretaker.averageRating - a.caretaker.averageRating);
    res.json({ mode: 'ai-smart-search', parsedKeywords: keywords, results: matches.map((m) => m.caretaker) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Intelligent AI-style Chatbot querying MongoDB Atlas (Schools, Daycares, Fees, Facilities & Caretakers)
exports.chatbot = async (req, res) => {
  try {
    const raw = (req.body.message || '').trim();
    const q = raw.toLowerCase();
    if (!q) {
      return res.json({
        reply: 'Hi! Ask me about Lahore schools, daycares, monthly fees, facilities (CCTV, Montessori, Meals), or verified caretakers.',
        items: [],
      });
    }

    const wantsCaretaker = /caretaker|nanny|babysit|maid|cook|clean|helper|infant|ayesha|zainab|sana/.test(q);
    const wantsSchool = /school|daycare|nursery|preschool|montessori|fee|fees|campus|facility|facilities|cctv|beaconhouse|kims|peekaboo|bloomfield|sicas|lgs|roots|city school|compare/.test(q);

    // Extract optional budget number like "under 25000" or "20k"
    let maxFee = null;
    const kMatch = q.match(/(\d{1,2})\s*k/);
    const numMatch = q.match(/(?:under|below|less than|max|budget|upto|up to)?\s*(\d{4,6})/);
    if (kMatch) maxFee = Number(kMatch[1]) * 1000;
    else if (numMatch) maxFee = Number(numMatch[1]);

    // Extract known Lahore area
    const areas = ['dha', 'gulberg', 'johar town', 'model town', 'cantt', 'allama iqbal town', 'sabzazar', 'bahria town', 'wapda town', 'garden town', 'faisal town'];
    const foundArea = areas.find((a) => q.includes(a));

    // Extract known facilities
    const facList = ['cctv', 'montessori', 'play area', 'meals', 'first aid', 'air conditioned', 'transport', 'infant', 'science lab', 'islamic'];
    const foundFac = facList.filter((f) => q.includes(f));

    const results = [];
    let replyParts = [];

    if (wantsCaretaker && !wantsSchool) {
      const filter = { verificationStatus: 'Approved' };
      if (foundArea) filter.area = new RegExp(foundArea, 'i');
      const caretakers = await Caretaker.find(filter).populate('user', 'fullName area city').sort({ averageRating: -1 }).limit(5);
      for (const c of caretakers) {
        results.push({
          type: 'caretaker',
          id: c._id,
          title: c.user?.fullName || 'Verified Caretaker',
          subtitle: `${c.area}, Lahore • ★ ${c.averageRating} (${c.totalReviews} reviews)`,
          meta: c.services?.slice(0, 2).map((s) => `${s.name} (Rs. ${s.pricing?.daily?.price || 0}/day)`).join(' • '),
          link: `/caretakers/${c._id}`,
        });
      }
      replyParts.push(
        caretakers.length > 0
          ? `I found ${caretakers.length} verified caretaker(s)${foundArea ? ` in ${foundArea.toUpperCase()}` : ''}:`
          : `I couldn't find caretakers matching that exact area, so try browsing all 20 verified caretakers.`
      );
    } else {
      const filter = {};
      if (foundArea) filter.area = new RegExp(foundArea, 'i');
      if (maxFee) filter.minFee = { $lte: maxFee };
      let institutes = await Institute.find(filter).sort({ averageRating: -1, minFee: 1 });
      if (foundFac.length > 0) {
        institutes = institutes.filter((i) =>
          foundFac.every((ff) => i.facilities.some((fac) => fac.toLowerCase().includes(ff)))
        );
      }
      const top = institutes.slice(0, 5);
      for (const i of top) {
        results.push({
          type: 'institute',
          id: i._id,
          title: i.instituteName,
          subtitle: `${i.area}, Lahore • ${i.instituteType.toUpperCase()} • ★ ${i.averageRating}`,
          meta: `Rs. ${i.minFee.toLocaleString()}${i.maxFee > i.minFee ? `–${i.maxFee.toLocaleString()}` : ''}/mo • ${i.facilities.slice(0, 3).join(', ')}`,
          link: `/institutes?q=${encodeURIComponent(i.area)}`,
        });
      }
      replyParts.push(
        institutes.length > 0
          ? `I found ${institutes.length} Lahore school/daycare match(es)${foundArea ? ` in ${foundArea.toUpperCase()}` : ''}${maxFee ? ` under Rs. ${maxFee.toLocaleString()}/month` : ''}${foundFac.length ? ` with ${foundFac.join(', ')}` : ''}. Here are the top results:`
          : `No exact school matched those filters. Try raising the fee limit or asking about DHA, Gulberg, Johar Town, or Model Town.`
      );
    }

    res.json({ reply: replyParts.join(' '), items: results });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
