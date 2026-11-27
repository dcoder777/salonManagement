const express = require('express');
const router = express.Router();
const {
  getAllStaff,
  createStaff,
  updateStaff,
  terminateStaff,
} = require('../controllers/staffController');
const { protect, requireAdmin } = require('../middleware/auth');
const User = require('../models/User');

// Lightweight list of active staff (name & staffCode only) for multi-staff receipt billing
router.get('/active-list', protect, async (req, res) => {
  try {
    const list = await User.find({ role: 'staff', status: 'active' })
      .select('_id name staffCode specialty')
      .sort({ staffCode: 1 });
    res.json(list);
  } catch (error) {
    res.status(500).json({ message: 'Failed to load active staff list' });
  }
});

router.use(protect, requireAdmin);
router.get('/', getAllStaff);
router.post('/', createStaff);
router.put('/:id', updateStaff);
router.patch('/:id/terminate', terminateStaff);

module.exports = router;
