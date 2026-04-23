import React, { useState } from 'react';
import { User, Bell, Shield, Palette, Globe, Save, Camera, Phone, Mail, MapPin } from 'lucide-react';
import { useAuthStore, useAppStore } from '../store';
import { useTranslation } from '../i18n/translations';
import { Card, Button, Input, Select, Avatar, Badge, showToast, Tabs } from '../components/ui';
import { MainLayout } from '../components/layout';

export const SettingsPage = () => {
  const { currentUser, updateUser } = useAuthStore();
  const { theme, language, toggleTheme, toggleLanguage } = useAppStore();
  const { t } = useTranslation(language);
  const [activeTab, setActiveTab] = useState('profile');
  const [form, setForm] = useState({
    name: currentUser?.name || '',
    phone: currentUser?.phone || '',
    address: currentUser?.address || '',
    age: currentUser?.age || '',
    height: currentUser?.height || '',
  });

  const handleSave = () => {
    updateUser(form);
    showToast('تم حفظ التغييرات بنجاح', 'success');
  };

  const tabs = [
    { id: 'profile', label: 'الملف الشخصي', icon: <User size={16} /> },
    { id: 'appearance', label: 'المظهر', icon: <Palette size={16} /> },
    { id: 'notifications', label: 'الإشعارات', icon: <Bell size={16} /> },
    { id: 'security', label: 'الأمان', icon: <Shield size={16} /> },
  ];

  return (
    <MainLayout>
      <div className="max-w-2xl space-y-5">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">{t('settings')}</h2>
        <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

        {activeTab === 'profile' && (
          <Card className="p-6 space-y-5">
            {/* Avatar */}
            <div className="flex items-center gap-4">
              <div className="relative">
                <Avatar name={currentUser?.name} src={currentUser?.avatar} size="2xl" />
                <button className="absolute -bottom-1 -end-1 w-7 h-7 bg-primary-600 rounded-full flex items-center justify-center text-white hover:bg-primary-700 transition-colors shadow-lg">
                  <Camera size={14} />
                </button>
              </div>
              <div>
                <h3 className="font-bold text-gray-900 dark:text-white">{currentUser?.name}</h3>
                <p className="text-sm text-gray-500">{currentUser?.email}</p>
                <Badge variant="primary" size="xs" className="mt-1">{t(currentUser?.role)}</Badge>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Input label={t('full_name')} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} icon={<User size={16} />} />
              <Input label={t('phone')} value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} icon={<Phone size={16} />} />
            </div>
            <Input label={t('email')} value={currentUser?.email} disabled icon={<Mail size={16} />} />
            <Input label={t('address')} value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} icon={<MapPin size={16} />} />
            <div className="grid grid-cols-2 gap-4">
              <Input label={`${t('age')} (سنة)`} type="number" value={form.age} onChange={e => setForm({ ...form, age: e.target.value })} />
              <Input label={`${t('height')} (سم)`} type="number" value={form.height} onChange={e => setForm({ ...form, height: e.target.value })} />
            </div>
            <Button onClick={handleSave} icon={<Save size={16} />}>{t('save')}</Button>
          </Card>
        )}

        {activeTab === 'appearance' && (
          <Card className="p-6 space-y-5">
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-3">وضع العرض</h3>
              <div className="grid grid-cols-2 gap-3">
                <button onClick={() => theme === 'dark' && toggleTheme()}
                  className={`p-4 rounded-xl border-2 text-start transition-all ${theme === 'light' ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/10' : 'border-gray-200 dark:border-gray-700 hover:border-primary-200'}`}>
                  <div className="text-2xl mb-2">☀️</div>
                  <p className="font-medium text-sm text-gray-900 dark:text-white">الوضع النهاري</p>
                  <p className="text-xs text-gray-500">خلفية بيضاء مريحة</p>
                </button>
                <button onClick={() => theme === 'light' && toggleTheme()}
                  className={`p-4 rounded-xl border-2 text-start transition-all ${theme === 'dark' ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/10' : 'border-gray-200 dark:border-gray-700 hover:border-primary-200'}`}>
                  <div className="text-2xl mb-2">🌙</div>
                  <p className="font-medium text-sm text-gray-900 dark:text-white">الوضع الليلي</p>
                  <p className="text-xs text-gray-500">يريح العيون في الظلام</p>
                </button>
              </div>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-3">اللغة</h3>
              <div className="grid grid-cols-2 gap-3">
                <button onClick={() => language === 'en' && toggleLanguage()}
                  className={`p-4 rounded-xl border-2 text-start transition-all ${language === 'ar' ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/10' : 'border-gray-200 dark:border-gray-700'}`}>
                  <div className="text-2xl mb-2">🇸🇦</div>
                  <p className="font-medium text-sm">العربية</p>
                </button>
                <button onClick={() => language === 'ar' && toggleLanguage()}
                  className={`p-4 rounded-xl border-2 text-start transition-all ${language === 'en' ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/10' : 'border-gray-200 dark:border-gray-700'}`}>
                  <div className="text-2xl mb-2">🇬🇧</div>
                  <p className="font-medium text-sm">English</p>
                </button>
              </div>
            </div>
          </Card>
        )}

        {activeTab === 'notifications' && (
          <Card className="p-6 space-y-4">
            <h3 className="font-semibold text-gray-900 dark:text-white">إعدادات الإشعارات</h3>
            {[
              { label: 'إشعارات المواعيد', desc: 'تذكير بمواعيدك القادمة', default: true },
              { label: 'نتائج التحاليل', desc: 'إشعار عند جاهزية نتائج تحاليلك', default: true },
              { label: 'الروشتات الجديدة', desc: 'إشعار عند إضافة روشتة جديدة', default: true },
              { label: 'التحديثات العامة', desc: 'أخبار وتحديثات المنصة', default: false },
            ].map((item, i) => (
              <div key={i} className="flex items-center justify-between py-3 border-b border-gray-50 dark:border-gray-700 last:border-0">
                <div>
                  <p className="font-medium text-sm text-gray-900 dark:text-white">{item.label}</p>
                  <p className="text-xs text-gray-500">{item.desc}</p>
                </div>
                <button
                  className={`w-12 h-6 rounded-full transition-all duration-200 relative ${item.default ? 'bg-primary-600' : 'bg-gray-200 dark:bg-gray-700'}`}
                  onClick={() => {}}
                >
                  <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all duration-200 ${item.default ? 'start-6' : 'start-0.5'}`} />
                </button>
              </div>
            ))}
          </Card>
        )}

        {activeTab === 'security' && (
          <Card className="p-6 space-y-5">
            <h3 className="font-semibold text-gray-900 dark:text-white">تغيير كلمة المرور</h3>
            <Input label="كلمة المرور الحالية" type="password" placeholder="••••••••" icon={<Shield size={16} />} />
            <Input label="كلمة المرور الجديدة" type="password" placeholder="••••••••" icon={<Shield size={16} />} />
            <Input label="تأكيد كلمة المرور الجديدة" type="password" placeholder="••••••••" icon={<Shield size={16} />} />
            <Button onClick={() => showToast('تم تغيير كلمة المرور', 'success')} icon={<Save size={16} />}>تغيير كلمة المرور</Button>
            <div className="pt-4 border-t border-gray-100 dark:border-gray-700">
              <h4 className="font-medium text-sm text-gray-700 dark:text-gray-300 mb-3">معلومات الحساب</h4>
              <div className="space-y-2 text-sm text-gray-500">
                <p>تاريخ الإنشاء: {currentUser?.createdAt ? new Date(currentUser.createdAt).toLocaleDateString('ar-EG') : 'غير متاح'}</p>
                <p>آخر تسجيل دخول: {new Date().toLocaleDateString('ar-EG')}</p>
              </div>
            </div>
          </Card>
        )}
      </div>
    </MainLayout>
  );
};