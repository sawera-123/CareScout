const express = require('express');
const router = express.Router();
const {
  createReview, getCaretakerReviews, createComplaint, getMyComplaints,
  getConversations, sendMessage, getMessages, getNotifications, markNotificationRead,
  smartSearch, chatbot,
} = require('../controllers/communityController');
const { protect } = require('../middleware/authMiddleware');

router.get('/reviews/caretaker/:caretakerId', getCaretakerReviews);
router.post('/reviews', protect, createReview);
router.post('/complaints', protect, createComplaint);
router.get('/complaints', protect, getMyComplaints);
router.get('/conversations', protect, getConversations);
router.post('/messages', protect, sendMessage);
router.get('/conversations/:conversationId/messages', protect, getMessages);
router.get('/notifications', protect, getNotifications);
router.patch('/notifications/:id/read', protect, markNotificationRead);
router.post('/smart-search', smartSearch);
router.post('/chatbot', chatbot);
module.exports = router;
