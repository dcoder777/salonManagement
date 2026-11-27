require('dotenv').config();
const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');
const User = require('./models/User');
const Service = require('./models/Service');
const Attendance = require('./models/Attendance');
const LeaveRequest = require('./models/LeaveRequest');
const Receipt = require('./models/Receipt');
const SalonSettings = require('./models/SalonSettings');
const Counter = require('./models/Counter');
const { generateDummyQrDataUrl } = require('./utils/qrGenerator');
const { getCurrentMonthString, getTodayDateString } = require('./utils/dateUtils');

async function seed() {
  await connectDB();

  await Promise.all([
    User.deleteMany({}),
    Service.deleteMany({}),
    Attendance.deleteMany({}),
    LeaveRequest.deleteMany({}),
    Receipt.deleteMany({}),
    SalonSettings.deleteMany({}),
    Counter.deleteMany({}),
  ]);

  const adminPass = await bcrypt.hash('admin123', 10);
  const staffPass = await bcrypt.hash('staff123', 10);

  const admin = await User.create({
    name: 'Ananya Verma',
    email: 'admin@aurasalon.in',
    passwordHash: adminPass,
    role: 'admin',
    phone: '+91 98201 11000',
    specialty: 'Salon Director',
    baseSalary: 0,
    status: 'active',
  });

  const staffData = [
    {
      name: 'Riya Sharma',
      email: 'riya@aurasalon.in',
      staffCode: 'STF-001',
      phone: '+91 98201 22334',
      specialty: 'Senior Hair Stylist',
      baseSalary: 28000,
      status: 'active',
    },
    {
      name: 'Kabir Mehta',
      email: 'kabir@aurasalon.in',
      staffCode: 'STF-002',
      phone: '+91 98201 44556',
      specialty: 'Skin & Aesthetics Specialist',
      baseSalary: 25000,
      status: 'active',
    },
    {
      name: 'Meera Nair',
      email: 'meera@aurasalon.in',
      staffCode: 'STF-003',
      phone: '+91 98201 66778',
      specialty: 'Bridal & Makeup Artist',
      baseSalary: 32000,
      status: 'active',
    },
    {
      name: 'Arjun Patel',
      email: 'arjun@aurasalon.in',
      staffCode: 'STF-004',
      phone: '+91 98201 88990',
      specialty: 'Nail & Spa Therapist',
      baseSalary: 22000,
      status: 'active',
    },
    {
      name: 'Neha Kapoor',
      email: 'neha@aurasalon.in',
      staffCode: 'STF-005',
      phone: '+91 98201 99001',
      specialty: 'Junior Stylist',
      baseSalary: 18000,
      status: 'terminated',
      terminatedAt: new Date(Date.now() - 15 * 86400000),
    },
  ];

  const staffDocs = await User.insertMany(
    staffData.map((s) => ({ ...s, passwordHash: staffPass, role: 'staff' }))
  );

  await Counter.create({ _id: 'staffCode', seq: 5 });

  const services = await Service.insertMany([
    { name: 'Signature Haircut & Blowdry', category: 'Hair', price: 850, durationMinutes: 45, commissionPercent: 15, isActive: true },
    { name: 'Keratin Smoothness Therapy', category: 'Hair', price: 4500, durationMinutes: 150, commissionPercent: 18, isActive: true },
    { name: 'Balayage & Global Color', category: 'Hair', price: 5200, durationMinutes: 180, commissionPercent: 20, isActive: true },
    { name: 'Hydra-Glow Facial', category: 'Skin', price: 2400, durationMinutes: 60, commissionPercent: 16, isActive: true },
    { name: 'De-Tan & Brightening Cleanup', category: 'Skin', price: 1100, durationMinutes: 40, commissionPercent: 14, isActive: true },
    { name: 'Gel Nail Extensions & Art', category: 'Nails', price: 1800, durationMinutes: 75, commissionPercent: 20, isActive: true },
    { name: 'Luxury Spa Pedicure', category: 'Nails', price: 1200, durationMinutes: 50, commissionPercent: 15, isActive: true },
    { name: 'Aromatherapy Full Body Spa', category: 'Spa', price: 3200, durationMinutes: 90, commissionPercent: 18, isActive: true },
    { name: 'HD Bridal Makeup Package', category: 'Bridal', price: 15000, durationMinutes: 180, commissionPercent: 22, isActive: true },
    { name: 'Party Makeup & Draping', category: 'Bridal', price: 4500, durationMinutes: 90, commissionPercent: 18, isActive: true },
  ]);

  await SalonSettings.create({
    salonName: 'Aura Luxe Salon & Studio',
    address: '42 Linking Road, Bandra West, Mumbai - 400050',
    phone: '+91 22 2640 8899',
    currencySymbol: '₹',
    defaultTaxPercent: 5,
    staticQrImage: generateDummyQrDataUrl(),
  });

  const monthStr = getCurrentMonthString();
  const todayStr = getTodayDateString();
  const todayDay = Number(todayStr.split('-')[2]);

  const attendanceDocs = [];
  for (let d = 1; d < Math.min(todayDay, 25); d++) {
    const dateStr = `${monthStr}-${String(d).padStart(2, '0')}`;
    staffDocs.slice(0, 4).forEach((st, idx) => {
      let status = 'present';
      let waiveDeduction = false;
      if (d === 5 && idx === 1) {
        status = 'absent';
        waiveDeduction = true;
      } else if (d === 9 && idx === 3) {
        status = 'absent';
        waiveDeduction = false;
      } else if (d === 12 && idx === 0) {
        status = 'half-day';
        waiveDeduction = false;
      }
      attendanceDocs.push({
        staffId: st._id,
        date: dateStr,
        status,
        waiveDeduction,
        checkInTime: status === 'present' || status === 'half-day' ? new Date(`${dateStr}T10:05:00`) : null,
        markedBy: admin._id,
      });
    });
  }
  if (attendanceDocs.length > 0) {
    await Attendance.insertMany(attendanceDocs);
  }

  await LeaveRequest.insertMany([
    {
      staffId: staffDocs[0]._id,
      startDate: `${monthStr}-28`,
      endDate: `${monthStr}-29`,
      leaveType: 'Casual Leave',
      reason: 'Family wedding out of station',
      status: 'pending',
    },
    {
      staffId: staffDocs[2]._id,
      startDate: `${monthStr}-26`,
      endDate: `${monthStr}-26`,
      leaveType: 'Sick Leave',
      reason: 'Doctor appointment',
      status: 'pending',
    },
  ]);

  const compactMonth = monthStr.replace('-', '');
  const sampleReceipts = [
    {
      receiptNumber: `RCP-${compactMonth}-0001`,
      clientName: 'Priya Malhotra',
      clientPhone: '9820011223',
      items: [
        {
          serviceId: services[0]._id,
          serviceName: services[0].name,
          price: services[0].price,
          quantity: 1,
          staffId: staffDocs[0]._id,
          staffCode: staffDocs[0].staffCode,
          commissionPercent: services[0].commissionPercent,
          commissionAmount: Math.round(services[0].price * (services[0].commissionPercent / 100) * 100) / 100,
        },
        {
          serviceId: services[3]._id,
          serviceName: services[3].name,
          price: services[3].price,
          quantity: 1,
          staffId: staffDocs[1]._id,
          staffCode: staffDocs[1].staffCode,
          commissionPercent: services[3].commissionPercent,
          commissionAmount: Math.round(services[3].price * (services[3].commissionPercent / 100) * 100) / 100,
        },
      ],
      staffCodes: ['STF-001', 'STF-002'],
      subtotal: 3250,
      discount: 250,
      tax: 150,
      finalTotal: 3150,
      totalCommission: 511.5,
      createdBy: admin._id,
      createdAt: new Date(`${todayStr}T11:30:00`),
    },
    {
      receiptNumber: `RCP-${compactMonth}-0002`,
      clientName: 'Sneha Joshi',
      clientPhone: '9811122334',
      items: [
        {
          serviceId: services[8]._id,
          serviceName: services[8].name,
          price: services[8].price,
          quantity: 1,
          staffId: staffDocs[2]._id,
          staffCode: staffDocs[2].staffCode,
          commissionPercent: services[8].commissionPercent,
          commissionAmount: Math.round(services[8].price * (services[8].commissionPercent / 100) * 100) / 100,
        },
      ],
      staffCodes: ['STF-003'],
      subtotal: 15000,
      discount: 0,
      tax: 750,
      finalTotal: 15750,
      totalCommission: 3300,
      createdBy: staffDocs[2]._id,
      createdAt: new Date(`${monthStr}-05T14:15:00`),
    },
  ];
  await Receipt.insertMany(sampleReceipts);
  await Counter.create({ _id: `receipt-${compactMonth}`, seq: 2 });

  console.log('Seed completed successfully.');
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
