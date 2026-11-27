const User = require('../models/User');
const Receipt = require('../models/Receipt');
const Attendance = require('../models/Attendance');
const LeaveRequest = require('../models/LeaveRequest');
const { getTodayDateString, getCurrentMonthString, getMonthBounds } = require('../utils/dateUtils');
const { calculateMonthlyPayroll } = require('../utils/salaryCalculator');

const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

// GET /api/analytics/dashboard?month=YYYY-MM (Admin)
exports.getAdminDashboard = async (req, res) => {
  try {
    const month = req.query.month || getCurrentMonthString();
    const { daysInMonth, startDateStr, endDateStr, startDate, endDate } = getMonthBounds(month);
    const todayStr = getTodayDateString();
    const [ty, tm, td] = todayStr.split('-').map(Number);
    const todayStart = new Date(ty, tm - 1, td, 0, 0, 0, 0);
    const todayEnd = new Date(ty, tm - 1, td, 23, 59, 59, 999);

    const [
      monthReceipts,
      todayReceipts,
      allStaff,
      monthAttendance,
      pendingLeavesCount,
    ] = await Promise.all([
      Receipt.find({ createdAt: { $gte: startDate, $lte: endDate } }),
      Receipt.find({ createdAt: { $gte: todayStart, $lte: todayEnd } }),
      User.find({ role: 'staff' }).select('-passwordHash').sort({ staffCode: 1 }),
      Attendance.find({ date: { $gte: startDateStr, $lte: endDateStr } }),
      LeaveRequest.countDocuments({ status: 'pending' }),
    ]);

    const activeStaffCount = allStaff.filter((s) => s.status === 'active').length;
    const todayRevenue = round2(todayReceipts.reduce((sum, r) => sum + r.finalTotal, 0));

    let grossServiceRevenue = 0;
    let totalDiscounts = 0;
    let totalTax = 0;
    let monthFinalRevenue = 0;
    let totalServicesCompleted = 0;

    // Daily trend map
    const dailyMap = {};
    for (let d = 1; d <= daysInMonth; d++) {
      const dayKey = `${month}-${String(d).padStart(2, '0')}`;
      dailyMap[dayKey] = { date: dayKey, day: String(d), revenue: 0, receipts: 0 };
    }

    const categoryMap = {};
    const serviceMap = {};

    for (const r of monthReceipts) {
      grossServiceRevenue += r.subtotal;
      totalDiscounts += r.discount;
      totalTax += r.tax;
      monthFinalRevenue += r.finalTotal;

      const created = new Date(r.createdAt);
      const dayKey = `${created.getFullYear()}-${String(created.getMonth() + 1).padStart(2, '0')}-${String(
        created.getDate()
      ).padStart(2, '0')}`;
      if (dailyMap[dayKey]) {
        dailyMap[dayKey].revenue = round2(dailyMap[dayKey].revenue + r.finalTotal);
        dailyMap[dayKey].receipts += 1;
      }

      for (const item of r.items) {
        totalServicesCompleted += item.quantity;
        const itemRev = item.price * item.quantity;

        const cat = item.category || 'General';
        if (!categoryMap[cat]) categoryMap[cat] = { category: cat, revenue: 0, count: 0 };
        categoryMap[cat].revenue = round2(categoryMap[cat].revenue + itemRev);
        categoryMap[cat].count += item.quantity;

        if (!serviceMap[item.serviceName]) {
          serviceMap[item.serviceName] = { name: item.serviceName, revenue: 0, count: 0 };
        }
        serviceMap[item.serviceName].revenue = round2(serviceMap[item.serviceName].revenue + itemRev);
        serviceMap[item.serviceName].count += item.quantity;
      }
    }

    // Payroll for active staff + any terminated staff with activity in this month
    const activeIdsWithActivity = new Set([
      ...monthAttendance.map((a) => String(a.staffId)),
      ...monthReceipts.flatMap((r) => r.items.map((i) => String(i.staffId))),
    ]);

    const payrollStaff = allStaff.filter(
      (s) => s.status === 'active' || activeIdsWithActivity.has(String(s._id))
    );

    const payroll = calculateMonthlyPayroll({
      staffList: payrollStaff,
      attendanceRecords: monthAttendance,
      receipts: monthReceipts,
      month,
    });

    const totalNetBaseSalaries = round2(payroll.reduce((sum, p) => sum + p.netBaseSalary, 0));
    const totalCommissionsPayable = round2(payroll.reduce((sum, p) => sum + p.earnedCommission, 0));

    grossServiceRevenue = round2(grossServiceRevenue);
    totalDiscounts = round2(totalDiscounts);
    totalTax = round2(totalTax);
    monthFinalRevenue = round2(monthFinalRevenue);

    const netSalonProfit = round2(
      grossServiceRevenue - totalDiscounts - totalNetBaseSalaries - totalCommissionsPayable
    );

    const topServices = Object.values(serviceMap)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 7);

    const categoryBreakdown = Object.values(categoryMap).sort((a, b) => b.revenue - a.revenue);

    const staffLeaderboard = [...payroll]
      .sort((a, b) => b.revenueGenerated - a.revenueGenerated)
      .map((p) => ({
        staffId: p.staffId,
        staffCode: p.staffCode,
        name: p.name,
        servicesCount: p.servicesCount,
        revenueGenerated: p.revenueGenerated,
        earnedCommission: p.earnedCommission,
      }));

    res.json({
      month,
      kpis: {
        todayRevenue,
        monthGrossRevenue: grossServiceRevenue,
        monthFinalRevenue,
        totalServicesCompleted,
        activeStaffCount,
        pendingLeaveRequests: pendingLeavesCount,
        totalCommissionsPayable,
      },
      calculator: {
        grossServiceRevenue,
        totalDiscounts,
        totalTax,
        monthFinalRevenue,
        totalNetBaseSalaries,
        totalCommissionsPayable,
        netSalonProfit,
      },
      dailyTrend: Object.values(dailyMap),
      categoryBreakdown,
      topServices,
      staffLeaderboard,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load admin dashboard', error: error.message });
  }
};

// GET /api/analytics/payroll?month=YYYY-MM (Admin)
exports.getPayrollSummary = async (req, res) => {
  try {
    const month = req.query.month || getCurrentMonthString();
    const { startDateStr, endDateStr, startDate, endDate } = getMonthBounds(month);

    const [allStaff, monthAttendance, monthReceipts] = await Promise.all([
      User.find({ role: 'staff' }).select('-passwordHash').sort({ staffCode: 1 }),
      Attendance.find({ date: { $gte: startDateStr, $lte: endDateStr } }),
      Receipt.find({ createdAt: { $gte: startDate, $lte: endDate } }),
    ]);

    const activeIdsWithActivity = new Set([
      ...monthAttendance.map((a) => String(a.staffId)),
      ...monthReceipts.flatMap((r) => r.items.map((i) => String(i.staffId))),
    ]);

    const payrollStaff = allStaff.filter(
      (s) => s.status === 'active' || activeIdsWithActivity.has(String(s._id))
    );

    const payroll = calculateMonthlyPayroll({
      staffList: payrollStaff,
      attendanceRecords: monthAttendance,
      receipts: monthReceipts,
      month,
    });

    res.json({ month, payroll });
  } catch (error) {
    res.status(500).json({ message: 'Failed to calculate payroll', error: error.message });
  }
};

// GET /api/analytics/my-summary?month=YYYY-MM (Staff)
exports.getStaffSummary = async (req, res) => {
  try {
    const month = req.query.month || getCurrentMonthString();
    const { startDateStr, endDateStr, startDate, endDate } = getMonthBounds(month);

    const [attendanceRecords, receipts] = await Promise.all([
      Attendance.find({
        staffId: req.user._id,
        date: { $gte: startDateStr, $lte: endDateStr },
      }).sort({ date: -1 }),
      Receipt.find({
        createdAt: { $gte: startDate, $lte: endDate },
        'items.staffId': req.user._id,
      }).sort({ createdAt: -1 }),
    ]);

    const [summary] = calculateMonthlyPayroll({
      staffList: [req.user],
      attendanceRecords,
      receipts,
      month,
    });

    // Extract itemized service history performed by this staff member
    const serviceHistory = [];
    for (const r of receipts) {
      for (const item of r.items) {
        if (String(item.staffId) === String(req.user._id)) {
          serviceHistory.push({
            receiptId: r._id,
            receiptNumber: r.receiptNumber,
            clientName: r.clientName,
            date: r.createdAt,
            serviceName: item.serviceName,
            quantity: item.quantity,
            price: item.price,
            commissionPercent: item.commissionPercent,
            commissionAmount: item.commissionAmount,
          });
        }
      }
    }

    res.json({
      month,
      summary,
      attendanceRecords,
      serviceHistory,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load staff summary', error: error.message });
  }
};
