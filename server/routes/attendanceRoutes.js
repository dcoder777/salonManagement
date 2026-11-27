const express = require('express');
const router = express.Router();
const {
  checkIn,
  markAttendance,
  toggleWaiveDeduction,
  getAttendance,
} = require('../controllers/attendanceController');
const { protect, requireAdmin } = require('../middleware/auth');

router.use(protect);
router.post('/check-in', checkIn);
router.post('/mark', requireAdmin, markAttendance);
router.patch('/:id/waive', requireAdmin, toggleWaiveDeduction);
router.get('/', getAttendance);

module.exports = router;
