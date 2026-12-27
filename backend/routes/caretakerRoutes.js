const express = require('express');
const router = express.Router();
const { getCaretakers, getCaretakerById, getMyCaretakerProfile, updateOnboarding, uploadDocument } = require('../controllers/caretakerController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.get('/', getCaretakers);
router.get('/me/profile', protect, authorize('caretaker'), getMyCaretakerProfile);
router.put('/me/onboarding', protect, authorize('caretaker'), updateOnboarding);
router.post('/me/documents', protect, authorize('caretaker'), upload.single('file'), uploadDocument);
router.get('/:id', getCaretakerById);
module.exports = router;
