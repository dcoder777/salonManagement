const express = require('express');
const router = express.Router();
const {
  getAdminDashboard,
  getPayrollSummary,
  getStaffSummary,
} = require('../controllers/analyticsController');
const { protect, requireAdmin } = require('../middleware/auth');

router.use(protect);
router.get('/dashboard', requireAdmin, getAdminDashboard);
router.get('/payroll', requireAdmin, getPayrollSummary);
router.get('/my-summary', getStaffSummary);

module.exports = router;
