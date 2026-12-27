const express = require('express');
const router = express.Router();
const { getInstitutes, getMyInstituteProfile, updateMyInstitute } = require('../controllers/instituteController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/', getInstitutes);
router.get('/me/profile', protect, authorize('institute'), getMyInstituteProfile);
router.put('/me/profile', protect, authorize('institute'), updateMyInstitute);
module.exports = router;
