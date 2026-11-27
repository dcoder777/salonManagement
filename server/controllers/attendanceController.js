const Attendance = require('../models/Attendance');
const User = require('../models/User');
const { getTodayDateString, getCurrentMonthString, getMonthBounds } = require('../utils/dateUtils');

// POST /api/attendance/check-in (Staff)
exports.checkIn = async (req, res) => {
  try {
    const today = getTodayDateString();
    const existing = await Attendance.findOne({ staffId: req.user._id, date: today });

    if (existing) {
      return res.status(400).json({
        message: `Attendance already marked for today (${today}) as "${existing.status}"`,
      });
    }

    const record = await Attendance.create({
      staffId: req.user._id,
      date: today,
      status: 'present',
      waiveDeduction: false,
      checkInTime: new Date(),
      markedBy: req.user._id,
    });

    res.status(201).json(record);
  } catch (error) {
    res.status(500).json({ message: 'Check-in failed', error: error.message });
  }
};

// POST /api/attendance/mark (Admin)
exports.markAttendance = async (req, res) => {
  try {
    const { staffId, date, status, waiveDeduction } = req.body;
    if (!staffId || !date || !status) {
      return res.status(400).json({ message: 'staffId, date, and status are required' });
    }

    const staff = await User.findOne({ _id: staffId, role: 'staff' });
    if (!staff) {
      return res.status(404).json({ message: 'Staff member not found' });
    }

    const update = {
      status,
      markedBy: req.user._id,
    };

    if (status === 'present') {
      update.checkInTime = new Date();
      update.waiveDeduction = false;
    } else if (status === 'leave') {
      update.waiveDeduction = false;
    } else if (waiveDeduction !== undefined) {
      update.waiveDeduction = Boolean(waiveDeduction);
    }

    const record = await Attendance.findOneAndUpdate(
      { staffId, date },
      { $set: update },
      { new: true, upsert: true, runValidators: true }
    ).populate('staffId', 'name staffCode specialty');

    res.json(record);
  } catch (error) {
    res.status(500).json({ message: 'Failed to mark attendance', error: error.message });
  }
};

// PATCH /api/attendance/:id/waive (Admin)
exports.toggleWaiveDeduction = async (req, res) => {
  try {
    const record = await Attendance.findById(req.params.id);
    if (!record) {
      return res.status(404).json({ message: 'Attendance record not found' });
    }

    if (!['absent', 'half-day'].includes(record.status)) {
      return res.status(400).json({
        message: 'Deduction waiver only applies to absent or half-day records',
      });
    }

    record.waiveDeduction =
      req.body.waiveDeduction !== undefined
        ? Boolean(req.body.waiveDeduction)
        : !record.waiveDeduction;

    await record.save();
    await record.populate('staffId', 'name staffCode specialty');
    res.json(record);
  } catch (error) {
    res.status(500).json({ message: 'Failed to update waiver status', error: error.message });
  }
};

// GET /api/attendance
exports.getAttendance = async (req, res) => {
  try {
    const month = req.query.month || getCurrentMonthString();
    const { startDateStr, endDateStr } = getMonthBounds(month);

    const filter = {
      date: { $gte: startDateStr, $lte: endDateStr },
    };

    if (req.user.role === 'staff') {
      filter.staffId = req.user._id;
    } else if (req.query.staffId) {
      filter.staffId = req.query.staffId;
    }

    const records = await Attendance.find(filter)
      .populate('staffId', 'name staffCode specialty status')
      .sort({ date: -1, createdAt: -1 });

    res.json(records);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch attendance', error: error.message });
  }
};
