const express = require('express');
const router = express.Router();
const {
  getServices,
  createService,
  updateService,
  toggleService,
} = require('../controllers/serviceController');
const { protect, requireAdmin } = require('../middleware/auth');

router.use(protect);
router.get('/', getServices);
router.post('/', requireAdmin, createService);
router.put('/:id', requireAdmin, updateService);
router.patch('/:id/toggle', requireAdmin, toggleService);

module.exports = router;
