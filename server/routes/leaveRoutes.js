const express = require('express');
const router = express.Router();
const {
  applyLeave,
  getLeaves,
  reviewLeave,
} = require('../controllers/leaveController');
const { protect, requireAdmin } = require('../middleware/auth');

router.use(protect);
router.post('/', applyLeave);
router.get('/', getLeaves);
router.patch('/:id/review', requireAdmin, reviewLeave);

module.exports = router;
