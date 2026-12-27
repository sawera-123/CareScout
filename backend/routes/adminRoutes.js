const express = require('express');
const router = express.Router();
const {
  getOverview, getUsers, toggleUserActive, verifyCaretaker, verifyInstitute,
  updateCommission, getPendingVerifications, getAllReviews, moderateReview, resolveComplaint,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect, authorize('admin'));
router.get('/overview', getOverview);
router.get('/users', getUsers);
router.patch('/users/:id/toggle', toggleUserActive);
router.get('/verifications', getPendingVerifications);
router.patch('/caretakers/:id/verify', verifyCaretaker);
router.patch('/institutes/:id/verify', verifyInstitute);
router.put('/commission', updateCommission);
router.get('/reviews', getAllReviews);
router.patch('/reviews/:id/moderate', moderateReview);
router.patch('/complaints/:id/resolve', resolveComplaint);
module.exports = router;
