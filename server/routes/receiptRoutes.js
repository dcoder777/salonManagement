const express = require('express');
const router = express.Router();
const {
  createReceipt,
  getReceipts,
  getReceiptById,
} = require('../controllers/receiptController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.post('/', createReceipt);
router.get('/', getReceipts);
router.get('/:id', getReceiptById);

module.exports = router;
