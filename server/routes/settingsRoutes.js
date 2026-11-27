const express = require('express');
const router = express.Router();
const { getSettings, updateSettings } = require('../controllers/settingsController');
const { protect, requireAdmin } = require('../middleware/auth');

router.use(protect);
router.get('/', getSettings);
router.put('/', requireAdmin, updateSettings);

module.exports = router;
