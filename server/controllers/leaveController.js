const LeaveRequest = require('../models/LeaveRequest');
const Attendance = require('../models/Attendance');
const { getDatesInRange } = require('../utils/dateUtils');

// POST /api/leaves (Staff)
exports.applyLeave = async (req, res) => {
  try {
    const { startDate, endDate, leaveType, reason } = req.body;
    if (!startDate || !endDate || !leaveType || !reason) {
      return res.status(400).json({ message: 'All leave fields are required' });
    }
    if (startDate > endDate) {
      return res.status(400).json({ message: 'Start date cannot be after end date' });
    }

    const leave = await LeaveRequest.create({
      staffId: req.user._id,
      startDate,
      endDate,
      leaveType: leaveType.trim(),
      reason: reason.trim(),
      status: 'pending',
    });

    await leave.populate('staffId', 'name staffCode specialty');
    res.status(201).json(leave);
  } catch (error) {
    res.status(500).json({ message: 'Failed to submit leave request', error: error.message });
  }
};

// GET /api/leaves
exports.getLeaves = async (req, res) => {
  try {
    const filter = {};
    if (req.user.role === 'staff') {
      filter.staffId = req.user._id;
    } else if (req.query.status) {
      filter.status = req.query.status;
    }

    const leaves = await LeaveRequest.find(filter)
      .populate('staffId', 'name staffCode specialty status')
      .populate('reviewedBy', 'name')
      .sort({ createdAt: -1 });

    res.json(leaves);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch leave requests', error: error.message });
  }
};

// PATCH /api/leaves/:id/review (Admin)
exports.reviewLeave = async (req, res) => {
  try {
    const { status } = req.body;
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Status must be approved or rejected' });
    }

    const leave = await LeaveRequest.findById(req.params.id);
    if (!leave) {
      return res.status(404).json({ message: 'Leave request not found' });
    }

    leave.status = status;
    leave.reviewedBy = req.user._id;
    await leave.save();

    // If approved, automatically mark each date in range as 'leave' in Attendance
    if (status === 'approved') {
      const dates = getDatesInRange(leave.startDate, leave.endDate);
      for (const date of dates) {
        await Attendance.findOneAndUpdate(
          { staffId: leave.staffId, date },
          {
            $set: {
              status: 'leave',
              waiveDeduction: false,
              markedBy: req.user._id,
            },
          },
          { upsert: true, new: true }
        );
      }
    }

    await leave.populate('staffId', 'name staffCode specialty');
    await leave.populate('reviewedBy', 'name');
    res.json(leave);
  } catch (error) {
    res.status(500).json({ message: 'Failed to review leave request', error: error.message });
  }
};
