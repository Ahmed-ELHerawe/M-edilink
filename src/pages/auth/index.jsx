import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, User, Phone, Shield } from 'lucide-react';
import { useAuthStore, useAppStore } from '../../store';
import { useTranslation } from '../../i18n/translations';
import { Button, Input, Select, showToast } from '../../components/ui';

const MedicalCross = () => (
  <svg viewBox="0 0 100 100" className="w-full h-full" fill="none">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#1e40af" />
        <stop offset="100%" stopColor="#3b82f6" />
      </linearGradient>
      <linearGradient id="cross" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#60a5fa" />
        <stop offset="100%" stopColor="#bfdbfe" />
      </linearGradient>
    </defs>
    <circle cx="50" cy="50" r="48" fill="url(#bg)" opacity="0.15" />
    <rect x="35" y="20" width="30" height="60" rx="8" fill="url(#cross)" opacity="0.8" />
    <rect x="20" y="35" width="60" height="30" rx="8" fill="url(#cross)" opacity="0.8" />
    <circle cx="50" cy="50" r="12" fill="white" opacity="0.9" />
  </svg>
);

// ─── LOGIN PAGE ───────────────────────────────────────────────────────────────
export const LoginPage = () => {
  const { login } = useAuthStore();
  const { language, toggleLanguage, toggleTheme, theme } = useAppStore();
  const { t } = useTranslation(language);
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.email) e.email = 'البريد الإلكتروني مطلوب';
    if (!form.password) e.password = 'كلمة المرور مطلوبة';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    await new Promise(r => setTimeout(r, 600));
    const result = login(form.email, form.password);
    setLoading(false);
    if (result.success) {
      showToast(t('login_success'), 'success');
      const role = result.user.role;
      const routes = {
        patient: '/dashboard', admin: '/admin', doctor: '/doctor',
        hospital_owner: '/hospital/owner', hospital_staff: '/hospital/staff',
        lab_owner: '/lab/owner', lab_staff: '/lab/staff',
      };
      navigate(routes[role] || '/dashboard');
    } else {
      showToast(result.message, 'error');
      setErrors({ general: result.message });
    }
  };

  // Demo accounts
  const demoAccounts = [
    { role: 'patient', email: 'patient@demo.com', label: 'مريض', icon: '👤', color: 'blue' },
    { role: 'doctor', email: 'doctor@demo.com', label: 'دكتور', icon: '👨‍⚕️', color: 'green' },
    { role: 'hospital_owner', email: 'hospowner@demo.com', label: 'صاحب مستشفى', icon: '🏥', color: 'purple' },
    { role: 'hospital_staff', email: 'hospstaff@demo.com', label: 'موظف مستشفى', icon: '👔', color: 'teal' },
    { role: 'lab_owner', email: 'labowner@demo.com', label: 'صاحب معمل', icon: '🔬', color: 'orange' },
    { role: 'lab_staff', email: 'labstaff@demo.com', label: 'موظف معمل', icon: '⚗️', color: 'pink' },
    { role: 'admin', email: 'admin@demo.com', label: 'مدير النظام', icon: '🛡️', color: 'red' },
  ];

  const loginDemo = (email) => {
    setForm({ email, password: 'demo123' });
  };

  return (
    <div className="min-h-screen flex" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      {/* Left Panel - Decoration */}
      <div className="hidden lg:flex flex-col flex-1 bg-gradient-to-br from-primary-600 via-primary-700 to-primary-900 relative overflow-hidden p-12">
        <div className="absolute inset-0">
          <div className="absolute top-20 start-20 w-64 h-64 bg-white/5 rounded-full blur-3xl" />
          <div className="absolute bottom-20 end-20 w-96 h-96 bg-primary-400/10 rounded-full blur-3xl" />
          {[...Array(6)].map((_, i) => (
            <div key={i} className="absolute w-2 h-2 bg-white/20 rounded-full animate-pulse-slow"
              style={{ top: `${15 + i * 13}%`, left: `${10 + i * 12}%`, animationDelay: `${i * 0.5}s` }} />
          ))}
        </div>
        <div className="relative z-10 flex-1 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-16">
              <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center text-2xl backdrop-blur-sm">⚕</div>
              <div>
                <h1 className="text-2xl font-bold text-white">{t('appName')}</h1>
                <p className="text-primary-200 text-sm">{t('appSlogan')}</p>
              </div>
            </div>
            <div className="space-y-6">
              <h2 className="text-4xl font-bold text-white leading-tight">
                نظام الرعاية<br />الصحية المتكامل
              </h2>
              <p className="text-primary-200 text-lg leading-relaxed max-w-md">
                منصة ذكية تربط المرضى بالأطباء والمستشفيات والمعامل لتجربة رعاية صحية متكاملة وسهلة
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {['🏥 مستشفيات موثوقة', '👨‍⚕️ أطباء متخصصون', '🔬 معامل معتمدة', '📱 متابعة صحية'].map(item => (
              <div key={item} className="flex items-center gap-2 text-primary-100 text-sm">
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel - Form */}
      <div className="flex-1 lg:max-w-xl flex flex-col bg-white dark:bg-gray-900">
        <div className="flex items-center justify-between p-6">
          <div className="lg:hidden flex items-center gap-2">
            <div className="w-8 h-8 bg-primary-600 rounded-xl flex items-center justify-center text-white">⚕</div>
            <span className="font-bold text-gray-900 dark:text-white">{t('appName')}</span>
          </div>
          <div className="flex items-center gap-2 ms-auto">
            <button onClick={toggleTheme} className="p-2 rounded-xl text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>
            <button onClick={toggleLanguage} className="px-3 py-1.5 rounded-xl text-xs font-medium bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
              {language === 'ar' ? 'EN' : 'عر'}
            </button>
          </div>
        </div>

        <div className="flex-1 flex flex-col justify-center px-8 pb-8">
          <div className="max-w-sm mx-auto w-full space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{t('login')} 👋</h2>
              <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm">أدخل بياناتك للدخول إلى حسابك</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label={t('email')}
                type="email"
                placeholder={t('email_placeholder')}
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                icon={<Mail size={16} />}
                error={errors.email}
              />
              <Input
                label={t('password')}
                type={showPass ? 'text' : 'password'}
                placeholder={t('password_placeholder')}
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                icon={<Lock size={16} />}
                iconRight={
                  <button type="button" onClick={() => setShowPass(!showPass)} className="hover:text-gray-600 transition-colors">
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                }
                error={errors.password}
              />
              {errors.general && <p className="text-xs text-red-500 bg-red-50 dark:bg-red-900/20 p-3 rounded-xl">{errors.general}</p>}
              <Button type="submit" className="w-full" size="lg" loading={loading}>
                {loading ? '' : t('login')}
              </Button>
            </form>

            <p className="text-center text-sm text-gray-600 dark:text-gray-400">
              {t('no_account')}{' '}
              <Link to="/register" className="text-primary-600 dark:text-primary-400 font-semibold hover:underline">{t('register')}</Link>
            </p>

            {/* Demo Accounts */}
            <div className="pt-4 border-t border-gray-100 dark:border-gray-700">
              <p className="text-xs text-center text-gray-400 mb-3">حسابات تجريبية</p>
              <div className="grid grid-cols-2 gap-2">
                {demoAccounts.map(acc => (
                  <button
                    key={acc.role}
                    onClick={() => loginDemo(acc.email)}
                    className="flex items-center gap-2 p-2 rounded-xl border border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-start"
                  >
                    <span className="text-lg">{acc.icon}</span>
                    <span className="text-xs text-gray-600 dark:text-gray-400 font-medium truncate">{acc.label}</span>
                  </button>
                ))}
              </div>
              <p className="text-xs text-center text-gray-400 mt-2">كلمة المرور: demo123</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── REGISTER PAGE ────────────────────────────────────────────────────────────
export const RegisterPage = () => {
  const { register } = useAuthStore();
  const { language, toggleLanguage, toggleTheme, theme } = useAppStore();
  const { t } = useTranslation(language);
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirmPassword: '', role: 'patient', gender: 'male', age: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [step, setStep] = useState(1);

  const validate = () => {
    const e = {};
    if (!form.name) e.name = 'الاسم مطلوب';
    if (!form.email || !/\S+@\S+\.\S+/.test(form.email)) e.email = 'بريد إلكتروني غير صحيح';
    if (!form.phone) e.phone = 'رقم الهاتف مطلوب';
    if (!form.password || form.password.length < 6) e.password = 'كلمة المرور يجب أن تكون 6 أحرف على الأقل';
    if (form.password !== form.confirmPassword) e.confirmPassword = 'كلمات المرور غير متطابقة';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    await new Promise(r => setTimeout(r, 700));
    const result = register(form);
    setLoading(false);
    if (result.success) {
      showToast(t('register_success'), 'success');
      const routes = {
        patient: '/dashboard', admin: '/admin', doctor: '/doctor',
        hospital_owner: '/hospital/owner', hospital_staff: '/hospital/staff',
        lab_owner: '/lab/owner', lab_staff: '/lab/staff',
      };
      navigate(routes[form.role] || '/dashboard');
    } else {
      showToast(result.message, 'error');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      <div className="flex items-center justify-between p-6 max-w-2xl mx-auto w-full">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary-600 rounded-xl flex items-center justify-center text-white">⚕</div>
          <span className="font-bold text-gray-900 dark:text-white">{t('appName')}</span>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={toggleTheme} className="p-2 rounded-xl text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
          <button onClick={toggleLanguage} className="px-3 py-1.5 rounded-xl text-xs font-medium bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 transition-colors">
            {language === 'ar' ? 'EN' : 'عر'}
          </button>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-lg bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700 p-8 animate-slide-up">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{t('register')} 🎉</h2>
            <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm">أنشئ حسابك واستمتع بخدمات ميديلينك</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Input
                label={t('full_name')}
                placeholder="محمد أحمد"
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                icon={<User size={16} />}
                error={errors.name}
              />
              <Input
                label={t('phone')}
                type="tel"
                placeholder="01xxxxxxxxx"
                value={form.phone}
                onChange={e => setForm({ ...form, phone: e.target.value })}
                icon={<Phone size={16} />}
                error={errors.phone}
              />
            </div>

            <Input
              label={t('email')}
              type="email"
              placeholder={t('email_placeholder')}
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              icon={<Mail size={16} />}
              error={errors.email}
            />

            <div className="grid grid-cols-2 gap-4">
              <Select
                label={t('role')}
                value={form.role}
                onChange={e => setForm({ ...form, role: e.target.value })}
              >
                <option value="patient">{t('patient')}</option>
                <option value="doctor">{t('doctor')}</option>
                <option value="hospital_owner">{t('hospital_owner')}</option>
                <option value="hospital_staff">{t('hospital_staff')}</option>
                <option value="lab_owner">{t('lab_owner')}</option>
                <option value="lab_staff">{t('lab_staff')}</option>
              </Select>
              <Select
                label={t('gender')}
                value={form.gender}
                onChange={e => setForm({ ...form, gender: e.target.value })}
              >
                <option value="male">{t('male')}</option>
                <option value="female">{t('female')}</option>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Input
                label={t('password')}
                type={showPass ? 'text' : 'password'}
                placeholder="••••••••"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                icon={<Lock size={16} />}
                error={errors.password}
              />
              <Input
                label={t('confirm_password')}
                type={showPass ? 'text' : 'password'}
                placeholder="••••••••"
                value={form.confirmPassword}
                onChange={e => setForm({ ...form, confirmPassword: e.target.value })}
                icon={<Lock size={16} />}
                error={errors.confirmPassword}
              />
            </div>

            <Button type="submit" className="w-full" size="lg" loading={loading}>
              {loading ? '' : t('register')}
            </Button>
          </form>

          <p className="text-center text-sm text-gray-600 dark:text-gray-400 mt-4">
            {t('already_account')}{' '}
            <Link to="/login" className="text-primary-600 dark:text-primary-400 font-semibold hover:underline">{t('login')}</Link>
          </p>
        </div>
      </div>
    </div>
  );
};