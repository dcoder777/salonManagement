const { getMonthBounds } = require('./dateUtils');

/**
 * Computes monthly salary, attendance breakdown, and commissions for a list of staff members.
 */
function calculateMonthlyPayroll({ staffList, attendanceRecords, receipts, month }) {
  const { daysInMonth } = getMonthBounds(month);

  // Group attendance by staffId
  const attendanceByStaff = new Map();
  for (const record of attendanceRecords) {
    const key = String(record.staffId);
    if (!attendanceByStaff.has(key)) attendanceByStaff.set(key, []);
    attendanceByStaff.get(key).push(record);
  }

  // Group service items from receipts by staffId
  const commissionByStaff = new Map();
  const revenueByStaff = new Map();
  const servicesCountByStaff = new Map();

  for (const receipt of receipts) {
    for (const item of receipt.items) {
      const key = String(item.staffId);
      const itemRev = item.price * item.quantity;
      commissionByStaff.set(key, (commissionByStaff.get(key) || 0) + item.commissionAmount);
      revenueByStaff.set(key, (revenueByStaff.get(key) || 0) + itemRev);
      servicesCountByStaff.set(key, (servicesCountByStaff.get(key) || 0) + item.quantity);
    }
  }

  return staffList.map((staff) => {
    const key = String(staff._id);
    const records = attendanceByStaff.get(key) || [];

    let presentDays = 0;
    let leaveDays = 0;
    let unwaivedAbsentDays = 0;
    let waivedAbsentDays = 0;
    let unwaivedHalfDays = 0;
    let waivedHalfDays = 0;

    for (const rec of records) {
      if (rec.status === 'present') {
        presentDays += 1;
      } else if (rec.status === 'leave') {
        leaveDays += 1;
      } else if (rec.status === 'absent') {
        if (rec.waiveDeduction) waivedAbsentDays += 1;
        else unwaivedAbsentDays += 1;
      } else if (rec.status === 'half-day') {
        if (rec.waiveDeduction) waivedHalfDays += 1;
        else unwaivedHalfDays += 1;
      }
    }

    const baseSalary = Number(staff.baseSalary || 0);
    const dailyRate = daysInMonth > 0 ? baseSalary / daysInMonth : 0;
    const rawDeduction = unwaivedAbsentDays * dailyRate + unwaivedHalfDays * 0.5 * dailyRate;
    const absenceDeduction = Math.round(Math.min(baseSalary, rawDeduction) * 100) / 100;
    const netBaseSalary = Math.round(Math.max(0, baseSalary - absenceDeduction) * 100) / 100;

    const earnedCommission = Math.round((commissionByStaff.get(key) || 0) * 100) / 100;
    const revenueGenerated = Math.round((revenueByStaff.get(key) || 0) * 100) / 100;
    const servicesCount = servicesCountByStaff.get(key) || 0;
    const netPayableSalary = Math.round((netBaseSalary + earnedCommission) * 100) / 100;

    return {
      staffId: staff._id,
      staffCode: staff.staffCode,
      name: staff.name,
      email: staff.email,
      specialty: staff.specialty,
      status: staff.status,
      baseSalary,
      dailyRate: Math.round(dailyRate * 100) / 100,
      presentDays,
      leaveDays,
      unwaivedAbsences: unwaivedAbsentDays,
      waivedAbsences: waivedAbsentDays,
      unwaivedHalfDays,
      waivedHalfDays,
      absenceDeduction,
      netBaseSalary,
      earnedCommission,
      revenueGenerated,
      servicesCount,
      netPayableSalary,
    };
  });
}

module.exports = { calculateMonthlyPayroll };
