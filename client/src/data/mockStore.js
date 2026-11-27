import {
  getCurrentMonthString,
  getDatesInRange,
  getMonthBounds,
  getTodayDateString,
} from '../utils/dateUtils';
import { generateDummyQrDataUrl } from '../utils/qrGenerator';
import { calculateMonthlyPayroll } from '../utils/salaryCalculator';

const STORAGE_KEY = 'aura_salon_demo_v1';

function buildInitialState() {
  const monthStr = getCurrentMonthString();
  const todayStr = getTodayDateString();
  const todayDay = Number(todayStr.split('-')[2]);
  const compactMonth = monthStr.replace('-', '');

  const users = [
    {
      _id: 'usr-admin-1',
      name: 'Ananya Verma',
      email: 'admin@aurasalon.in',
      password: 'admin123',
      role: 'admin',
      staffCode: null,
      phone: '+91 98201 11000',
      specialty: 'Salon Director',
      baseSalary: 0,
      status: 'active',
      joinedAt: '2024-01-10T09:00:00.000Z',
      terminatedAt: null,
    },
    {
      _id: 'usr-stf-1',
      name: 'Riya Sharma',
      email: 'riya@aurasalon.in',
      password: 'staff123',
      role: 'staff',
      staffCode: 'STF-001',
      phone: '+91 98201 22334',
      specialty: 'Senior Hair Stylist',
      baseSalary: 28000,
      status: 'active',
      joinedAt: '2024-03-15T09:00:00.000Z',
      terminatedAt: null,
    },
    {
      _id: 'usr-stf-2',
      name: 'Kabir Mehta',
      email: 'kabir@aurasalon.in',
      password: 'staff123',
      role: 'staff',
      staffCode: 'STF-002',
      phone: '+91 98201 44556',
      specialty: 'Skin & Aesthetics Specialist',
      baseSalary: 25000,
      status: 'active',
      joinedAt: '2024-05-01T09:00:00.000Z',
      terminatedAt: null,
    },
    {
      _id: 'usr-stf-3',
      name: 'Meera Nair',
      email: 'meera@aurasalon.in',
      password: 'staff123',
      role: 'staff',
      staffCode: 'STF-003',
      phone: '+91 98201 66778',
      specialty: 'Bridal & Makeup Artist',
      baseSalary: 32000,
      status: 'active',
      joinedAt: '2024-06-20T09:00:00.000Z',
      terminatedAt: null,
    },
    {
      _id: 'usr-stf-4',
      name: 'Arjun Patel',
      email: 'arjun@aurasalon.in',
      password: 'staff123',
      role: 'staff',
      staffCode: 'STF-004',
      phone: '+91 98201 88990',
      specialty: 'Nail & Spa Therapist',
      baseSalary: 22000,
      status: 'active',
      joinedAt: '2024-08-05T09:00:00.000Z',
      terminatedAt: null,
    },
    {
      _id: 'usr-stf-5',
      name: 'Neha Kapoor',
      email: 'neha@aurasalon.in',
      password: 'staff123',
      role: 'staff',
      staffCode: 'STF-005',
      phone: '+91 98201 99001',
      specialty: 'Junior Stylist',
      baseSalary: 18000,
      status: 'terminated',
      joinedAt: '2024-04-01T09:00:00.000Z',
      terminatedAt: new Date(Date.now() - 12 * 86400000).toISOString(),
    },
  ];

  const services = [
    { _id: 'srv-1', name: 'Signature Haircut & Blowdry', category: 'Hair', price: 850, durationMinutes: 45, commissionPercent: 15, isActive: true },
    { _id: 'srv-2', name: 'Keratin Smoothness Therapy', category: 'Hair', price: 4500, durationMinutes: 150, commissionPercent: 18, isActive: true },
    { _id: 'srv-3', name: 'Balayage & Global Color', category: 'Hair', price: 5200, durationMinutes: 180, commissionPercent: 20, isActive: true },
    { _id: 'srv-4', name: 'Hydra-Glow Facial', category: 'Skin', price: 2400, durationMinutes: 60, commissionPercent: 16, isActive: true },
    { _id: 'srv-5', name: 'De-Tan & Brightening Cleanup', category: 'Skin', price: 1100, durationMinutes: 40, commissionPercent: 14, isActive: true },
    { _id: 'srv-6', name: 'Gel Nail Extensions & Art', category: 'Nails', price: 1800, durationMinutes: 75, commissionPercent: 20, isActive: true },
    { _id: 'srv-7', name: 'Luxury Spa Pedicure', category: 'Nails', price: 1200, durationMinutes: 50, commissionPercent: 15, isActive: true },
    { _id: 'srv-8', name: 'Aromatherapy Full Body Spa', category: 'Spa', price: 3200, durationMinutes: 90, commissionPercent: 18, isActive: true },
    { _id: 'srv-9', name: 'HD Bridal Makeup Package', category: 'Bridal', price: 15000, durationMinutes: 180, commissionPercent: 22, isActive: true },
    { _id: 'srv-10', name: 'Party Makeup & Draping', category: 'Bridal', price: 4500, durationMinutes: 90, commissionPercent: 18, isActive: true },
  ];

  const attendance = [];
  const activeStaff = users.filter((u) => u.role === 'staff' && u.status === 'active');
  const maxDay = Math.max(1, todayDay - 1);
  for (let d = 1; d <= Math.min(maxDay, 26); d++) {
    const dateStr = `${monthStr}-${String(d).padStart(2, '0')}`;
    activeStaff.forEach((st, idx) => {
      let status = 'present';
      let waiveDeduction = false;
      if (d === 4 && idx === 1) {
        status = 'absent';
        waiveDeduction = true;
      } else if (d === 8 && idx === 3) {
        status = 'absent';
        waiveDeduction = false;
      } else if (d === 11 && idx === 0) {
        status = 'half-day';
        waiveDeduction = false;
      } else if (d === 15 && idx === 2) {
        status = 'leave';
        waiveDeduction = false;
      }
      attendance.push({
        _id: `att-${st._id}-${dateStr}`,
        staffId: st._id,
        date: dateStr,
        status,
        waiveDeduction,
        checkInTime: status === 'present' || status === 'half-day' ? `${dateStr}T10:05:00.000Z` : null,
        markedBy: 'usr-admin-1',
      });
    });
  }

  const leaves = [
    {
      _id: 'lv-1',
      staffId: 'usr-stf-1',
      startDate: `${monthStr}-28`,
      endDate: `${monthStr}-29`,
      leaveType: 'Casual Leave',
      reason: 'Family wedding out of station',
      status: 'pending',
      reviewedBy: null,
      createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
    },
    {
      _id: 'lv-2',
      staffId: 'usr-stf-3',
      startDate: `${monthStr}-15`,
      endDate: `${monthStr}-15`,
      leaveType: 'Sick Leave',
      reason: 'Fever and rest advised',
      status: 'approved',
      reviewedBy: 'usr-admin-1',
      createdAt: new Date(Date.now() - 10 * 86400000).toISOString(),
    },
    {
      _id: 'lv-3',
      staffId: 'usr-stf-2',
      startDate: `${monthStr}-29`,
      endDate: `${monthStr}-30`,
      leaveType: 'Personal Leave',
      reason: 'Bank and passport appointment',
      status: 'pending',
      reviewedBy: null,
      createdAt: new Date(Date.now() - 86400000).toISOString(),
    },
  ];

  const mkItem = (srv, stf, qty = 1) => {
    const commissionAmount = Math.round(srv.price * qty * (srv.commissionPercent / 100) * 100) / 100;
    return {
      serviceId: srv._id,
      serviceName: srv.name,
      category: srv.category,
      price: srv.price,
      quantity: qty,
      staffId: stf._id,
      staffCode: stf.staffCode,
      staffName: stf.name,
      commissionPercent: srv.commissionPercent,
      commissionAmount,
    };
  };

  const makeReceipt = (seq, clientName, clientPhone, items, discount, taxRate, dateStr, createdBy) => {
    const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
    const taxable = Math.max(0, subtotal - discount);
    const tax = Math.round(taxable * (taxRate / 100) * 100) / 100;
    const finalTotal = Math.round((taxable + tax) * 100) / 100;
    const totalCommission = Math.round(items.reduce((s, i) => s + i.commissionAmount, 0) * 100) / 100;
    const staffCodes = [...new Set(items.map((i) => i.staffCode))];
    return {
      _id: `rcp-${seq}`,
      receiptNumber: `RCP-${compactMonth}-${String(seq).padStart(4, '0')}`,
      clientName,
      clientPhone,
      items,
      staffCodes,
      subtotal,
      discount,
      tax,
      finalTotal,
      totalCommission,
      createdBy,
      createdAt: `${dateStr}T13:20:00.000Z`,
    };
  };

  const day = (d) => `${monthStr}-${String(Math.min(d, todayDay)).padStart(2, '0')}`;

  const receipts = [
    makeReceipt(1, 'Priya Malhotra', '9820011223', [mkItem(services[0], users[1], 1), mkItem(services[3], users[2], 1)], 250, 5, day(2), 'usr-admin-1'),
    makeReceipt(2, 'Sneha Joshi', '9811122334', [mkItem(services[8], users[3], 1)], 0, 5, day(5), 'usr-stf-3'),
    makeReceipt(3, 'Aarav Khanna', '9876543210', [mkItem(services[1], users[1], 1), mkItem(services[7], users[4], 1)], 500, 5, day(9), 'usr-admin-1'),
    makeReceipt(4, 'Divya Menon', '9900112233', [mkItem(services[5], users[4], 1), mkItem(services[4], users[2], 1)], 0, 5, day(13), 'usr-stf-4'),
    makeReceipt(5, 'Kavita Deshmukh', '9833445566', [mkItem(services[2], users[1], 1), mkItem(services[6], users[4], 1)], 400, 5, day(18), 'usr-stf-1'),
    makeReceipt(6, 'Roshni Kapoor', '9822334455', [mkItem(services[9], users[3], 1), mkItem(services[3], users[2], 1)], 0, 5, todayStr, 'usr-admin-1'),
  ];

  const settings = {
    salonName: 'Aura Luxe Salon & Studio',
    address: '42 Linking Road, Bandra West, Mumbai - 400050',
    phone: '+91 22 2640 8899',
    currencySymbol: '₹',
    defaultTaxPercent: 5,
    staticQrImage: generateDummyQrDataUrl(),
  };

  return {
    users,
    services,
    attendance,
    leaves,
    receipts,
    settings,
    counters: {
      staffCode: 5,
      receipt: receipts.length,
    },
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore storage errors
  }
  const initial = buildInitialState();
  saveState(initial);
  return initial;
}

function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

export function resetDemoData() {
  const initial = buildInitialState();
  saveState(initial);
  return initial;
}

function sanitizeUser(u) {
  if (!u) return null;
  const { password: _p, ...rest } = u;
  return rest;
}

function populateAttendance(records, users) {
  const userMap = new Map(users.map((u) => [u._id, sanitizeUser(u)]));
  return records.map((r) => ({
    ...r,
    staff: userMap.get(r.staffId) || null,
  }));
}

function populateLeaves(leaves, users) {
  const userMap = new Map(users.map((u) => [u._id, sanitizeUser(u)]));
  return leaves.map((l) => ({
    ...l,
    staff: userMap.get(l.staffId) || null,
    reviewer: l.reviewedBy ? userMap.get(l.reviewedBy) || null : null,
  }));
}

export const mockStore = {
  async login({ identifier, password }) {
    const state = loadState();
    const key = (identifier || '').trim().toLowerCase();
    const user = state.users.find(
      (u) =>
        u.email.toLowerCase() === key ||
        (u.staffCode && u.staffCode.toLowerCase() === key)
    );
    if (!user || user.password !== password) {
      const err = new Error('Invalid email/staff code or password');
      err.status = 401;
      throw err;
    }
    if (user.status === 'terminated') {
      const err = new Error(
        'Your account has been terminated and access is blocked. Please contact the administrator.'
      );
      err.status = 403;
      throw err;
    }
    const token = `demo-token:${user._id}`;
    return { token, user: sanitizeUser(user) };
  },

  async getMe(currentUserId) {
    const state = loadState();
    const user = state.users.find((u) => u._id === currentUserId);
    if (!user) {
      const err = new Error('Session expired');
      err.status = 401;
      throw err;
    }
    if (user.status === 'terminated') {
      const err = new Error('Account terminated');
      err.status = 403;
      throw err;
    }
    return { user: sanitizeUser(user) };
  },

  async getStaff() {
    const state = loadState();
    const monthStr = getCurrentMonthString();
    const monthAtt = state.attendance.filter((a) => a.date.startsWith(monthStr));
    const staff = state.users
      .filter((u) => u.role === 'staff')
      .map((u) => {
        const recs = monthAtt.filter((a) => a.staffId === u._id);
        return {
          ...sanitizeUser(u),
          attendanceSummary: {
            present: recs.filter((r) => r.status === 'present').length,
            absent: recs.filter((r) => r.status === 'absent').length,
            halfDay: recs.filter((r) => r.status === 'half-day').length,
            leave: recs.filter((r) => r.status === 'leave').length,
          },
        };
      });
    return { staff };
  },

  async createStaff(payload) {
    const state = loadState();
    const email = payload.email.trim().toLowerCase();
    if (state.users.some((u) => u.email.toLowerCase() === email)) {
      const err = new Error('A user with this email already exists');
      err.status = 400;
      throw err;
    }
    state.counters.staffCode += 1;
    const staffCode = `STF-${String(state.counters.staffCode).padStart(3, '0')}`;
    const newStaff = {
      _id: `usr-stf-${Date.now()}`,
      name: payload.name.trim(),
      email,
      password: payload.password || 'staff123',
      role: 'staff',
      staffCode,
      phone: payload.phone || '',
      specialty: payload.specialty || 'Stylist',
      baseSalary: Number(payload.baseSalary || 0),
      status: 'active',
      joinedAt: new Date().toISOString(),
      terminatedAt: null,
    };
    state.users.push(newStaff);
    saveState(state);
    return { staff: sanitizeUser(newStaff) };
  },

  async updateStaff(id, payload) {
    const state = loadState();
    const idx = state.users.findIndex((u) => u._id === id && u.role === 'staff');
    if (idx === -1) throw new Error('Staff member not found');
    state.users[idx] = {
      ...state.users[idx],
      name: payload.name ?? state.users[idx].name,
      phone: payload.phone ?? state.users[idx].phone,
      specialty: payload.specialty ?? state.users[idx].specialty,
      baseSalary: payload.baseSalary !== undefined ? Number(payload.baseSalary) : state.users[idx].baseSalary,
    };
    saveState(state);
    return { staff: sanitizeUser(state.users[idx]) };
  },

  async terminateStaff(id) {
    const state = loadState();
    const idx = state.users.findIndex((u) => u._id === id && u.role === 'staff');
    if (idx === -1) throw new Error('Staff member not found');
    state.users[idx].status = 'terminated';
    state.users[idx].terminatedAt = new Date().toISOString();
    saveState(state);
    return { staff: sanitizeUser(state.users[idx]) };
  },

  async getServices() {
    const state = loadState();
    return { services: state.services };
  },

  async createService(payload) {
    const state = loadState();
    const srv = {
      _id: `srv-${Date.now()}`,
      name: payload.name.trim(),
      category: payload.category,
      price: Number(payload.price),
      durationMinutes: Number(payload.durationMinutes || 45),
      commissionPercent: Number(payload.commissionPercent),
      isActive: true,
    };
    state.services.unshift(srv);
    saveState(state);
    return { service: srv };
  },

  async updateService(id, payload) {
    const state = loadState();
    const idx = state.services.findIndex((s) => s._id === id);
    if (idx === -1) throw new Error('Service not found');
    state.services[idx] = {
      ...state.services[idx],
      name: payload.name ?? state.services[idx].name,
      category: payload.category ?? state.services[idx].category,
      price: payload.price !== undefined ? Number(payload.price) : state.services[idx].price,
      durationMinutes: payload.durationMinutes !== undefined ? Number(payload.durationMinutes) : state.services[idx].durationMinutes,
      commissionPercent: payload.commissionPercent !== undefined ? Number(payload.commissionPercent) : state.services[idx].commissionPercent,
    };
    saveState(state);
    return { service: state.services[idx] };
  },

  async toggleService(id) {
    const state = loadState();
    const idx = state.services.findIndex((s) => s._id === id);
    if (idx === -1) throw new Error('Service not found');
    state.services[idx].isActive = !state.services[idx].isActive;
    saveState(state);
    return { service: state.services[idx] };
  },

  async checkIn(staffId) {
    const state = loadState();
    const today = getTodayDateString();
    const existing = state.attendance.find((a) => a.staffId === staffId && a.date === today);
    if (existing) {
      const err = new Error(`Attendance already marked for today (${existing.status})`);
      err.status = 400;
      throw err;
    }
    const rec = {
      _id: `att-${staffId}-${today}`,
      staffId,
      date: today,
      status: 'present',
      waiveDeduction: false,
      checkInTime: new Date().toISOString(),
      markedBy: staffId,
    };
    state.attendance.push(rec);
    saveState(state);
    return { attendance: populateAttendance([rec], state.users)[0] };
  },

  async markAttendance({ staffId, date, status, waiveDeduction }, adminId) {
    const state = loadState();
    const idx = state.attendance.findIndex((a) => a.staffId === staffId && a.date === date);
    if (idx >= 0) {
      state.attendance[idx] = {
        ...state.attendance[idx],
        status,
        waiveDeduction: status === 'absent' || status === 'half-day' ? Boolean(waiveDeduction) : false,
        markedBy: adminId,
      };
      saveState(state);
      return { attendance: populateAttendance([state.attendance[idx]], state.users)[0] };
    }
    const rec = {
      _id: `att-${staffId}-${date}`,
      staffId,
      date,
      status,
      waiveDeduction: status === 'absent' || status === 'half-day' ? Boolean(waiveDeduction) : false,
      checkInTime: status === 'present' || status === 'half-day' ? new Date().toISOString() : null,
      markedBy: adminId,
    };
    state.attendance.push(rec);
    saveState(state);
    return { attendance: populateAttendance([rec], state.users)[0] };
  },

  async toggleWaiveDeduction(id) {
    const state = loadState();
    const idx = state.attendance.findIndex((a) => a._id === id);
    if (idx === -1) throw new Error('Attendance record not found');
    state.attendance[idx].waiveDeduction = !state.attendance[idx].waiveDeduction;
    saveState(state);
    return { attendance: populateAttendance([state.attendance[idx]], state.users)[0] };
  },

  async getAttendance({ month, staffId }, currentUser) {
    const state = loadState();
    let recs = state.attendance;
    if (month) recs = recs.filter((r) => r.date.startsWith(month));
    if (currentUser.role !== 'admin') {
      recs = recs.filter((r) => r.staffId === currentUser._id);
    } else if (staffId) {
      recs = recs.filter((r) => r.staffId === staffId);
    }
    recs = [...recs].sort((a, b) => b.date.localeCompare(a.date));
    return { attendance: populateAttendance(recs, state.users) };
  },

  async applyLeave(payload, staffId) {
    const state = loadState();
    const leave = {
      _id: `lv-${Date.now()}`,
      staffId,
      startDate: payload.startDate,
      endDate: payload.endDate,
      leaveType: payload.leaveType,
      reason: payload.reason,
      status: 'pending',
      reviewedBy: null,
      createdAt: new Date().toISOString(),
    };
    state.leaves.unshift(leave);
    saveState(state);
    return { leave: populateLeaves([leave], state.users)[0] };
  },

  async getLeaves(currentUser) {
    const state = loadState();
    let list = state.leaves;
    if (currentUser.role !== 'admin') {
      list = list.filter((l) => l.staffId === currentUser._id);
    }
    return { leaves: populateLeaves(list, state.users) };
  },

  async reviewLeave(id, status, adminId) {
    const state = loadState();
    const idx = state.leaves.findIndex((l) => l._id === id);
    if (idx === -1) throw new Error('Leave request not found');
    state.leaves[idx].status = status;
    state.leaves[idx].reviewedBy = adminId;

    if (status === 'approved') {
      const dates = getDatesInRange(state.leaves[idx].startDate, state.leaves[idx].endDate);
      for (const dateStr of dates) {
        const existingIdx = state.attendance.findIndex(
          (a) => a.staffId === state.leaves[idx].staffId && a.date === dateStr
        );
        if (existingIdx >= 0) {
          state.attendance[existingIdx].status = 'leave';
          state.attendance[existingIdx].waiveDeduction = false;
          state.attendance[existingIdx].markedBy = adminId;
        } else {
          state.attendance.push({
            _id: `att-${state.leaves[idx].staffId}-${dateStr}`,
            staffId: state.leaves[idx].staffId,
            date: dateStr,
            status: 'leave',
            waiveDeduction: false,
            checkInTime: null,
            markedBy: adminId,
          });
        }
      }
    }

    saveState(state);
    return { leave: populateLeaves([state.leaves[idx]], state.users)[0] };
  },

  async createReceipt({ clientName, clientPhone, items, discountType, discountValue, taxPercent }, currentUser) {
    const state = loadState();
    const serviceMap = new Map(state.services.map((s) => [s._id, s]));
    const userMap = new Map(state.users.map((u) => [u._id, u]));

    const builtItems = items.map((it) => {
      const srv = serviceMap.get(it.serviceId);
      const stf = userMap.get(it.staffId);
      if (!srv || !stf) throw new Error('Invalid service or staff selection');
      const qty = Math.max(1, Number(it.quantity || 1));
      const commissionAmount = Math.round(srv.price * qty * (srv.commissionPercent / 100) * 100) / 100;
      return {
        serviceId: srv._id,
        serviceName: srv.name,
        category: srv.category,
        price: srv.price,
        quantity: qty,
        staffId: stf._id,
        staffCode: stf.staffCode,
        staffName: stf.name,
        commissionPercent: srv.commissionPercent,
        commissionAmount,
      };
    });

    const subtotal = builtItems.reduce((s, i) => s + i.price * i.quantity, 0);
    let discount = 0;
    if (discountType === 'percent') {
      discount = Math.round(subtotal * (Number(discountValue || 0) / 100) * 100) / 100;
    } else {
      discount = Math.min(subtotal, Number(discountValue || 0));
    }
    const taxable = Math.max(0, subtotal - discount);
    const rate = taxPercent !== undefined ? Number(taxPercent) : Number(state.settings.defaultTaxPercent || 0);
    const tax = Math.round(taxable * (rate / 100) * 100) / 100;
    const finalTotal = Math.round((taxable + tax) * 100) / 100;
    const totalCommission = Math.round(builtItems.reduce((s, i) => s + i.commissionAmount, 0) * 100) / 100;

    state.counters.receipt += 1;
    const compactMonth = getCurrentMonthString().replace('-', '');
    const receipt = {
      _id: `rcp-${Date.now()}`,
      receiptNumber: `RCP-${compactMonth}-${String(state.counters.receipt).padStart(4, '0')}`,
      clientName: clientName.trim(),
      clientPhone: (clientPhone || '').trim(),
      items: builtItems,
      staffCodes: [...new Set(builtItems.map((i) => i.staffCode))],
      subtotal,
      discount,
      tax,
      finalTotal,
      totalCommission,
      createdBy: currentUser._id,
      createdAt: new Date().toISOString(),
    };

    state.receipts.unshift(receipt);
    saveState(state);
    return { receipt };
  },

  async getReceipts({ month, staffId } = {}) {
    const state = loadState();
    let list = [...state.receipts];
    if (month) list = list.filter((r) => r.createdAt.startsWith(month));
    if (staffId) list = list.filter((r) => r.items.some((i) => i.staffId === staffId));
    return { receipts: list };
  },

  async getAdminDashboard(month) {
    const state = loadState();
    const targetMonth = month || getCurrentMonthString();
    const todayStr = getTodayDateString();
    const { daysInMonth } = getMonthBounds(targetMonth);

    const monthReceipts = state.receipts.filter((r) => r.createdAt.startsWith(targetMonth));
    const todayReceipts = state.receipts.filter((r) => r.createdAt.startsWith(todayStr));

    const staffList = state.users.filter((u) => u.role === 'staff');
    const activeStaffCount = staffList.filter((u) => u.status === 'active').length;
    const monthAttendance = state.attendance.filter((a) => a.date.startsWith(targetMonth));

    const payroll = calculateMonthlyPayroll({
      staffList,
      attendanceRecords: monthAttendance,
      receipts: monthReceipts,
      month: targetMonth,
    });

    const todayRevenue = todayReceipts.reduce((s, r) => s + r.finalTotal, 0);
    const grossRevenue = monthReceipts.reduce((s, r) => s + r.finalTotal, 0);
    const totalDiscounts = monthReceipts.reduce((s, r) => s + r.discount, 0);
    const totalTax = monthReceipts.reduce((s, r) => s + r.tax, 0);
    const totalServicesCompleted = monthReceipts.reduce(
      (s, r) => s + r.items.reduce((is, it) => is + it.quantity, 0),
      0
    );
    const totalNetBaseSalaries = payroll.reduce((s, p) => s + p.netBaseSalary, 0);
    const totalCommissions = payroll.reduce((s, p) => s + p.earnedCommission, 0);
    const netProfit = Math.round((grossRevenue - totalNetBaseSalaries - totalCommissions) * 100) / 100;
    const pendingLeavesCount = state.leaves.filter((l) => l.status === 'pending').length;

    // Daily trend
    const dailyMap = new Map();
    for (let d = 1; d <= daysInMonth; d++) {
      const ds = `${targetMonth}-${String(d).padStart(2, '0')}`;
      dailyMap.set(ds, { date: ds, day: String(d), revenue: 0, receipts: 0 });
    }
    for (const r of monthReceipts) {
      const ds = r.createdAt.slice(0, 10);
      if (dailyMap.has(ds)) {
        dailyMap.get(ds).revenue += r.finalTotal;
        dailyMap.get(ds).receipts += 1;
      }
    }

    // Category breakdown & Top services
    const serviceMap = new Map(state.services.map((s) => [s._id, s]));
    const catMap = new Map();
    const topSrvMap = new Map();
    for (const r of monthReceipts) {
      for (const it of r.items) {
        const cat = it.category || serviceMap.get(it.serviceId)?.category || 'Other';
        const rev = it.price * it.quantity;
        catMap.set(cat, (catMap.get(cat) || 0) + rev);
        const cur = topSrvMap.get(it.serviceName) || { name: it.serviceName, revenue: 0, count: 0 };
        cur.revenue += rev;
        cur.count += it.quantity;
        topSrvMap.set(it.serviceName, cur);
      }
    }

    return {
      month: targetMonth,
      kpis: {
        todayRevenue: Math.round(todayRevenue * 100) / 100,
        grossRevenue: Math.round(grossRevenue * 100) / 100,
        totalServicesCompleted,
        activeStaffCount,
        pendingLeavesCount,
        totalCommissions: Math.round(totalCommissions * 100) / 100,
      },
      calculator: {
        grossRevenue: Math.round(grossRevenue * 100) / 100,
        totalDiscounts: Math.round(totalDiscounts * 100) / 100,
        totalTax: Math.round(totalTax * 100) / 100,
        totalNetBaseSalaries: Math.round(totalNetBaseSalaries * 100) / 100,
        totalCommissions: Math.round(totalCommissions * 100) / 100,
        netProfit,
      },
      dailyTrend: Array.from(dailyMap.values()),
      categoryBreakdown: Array.from(catMap.entries()).map(([category, revenue]) => ({ category, revenue })),
      topServices: Array.from(topSrvMap.values()).sort((a, b) => b.revenue - a.revenue).slice(0, 6),
      staffLeaderboard: [...payroll].sort((a, b) => b.revenueGenerated - a.revenueGenerated),
    };
  },

  async getPayrollSummary(month) {
    const state = loadState();
    const targetMonth = month || getCurrentMonthString();
    const staffList = state.users.filter((u) => u.role === 'staff');
    const monthAttendance = state.attendance.filter((a) => a.date.startsWith(targetMonth));
    const monthReceipts = state.receipts.filter((r) => r.createdAt.startsWith(targetMonth));
    const payroll = calculateMonthlyPayroll({
      staffList,
      attendanceRecords: monthAttendance,
      receipts: monthReceipts,
      month: targetMonth,
    });
    return { month: targetMonth, payroll };
  },

  async getMySummary(month, staffId) {
    const state = loadState();
    const targetMonth = month || getCurrentMonthString();
    const staffUser = state.users.find((u) => u._id === staffId);
    const monthAttendance = state.attendance.filter(
      (a) => a.date.startsWith(targetMonth) && a.staffId === staffId
    );
    const monthReceipts = state.receipts.filter((r) => r.createdAt.startsWith(targetMonth));

    const [summary] = calculateMonthlyPayroll({
      staffList: [staffUser],
      attendanceRecords: monthAttendance,
      receipts: monthReceipts,
      month: targetMonth,
    });

    const serviceHistory = [];
    for (const r of monthReceipts) {
      for (const it of r.items) {
        if (it.staffId === staffId) {
          serviceHistory.push({
            receiptNumber: r.receiptNumber,
            clientName: r.clientName,
            date: r.createdAt,
            serviceName: it.serviceName,
            quantity: it.quantity,
            price: it.price,
            commissionPercent: it.commissionPercent,
            commissionAmount: it.commissionAmount,
          });
        }
      }
    }

    return {
      month: targetMonth,
      summary,
      attendance: monthAttendance.sort((a, b) => b.date.localeCompare(a.date)),
      serviceHistory,
    };
  },

  async getSettings() {
    const state = loadState();
    return { settings: state.settings };
  },

  async updateSettings(payload) {
    const state = loadState();
    state.settings = {
      ...state.settings,
      ...payload,
      defaultTaxPercent: Number(payload.defaultTaxPercent ?? state.settings.defaultTaxPercent),
    };
    saveState(state);
    return { settings: state.settings };
  },
};
