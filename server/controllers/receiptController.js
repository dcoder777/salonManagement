const Receipt = require('../models/Receipt');
const Service = require('../models/Service');
const User = require('../models/User');
const Counter = require('../models/Counter');
const { getCurrentMonthString, getMonthBounds } = require('../utils/dateUtils');

const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

// POST /api/receipts
exports.createReceipt = async (req, res) => {
  try {
    const { clientName, clientPhone, items, discountType, discountValue, taxPercent } = req.body;

    if (!clientName || !clientName.trim()) {
      return res.status(400).json({ message: 'Client name is required' });
    }
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'At least one service item is required' });
    }

    const processedItems = [];
    const staffCodeSet = new Set();
    let subtotal = 0;
    let totalCommission = 0;

    for (const rawItem of items) {
      const service = await Service.findById(rawItem.serviceId);
      if (!service) {
        return res.status(404).json({ message: 'Selected service not found' });
      }
      if (!service.isActive) {
        return res.status(400).json({ message: `Service "${service.name}" is currently inactive` });
      }

      const staffId = rawItem.staffId || req.user._id;
      const staff = await User.findById(staffId);
      if (!staff || staff.status === 'terminated') {
        return res.status(400).json({ message: 'Selected staff member is invalid or terminated' });
      }

      const quantity = Math.max(1, parseInt(rawItem.quantity, 10) || 1);
      const price = service.price;
      const commissionPercent = service.commissionPercent;
      const commissionAmount = round2(price * quantity * (commissionPercent / 100));
      const staffCode = staff.staffCode || 'ADMIN';

      staffCodeSet.add(staffCode);
      subtotal += price * quantity;
      totalCommission += commissionAmount;

      processedItems.push({
        serviceId: service._id,
        serviceName: service.name,
        category: service.category,
        price,
        quantity,
        staffId: staff._id,
        staffCode,
        staffName: staff.name,
        commissionPercent,
        commissionAmount,
      });
    }

    subtotal = round2(subtotal);
    totalCommission = round2(totalCommission);

    let discount = 0;
    const discVal = Math.max(0, Number(discountValue) || 0);
    if (discountType === 'percent') {
      discount = round2((subtotal * Math.min(100, discVal)) / 100);
    } else {
      discount = round2(Math.min(subtotal, discVal));
    }

    const taxableAmount = Math.max(0, subtotal - discount);
    const appliedTaxPercent = Math.max(0, Number(taxPercent) || 0);
    const tax = round2((taxableAmount * appliedTaxPercent) / 100);
    const finalTotal = round2(taxableAmount + tax);

    const now = new Date();
    const ym = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}`;
    const seq = await Counter.getNextSeq(`receipt_${ym}`);
    const receiptNumber = `RCP-${ym}-${String(seq).padStart(4, '0')}`;

    const receipt = await Receipt.create({
      receiptNumber,
      clientName: clientName.trim(),
      clientPhone: (clientPhone || '').trim(),
      items: processedItems,
      staffCodes: Array.from(staffCodeSet),
      subtotal,
      discount,
      tax,
      taxPercent: appliedTaxPercent,
      finalTotal,
      totalCommission,
      createdBy: req.user._id,
    });

    res.status(201).json(receipt);
  } catch (error) {
    res.status(500).json({ message: 'Failed to create receipt', error: error.message });
  }
};

// GET /api/receipts
exports.getReceipts = async (req, res) => {
  try {
    const { month, date, staffId, search } = req.query;
    const filter = {};

    if (date) {
      const [y, m, d] = date.split('-').map(Number);
      filter.createdAt = {
        $gte: new Date(y, m - 1, d, 0, 0, 0, 0),
        $lte: new Date(y, m - 1, d, 23, 59, 59, 999),
      };
    } else if (month) {
      const { startDate, endDate } = getMonthBounds(month);
      filter.createdAt = { $gte: startDate, $lte: endDate };
    }

    if (req.user.role === 'staff') {
      filter.$or = [
        { createdBy: req.user._id },
        { 'items.staffId': req.user._id },
      ];
    } else if (staffId) {
      filter['items.staffId'] = staffId;
    }

    if (search && search.trim()) {
      const regex = { $regex: search.trim(), $options: 'i' };
      const searchConditions = [
        { receiptNumber: regex },
        { clientName: regex },
        { clientPhone: regex },
        { staffCodes: regex },
      ];
      if (filter.$or) {
        filter.$and = [{ $or: filter.$or }, { $or: searchConditions }];
        delete filter.$or;
      } else {
        filter.$or = searchConditions;
      }
    }

    const receipts = await Receipt.find(filter)
      .populate('createdBy', 'name staffCode role')
      .sort({ createdAt: -1 })
      .limit(200);

    res.json(receipts);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch receipts', error: error.message });
  }
};

// GET /api/receipts/:id
exports.getReceiptById = async (req, res) => {
  try {
    const receipt = await Receipt.findById(req.params.id).populate(
      'createdBy',
      'name staffCode role'
    );
    if (!receipt) {
      return res.status(404).json({ message: 'Receipt not found' });
    }
    res.json(receipt);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch receipt', error: error.message });
  }
};
