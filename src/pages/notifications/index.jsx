import React, { useState } from 'react';
import { Bell, CheckCheck, Trash2, Filter, Calendar, FlaskConical, FileText, MessageSquare, Shield, Star, Info } from 'lucide-react';
import { useAuthStore } from '../../store';
import { MainLayout } from '../../components/layout';
import { Card, Button, Badge, EmptyState } from '../../components/ui';

const NOTIF_ICONS = {
  appointment: { icon: <Calendar size={16} />, bg: 'bg-blue-100 dark:bg-blue-900/30', color: 'text-blue-600 dark:text-blue-400' },
  lab:         { icon: <FlaskConical size={16} />, bg: 'bg-teal-100 dark:bg-teal-900/30', color: 'text-teal-600 dark:text-teal-400' },
  prescription:{ icon: <FileText size={16} />, bg: 'bg-green-100 dark:bg-green-900/30', color: 'text-green-600 dark:text-green-400' },
  message:     { icon: <MessageSquare size={16} />, bg: 'bg-purple-100 dark:bg-purple-900/30', color: 'text-purple-600 dark:text-purple-400' },
  rating:      { icon: <Star size={16} />, bg: 'bg-yellow-100 dark:bg-yellow-900/30', color: 'text-yellow-600 dark:text-yellow-400' },
  system:      { icon: <Shield size={16} />, bg: 'bg-gray-100 dark:bg-gray-700', color: 'text-gray-600 dark:text-gray-400' },
  default:     { icon: <Bell size={16} />, bg: 'bg-primary-100 dark:bg-primary-900/30', color: 'text-primary-600 dark:text-primary-400' },
};

const detectType = (notif) => {
  const t = (notif.type || '').toLowerCase();
  const title = (notif.title || '').toLowerCase();
  if (t === 'appointment' || title.includes('موعد') || title.includes('حجز')) return 'appointment';
  if (t === 'lab' || title.includes('تحليل') || title.includes('معمل')) return 'lab';
  if (t === 'prescription' || title.includes('روشتة') || title.includes('دواء')) return 'prescription';
  if (t === 'message' || title.includes('رسالة')) return 'message';
  if (t === 'rating' || title.includes('تقييم')) return 'rating';
  if (t === 'system' || title.includes('نظام')) return 'system';
  return 'default';
};

const formatTimeAgo = (isoStr) => {
  const diff = (Date.now() - new Date(isoStr)) / 1000;
  if (diff < 60) return 'الآن';
  if (diff < 3600) return `منذ ${Math.floor(diff / 60)} دقيقة`;
  if (diff < 86400) return `منذ ${Math.floor(diff / 3600)} ساعة`;
  if (diff < 604800) return `منذ ${Math.floor(diff / 86400)} يوم`;
  return new Date(isoStr).toLocaleDateString('ar-EG', { year: 'numeric', month: 'short', day: 'numeric' });
};

const FILTERS = [
  { id: 'all', label: 'الكل' },
  { id: 'unread', label: 'غير مقروءة' },
  { id: 'appointment', label: '📅 مواعيد' },
  { id: 'lab', label: '🔬 تحاليل' },
  { id: 'prescription', label: '💊 روشتات' },
];

export const NotificationsPage = () => {
  const { currentUser, markNotificationRead, markAllNotificationsRead, deleteNotification } = useAuthStore();
  const [filter, setFilter] = useState('all');
  const [selected, setSelected] = useState(new Set());

  const all = [...(currentUser?.notifications || [])].reverse();
  const unreadCount = all.filter(n => !n.read).length;

  const filtered = all.filter(n => {
    if (filter === 'unread') return !n.read;
    if (filter === 'all') return true;
    return detectType(n) === filter;
  });

  const toggleSelect = (id) => {
    setSelected(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const deleteSelected = () => {
    selected.forEach(id => deleteNotification(id));
    setSelected(new Set());
  };

  return (
    <MainLayout>
      <div className="max-w-2xl mx-auto space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Bell size={22} className="text-primary-600" />
              الإشعارات
              {unreadCount > 0 && (
                <span className="bg-red-500 text-white text-xs rounded-full px-2 py-0.5 font-bold">{unreadCount}</span>
              )}
            </h2>
            <p className="text-sm text-gray-500 mt-0.5">{all.length} إشعار إجمالاً</p>
          </div>
          <div className="flex gap-2">
            {selected.size > 0 ? (
              <>
                <Button size="sm" variant="danger" icon={<Trash2 size={14} />} onClick={deleteSelected}>
                  حذف ({selected.size})
                </Button>
                <Button size="sm" variant="secondary" onClick={() => setSelected(new Set())}>إلغاء</Button>
              </>
            ) : (
              <>
                {unreadCount > 0 && (
                  <Button size="sm" variant="secondary" icon={<CheckCheck size={14} />} onClick={markAllNotificationsRead}>
                    قراءة الكل
                  </Button>
                )}
              </>
            )}
          </div>
        </div>

        {/* Filters */}
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
          {FILTERS.map(f => (
            <button key={f.id} onClick={() => setFilter(f.id)}
              className={`flex-shrink-0 px-4 py-1.5 rounded-xl text-sm font-medium transition-all ${
                filter === f.id
                  ? 'bg-primary-600 text-white shadow-sm'
                  : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700 hover:border-primary-300'
              }`}>
              {f.label}
            </button>
          ))}
        </div>

        {/* List */}
        {filtered.length === 0 ? (
          <EmptyState icon="🔔" title="لا توجد إشعارات" description="ستظهر إشعاراتك هنا عند وجود تحديثات" />
        ) : (
          <div className="space-y-2">
            {filtered.map(notif => {
              const type = detectType(notif);
              const style = NOTIF_ICONS[type] || NOTIF_ICONS.default;
              const isSelected = selected.has(notif.id);

              return (
                <div key={notif.id}
                  className={`group relative flex items-start gap-4 p-4 rounded-2xl border transition-all cursor-pointer
                    ${!notif.read ? 'bg-primary-50 dark:bg-primary-900/10 border-primary-100 dark:border-primary-800/40' : 'bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-700'}
                    ${isSelected ? 'ring-2 ring-primary-500' : 'hover:shadow-sm'}
                  `}
                  onClick={() => { markNotificationRead(notif.id); toggleSelect(notif.id); }}
                >
                  {/* Icon */}
                  <div className={`w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0 ${style.bg} ${style.color}`}>
                    {notif.icon ? <span className="text-lg">{notif.icon}</span> : style.icon}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className={`text-sm ${!notif.read ? 'font-bold text-gray-900 dark:text-white' : 'font-medium text-gray-700 dark:text-gray-300'}`}>
                        {notif.title}
                      </p>
                      <span className="text-xs text-gray-400 flex-shrink-0 mt-0.5">{formatTimeAgo(notif.createdAt)}</span>
                    </div>
                    {notif.message && (
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 leading-relaxed">{notif.message}</p>
                    )}
                    <div className="flex items-center gap-2 mt-2">
                      <Badge size="xs" variant={
                        type === 'appointment' ? 'primary' : type === 'lab' ? 'info' :
                        type === 'prescription' ? 'success' : 'default'
                      }>
                        {type === 'appointment' ? 'موعد' : type === 'lab' ? 'تحليل' :
                         type === 'prescription' ? 'روشتة' : type === 'message' ? 'رسالة' : 'عام'}
                      </Badge>
                      {!notif.read && <span className="w-1.5 h-1.5 bg-primary-500 rounded-full" />}
                    </div>
                  </div>

                  {/* Delete btn */}
                  <button
                    onClick={e => { e.stopPropagation(); deleteNotification(notif.id); }}
                    className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/20 text-gray-400 hover:text-red-500 transition-all flex-shrink-0"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default NotificationsPage;
