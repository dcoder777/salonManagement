const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Counter = require('../models/Counter');
const Attendance = require('../models/Attendance');
const { getCurrentMonthString, getMonthBounds } = require('../utils/dateUtils');

// GET /api/staff
exports.getAllStaff = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = { role: 'staff' };
    if (status && ['active', 'terminated'].includes(status)) {
      filter.status = status;
    }

    const staffList = await User.find(filter)
      .select('-passwordHash')
      .sort({ staffCode: 1 });

    // Attach current month attendance summary
    const month = req.query.month || getCurrentMonthString();
    const { startDateStr, endDateStr } = getMonthBounds(month);
    const attendanceRecords = await Attendance.find({
      date: { $gte: startDateStr, $lte: endDateStr },
    });

    const summaryByStaff = {};
    for (const rec of attendanceRecords) {
      const key = String(rec.staffId);
      if (!summaryByStaff[key]) {
        summaryByStaff[key] = { present: 0, absent: 0, halfDay: 0, leave: 0 };
      }
      if (rec.status === 'present') summaryByStaff[key].present += 1;
      else if (rec.status === 'absent') summaryByStaff[key].absent += 1;
      else if (rec.status === 'half-day') summaryByStaff[key].halfDay += 1;
      else if (rec.status === 'leave') summaryByStaff[key].leave += 1;
    }

    const data = staffList.map((s) => ({
      ...s.toObject(),
      attendanceSummary: summaryByStaff[String(s._id)] || {
        present: 0,
        absent: 0,
        halfDay: 0,
        leave: 0,
      },
    }));

    res.json(data);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch staff', error: error.message });
  }
};

// POST /api/staff
exports.createStaff = async (req, res) => {
  try {
    const { name, email, password, phone, specialty, baseSalary } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ message: 'A user with this email already exists' });
    }

    const seq = await Counter.getNextSeq('staffCode');
    const staffCode = `STF-${String(seq).padStart(3, '0')}`;
    const passwordHash = await bcrypt.hash(password, 10);

    const staff = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      passwordHash,
      role: 'staff',
      staffCode,
      phone: phone || '',
      specialty: specialty || '',
      baseSalary: Number(baseSalary) || 0,
      status: 'active',
      joinedAt: new Date(),
    });

    const result = staff.toObject();
    delete result.passwordHash;
    res.status(201).json(result);
  } catch (error) {
    res.status(500).json({ message: 'Failed to register staff', error: error.message });
  }
};

// PUT /api/staff/:id
exports.updateStaff = async (req, res) => {
  try {
    const { name, email, phone, specialty, baseSalary, password } = req.body;
    const staff = await User.findOne({ _id: req.params.id, role: 'staff' });
    if (!staff) {
      return res.status(404).json({ message: 'Staff member not found' });
    }

    if (email && email.toLowerCase().trim() !== staff.email) {
      const dup = await User.findOne({ email: email.toLowerCase().trim() });
      if (dup) {
        return res.status(409).json({ message: 'Email is already in use' });
      }
      staff.email = email.toLowerCase().trim();
    }

    if (name !== undefined) staff.name = name.trim();
    if (phone !== undefined) staff.phone = phone.trim();
    if (specialty !== undefined) staff.specialty = specialty.trim();
    if (baseSalary !== undefined) staff.baseSalary = Math.max(0, Number(baseSalary) || 0);
    if (password && password.trim().length >= 6) {
      staff.passwordHash = await bcrypt.hash(password.trim(), 10);
    }

    await staff.save();
    const result = staff.toObject();
    delete result.passwordHash;
    res.json(result);
  } catch (error) {
    res.status(500).json({ message: 'Failed to update staff', error: error.message });
  }
};

// PATCH /api/staff/:id/terminate
exports.terminateStaff = async (req, res) => {
  try {
    const staff = await User.findOne({ _id: req.params.id, role: 'staff' });
    if (!staff) {
      return res.status(404).json({ message: 'Staff member not found' });
    }
    if (staff.status === 'terminated') {
      return res.status(400).json({ message: 'Staff member is already terminated' });
    }

    staff.status = 'terminated';
    staff.terminatedAt = new Date();
    await staff.save();

    const result = staff.toObject();
    delete result.passwordHash;
    res.json({ message: `${staff.name} (${staff.staffCode}) has been terminated`, staff: result });
  } catch (error) {
    res.status(500).json({ message: 'Failed to terminate staff', error: error.message });
  }
};
