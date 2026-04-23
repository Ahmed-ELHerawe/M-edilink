import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Users, Building2, FlaskConical, Calendar, FileText,
  Settings, LogOut, Bell, Moon, Sun, Globe, Menu, X, ChevronDown,
  Heart, Activity, Stethoscope, TestTube, UserCog, Shield, Home,
  ClipboardList, Syringe, BarChart3, MessageSquare, Star, HelpCircle, FileHeart, Pill, Clock, Search,
} from 'lucide-react';
import { useAuthStore, useAppStore, useChatStore } from '../../store';
import { useTranslation } from '../../i18n/translations';
import { Avatar, Badge } from '../ui';

// ─── NAV CONFIG ───────────────────────────────────────────────────────────────
const getNavItems = (role, t) => {
  const base = { patient: [
    { path: '/dashboard', icon: <LayoutDashboard size={18} />, label: t('dashboard') },
    { path: '/dashboard/health', icon: <Activity size={18} />, label: t('myHealth') },
    { path: '/dashboard/appointments', icon: <Calendar size={18} />, label: t('myAppointments') },
    { path: '/dashboard/prescriptions', icon: <FileText size={18} />, label: t('myPrescriptions') },
    { path: '/dashboard/labs', icon: <FlaskConical size={18} />, label: t('myLabResults') },
    { path: '/find-doctor', icon: <Search size={18} />, label: 'ابحث عن طبيب' },
    { path: '/my-appointments', icon: <Calendar size={18} />, label: 'مواعيدي' },
    { path: '/prescriptions', icon: <Pill size={18} />, label: 'وصفاتي الطبية' },
    { path: '/reminders', icon: <Clock size={18} />, label: 'تذكيرات الدواء' },
    { path: '/dashboard/find-lab', icon: <TestTube size={18} />, label: t('findLab') },
    { path: '/chat', icon: <MessageSquare size={18} />, label: 'رسائلي' },
    { path: '/notifications', icon: <Bell size={18} />, label: 'الإشعارات' },
    { path: '/medical-record', icon: <FileHeart size={18} />, label: 'ملفي الطبي PDF' },
  ], doctor: [
    { path: '/doctor', icon: <LayoutDashboard size={18} />, label: t('dashboard') },
    { path: '/doctor/appointments', icon: <Calendar size={18} />, label: t('appointments') },
    { path: '/doctor/patients', icon: <Users size={18} />, label: t('patients') },
    { path: '/doctor/schedule', icon: <ClipboardList size={18} />, label: 'جدول العمل' },
    { path: '/doctor/prescriptions', icon: <FileText size={18} />, label: t('myPrescriptions') },
    { path: '/chat', icon: <MessageSquare size={18} />, label: 'رسائل المرضى' },
    { path: '/notifications', icon: <Bell size={18} />, label: 'الإشعارات' },
  ], hospital_owner: [
    { path: '/hospital/owner', icon: <LayoutDashboard size={18} />, label: t('dashboard') },
    { path: '/hospital/owner/doctors', icon: <Stethoscope size={18} />, label: t('doctors') },
    { path: '/hospital/owner/staff', icon: <UserCog size={18} />, label: t('staff') },
    { path: '/hospital/owner/appointments', icon: <Calendar size={18} />, label: t('appointments') },
    { path: '/hospital/owner/stats', icon: <BarChart3 size={18} />, label: 'الإحصائيات' },
  ], hospital_staff: [
    { path: '/hospital/staff', icon: <LayoutDashboard size={18} />, label: t('dashboard') },
    { path: '/hospital/staff/appointments', icon: <Calendar size={18} />, label: t('today_appointments') },
    { path: '/hospital/staff/queue', icon: <ClipboardList size={18} />, label: 'إدارة الدور' },
  ], lab_owner: [
    { path: '/lab/owner', icon: <LayoutDashboard size={18} />, label: t('dashboard') },
    { path: '/lab/owner/staff', icon: <UserCog size={18} />, label: t('staff') },
    { path: '/lab/owner/orders', icon: <FlaskConical size={18} />, label: t('labOrders') },
    { path: '/lab/owner/stats', icon: <BarChart3 size={18} />, label: 'الإحصائيات' },
  ], lab_staff: [
    { path: '/lab/staff', icon: <LayoutDashboard size={18} />, label: t('dashboard') },
    { path: '/lab/staff/orders', icon: <FlaskConical size={18} />, label: t('labOrders') },
    { path: '/lab/staff/results', icon: <FileText size={18} />, label: t('labResults') },
  ], admin: [
    { path: '/admin', icon: <LayoutDashboard size={18} />, label: t('dashboard') },
    { path: '/admin/users', icon: <Users size={18} />, label: t('manageUsers') },
    { path: '/admin/hospitals', icon: <Building2 size={18} />, label: t('manageHospitals') },
    { path: '/admin/labs', icon: <FlaskConical size={18} />, label: t('manageLabs') },
    { path: '/admin/stats', icon: <BarChart3 size={18} />, label: 'الإحصائيات التفصيلية' },
    { path: '/notifications', icon: <Bell size={18} />, label: 'الإشعارات' },
  ] };
  return base[role] || base.patient;
};

// ─── SIDEBAR ─────────────────────────────────────────────────────────────────
export const Sidebar = ({ mobile, onClose }) => {
  const { currentUser, logout } = useAuthStore();
  const { theme, language, toggleTheme, toggleLanguage, sidebarOpen } = useAppStore();
  const { t } = useTranslation(language);
  const location = useLocation();
  const navigate = useNavigate();
  const navItems = getNavItems(currentUser?.role, t);
  const { getTotalUnread } = useChatStore();
  const totalUnread = getTotalUnread(currentUser?.id);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => {
    if (path === location.pathname) return true;
    if (path !== '/dashboard' && path !== '/admin' && path !== '/doctor' && path !== '/hospital/owner' && path !== '/lab/owner' && path !== '/hospital/staff' && path !== '/lab/staff') {
      return location.pathname.startsWith(path);
    }
    return false;
  };

  return (
    <div className={`flex flex-col h-full bg-gradient-to-b from-gray-900 via-gray-900 to-gray-800 text-white ${mobile ? '' : ''}`}>
      {/* Logo */}
      <div className="p-5 flex items-center justify-between border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-gradient-to-br from-primary-400 to-primary-600 rounded-xl flex items-center justify-center text-lg font-bold shadow-lg shadow-primary-500/30">
            ⚕
          </div>
          <div>
            <h1 className="font-bold text-white text-base leading-none">{t('appName')}</h1>
            <p className="text-xs text-gray-400 mt-0.5">{t('appSlogan')}</p>
          </div>
        </div>
        {mobile && <button onClick={onClose} className="text-gray-400 hover:text-white p-1"><X size={18} /></button>}
      </div>

      {/* User */}
      <div className="p-4 mx-3 mt-3 bg-white/5 rounded-xl border border-white/10">
        <div className="flex items-center gap-3">
          <Avatar src={currentUser?.avatar} name={currentUser?.name} size="md" />
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-sm text-white truncate">{currentUser?.name}</p>
            <p className="text-xs text-gray-400 truncate">{currentUser?.email}</p>
            <Badge variant="primary" size="xs" className="mt-1">{t(currentUser?.role)}</Badge>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto p-3 mt-2 space-y-0.5">
        {navItems.map(item => (
          <Link
            key={item.path}
            to={item.path}
            onClick={mobile ? onClose : undefined}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 group
              ${isActive(item.path)
                ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/30'
                : 'text-gray-400 hover:bg-white/10 hover:text-white'
              }`}
          >
            <span className="flex-shrink-0">{item.icon}</span>
            <span className="truncate">{item.label}</span>
            {item.badge && <Badge variant="danger" size="xs" className="ms-auto">{item.badge}</Badge>}
            {item.path === '/chat' && totalUnread > 0 && (
              <span className="ms-auto bg-red-500 text-white text-xs rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1 font-bold">
                {totalUnread}
              </span>
            )}
          </Link>
        ))}
      </nav>

      {/* Bottom actions */}
      <div className="p-3 border-t border-white/10 space-y-0.5">
        <button
          onClick={toggleTheme}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-gray-400 hover:bg-white/10 hover:text-white transition-all"
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          {theme === 'dark' ? t('lightMode') : t('darkMode')}
        </button>
        <button
          onClick={toggleLanguage}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-gray-400 hover:bg-white/10 hover:text-white transition-all"
        >
          <Globe size={18} />
          {language === 'ar' ? t('english') : t('arabic')}
        </button>
        <Link
          to="/settings"
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-gray-400 hover:bg-white/10 hover:text-white transition-all"
        >
          <Settings size={18} />
          {t('settings')}
        </Link>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-all"
        >
          <LogOut size={18} />
          {t('logout')}
        </button>
      </div>
    </div>
  );
};

// ─── HEADER ───────────────────────────────────────────────────────────────────
export const Header = ({ onMenuToggle }) => {
  const { currentUser, markNotificationRead, markAllNotificationsRead } = useAuthStore();
  const { language } = useAppStore();
  const { t } = useTranslation(language);
  const navigate = useNavigate();
  const [notifOpen, setNotifOpen] = useState(false);
  const unread = (currentUser?.notifications || []).filter(n => !n.read);

  return (
    <header className="h-16 bg-white dark:bg-gray-800 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between px-4 lg:px-6 flex-shrink-0">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuToggle}
          className="p-2 rounded-xl text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-gray-700 dark:hover:text-gray-200 transition-colors lg:hidden"
        >
          <Menu size={20} />
        </button>
        <div className="hidden lg:block">
          <h2 className="text-sm font-semibold text-gray-900 dark:text-white">
            {t('welcome')}، {currentUser?.name?.split(' ')[0]} 👋
          </h2>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {new Date().toLocaleDateString(language === 'ar' ? 'ar-EG' : 'en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setNotifOpen(!notifOpen)}
            className="relative p-2 rounded-xl text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
          >
            <Bell size={20} />
            {unread.length > 0 && (
              <span className="absolute top-1 end-1 min-w-[16px] h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center px-0.5 ring-2 ring-white dark:ring-gray-800">
                {unread.length > 9 ? '9+' : unread.length}
              </span>
            )}
          </button>

          {notifOpen && (
            <>
              {/* Backdrop */}
              <div className="fixed inset-0 z-40" onClick={() => setNotifOpen(false)} />
              <div className="absolute end-0 top-full mt-2 w-80 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-700 z-50 animate-slide-up overflow-hidden">
                {/* Header */}
                <div className="p-4 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white text-sm">{t('notifications')}</h3>
                    {unread.length > 0 && <p className="text-xs text-gray-400 mt-0.5">{unread.length} غير مقروءة</p>}
                  </div>
                  <div className="flex items-center gap-1">
                    {unread.length > 0 && (
                      <button onClick={markAllNotificationsRead}
                        className="text-xs text-primary-600 hover:text-primary-700 font-medium px-2 py-1 rounded-lg hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors">
                        قراءة الكل
                      </button>
                    )}
                  </div>
                </div>

                {/* List */}
                <div className="max-h-72 overflow-y-auto">
                  {(currentUser?.notifications || []).length === 0
                    ? (
                      <div className="py-10 text-center">
                        <div className="text-3xl mb-2">🔔</div>
                        <p className="text-sm text-gray-400">لا توجد إشعارات</p>
                      </div>
                    )
                    : (currentUser?.notifications || []).slice().reverse().slice(0, 8).map(n => (
                      <div
                        key={n.id}
                        onClick={() => { markNotificationRead(n.id); setNotifOpen(false); }}
                        className={`p-3 hover:bg-gray-50 dark:hover:bg-gray-700/50 cursor-pointer transition-colors border-b border-gray-50 dark:border-gray-700/50 last:border-0 ${!n.read ? 'bg-primary-50/70 dark:bg-primary-900/10' : ''}`}
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-sm flex-shrink-0">
                            {n.icon || '🔔'}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className={`text-sm ${!n.read ? 'font-bold text-gray-900 dark:text-white' : 'font-medium text-gray-700 dark:text-gray-300'}`}>{n.title}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 truncate">{n.message}</p>
                            <p className="text-xs text-gray-400 mt-0.5">
                              {new Date(n.createdAt).toLocaleDateString(language === 'ar' ? 'ar-EG' : 'en-US')}
                            </p>
                          </div>
                          {!n.read && <span className="w-2 h-2 bg-primary-500 rounded-full flex-shrink-0 mt-1.5" />}
                        </div>
                      </div>
                    ))
                  }
                </div>

                {/* Footer */}
                <div className="p-3 border-t border-gray-100 dark:border-gray-700">
                  <button
                    onClick={() => { setNotifOpen(false); navigate('/notifications'); }}
                    className="w-full text-center text-sm text-primary-600 hover:text-primary-700 font-medium py-1.5 rounded-xl hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors"
                  >
                    عرض كل الإشعارات ←
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Avatar */}
        <Link to="/settings" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
          <Avatar src={currentUser?.avatar} name={currentUser?.name} size="sm" />
        </Link>
      </div>
    </header>
  );
};

// ─── MAIN LAYOUT ──────────────────────────────────────────────────────────────
export const MainLayout = ({ children, noPadding }) => {
  const { sidebarOpen, toggleSidebar } = useAppStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-900">
      {/* Desktop Sidebar */}
      <div className={`hidden lg:flex lg:flex-col flex-shrink-0 transition-all duration-300 ${sidebarOpen ? 'w-64' : 'w-0 overflow-hidden'}`}>
        <Sidebar />
      </div>

      {/* Mobile Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <div className="relative w-72 flex flex-col animate-slide-in-right">
            <Sidebar mobile onClose={() => setMobileOpen(false)} />
          </div>
        </div>
      )}

      {/* Main */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <Header onMenuToggle={() => { setMobileOpen(!mobileOpen); toggleSidebar(); }} />
        <main className="flex-1 overflow-hidden">
          {noPadding ? children : (
            <div className="p-4 lg:p-6 max-w-7xl mx-auto w-full animate-fade-in overflow-y-auto h-full">
              {children}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
