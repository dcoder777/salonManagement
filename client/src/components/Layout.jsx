import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Receipt,
  Scissors,
  Users,
  CalendarCheck,
  Wallet,
  Settings,
  LogOut,
  Menu,
  X,
  Sparkles,
  RotateCcw,
  UserCheck,
  CalendarPlus,
  BadgeIndianRupee,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { resetDemoData } from '../data/mockStore';

export default function Layout() {
  const { user, settings, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isAdmin = user?.role === 'admin';

  const adminNav = [
    { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/billing', label: 'Billing & Receipts', icon: Receipt },
    { to: '/services', label: 'Service Directory', icon: Scissors },
    { to: '/staff-directory', label: 'Staff Directory', icon: Users },
    { to: '/attendance-leaves', label: 'Attendance & Leaves', icon: CalendarCheck },
    { to: '/payroll', label: 'Payroll & Revenue', icon: Wallet },
    { to: '/settings', label: 'Salon Settings', icon: Settings },
  ];

  const staffNav = [
    { to: '/staff', label: 'My Dashboard', icon: LayoutDashboard, end: true },
    { to: '/my-attendance', label: 'Mark Attendance', icon: UserCheck },
    { to: '/my-leaves', label: 'Apply Leave', icon: CalendarPlus },
    { to: '/billing', label: 'New Receipt / Sale', icon: Receipt },
    { to: '/my-commissions', label: 'My Commissions', icon: BadgeIndianRupee },
    { to: '/services', label: 'Service Menu', icon: Scissors },
  ];

  const navItems = isAdmin ? adminNav : staffNav;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleResetDemo = () => {
    resetDemoData();
    showToast('Demo data reset to initial defaults', 'info');
    window.location.reload();
  };

  const NavContent = () => (
    <div className="flex flex-col h-full">
      <div className="px-5 py-5 border-b border-slate-100 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-rose-500 flex items-center justify-center text-white shadow-sm">
          <Sparkles className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <h1 className="font-bold text-slate-900 text-sm truncate">
            {settings?.salonName || 'Aura Luxe Salon'}
          </h1>
          <p className="text-xs text-slate-500">Management Portal</p>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="p-3 border-t border-slate-100 space-y-2">
        <button
          onClick={handleResetDemo}
          className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Demo Data</span>
        </button>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium text-rose-600 hover:bg-rose-50 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#FAF8F5]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 bg-white border-r border-slate-200/80 shrink-0 no-print">
        <div className="sticky top-0 h-screen">
          <NavContent />
        </div>
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden no-print">
          <div className="fixed inset-0 bg-slate-900/40" onClick={() => setSidebarOpen(false)} />
          <aside className="fixed inset-y-0 left-0 w-64 bg-white z-50 shadow-xl">
            <button
              onClick={() => setSidebarOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>
            <NavContent />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 bg-white/85 backdrop-blur border-b border-slate-200/80 px-4 sm:px-6 py-3 flex items-center justify-between no-print">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200/70">
              Demo Mode (In-Browser Store)
            </span>
          </div>

          <div className="flex items-center gap-3">
            {user?.staffCode && (
              <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-mono font-semibold">
                {user.staffCode}
              </span>
            )}
            <span
              className={`px-2.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wide ${
                isAdmin
                  ? 'bg-indigo-100 text-indigo-700'
                  : 'bg-rose-100 text-rose-700'
              }`}
            >
              {user?.role}
            </span>
            <div className="text-right hidden sm:block">
              <p className="text-sm font-semibold text-slate-800 leading-tight">{user?.name}</p>
              <p className="text-xs text-slate-500">{user?.specialty || user?.email}</p>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
