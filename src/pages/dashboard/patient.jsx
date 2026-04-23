import React, { useState } from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import {
  Activity, Heart, Droplets, Scale, Stethoscope, FlaskConical, Calendar,
  FileText, TrendingUp, TrendingDown, Plus, ChevronRight, Star, MapPin,
  Clock, Phone, AlertTriangle, CheckCircle, Pill, Syringe, Building2, TestTube,
} from 'lucide-react';
import { useAuthStore, useHospitalStore, useLabStore, useAppStore, useRatingStore } from '../../store';
import { usePaymentStore } from '../../store';
import { useTranslation } from '../../i18n/translations';
import { Card, StatCard, Button, Badge, Modal, Input, Select, Textarea, EmptyState, Avatar, Table, showToast, Alert, Tabs } from '../../components/ui';
import { MainLayout } from '../../components/layout';
import { RateAppointmentModal, RatingDisplay } from '../../components/ratings';

// ─── SPECIALTY RECOMMENDER ────────────────────────────────────────────────────
const recommendSpecialty = (sugar, systolic, diastolic) => {
  const tips = [];
  let specialty = null;

  if (sugar > 126) {
    tips.push({ type: 'danger', msg: 'مستوى السكر مرتفع جداً (أكثر من 126). يُنصح بزيارة طبيب الغدد الصماء وعمل فحوصات.' });
    specialty = 'endocrinology';
  } else if (sugar > 100) {
    tips.push({ type: 'warning', msg: 'مستوى السكر في نطاق ما قبل السكري (100-126). راقب نظامك الغذائي.' });
    specialty = 'endocrinology';
  } else if (sugar < 70) {
    tips.push({ type: 'danger', msg: 'انخفاض حاد في السكر. تناول سكراً فورياً وراجع الطبيب.' });
    specialty = 'endocrinology';
  }

  if (systolic > 140 || diastolic > 90) {
    tips.push({ type: 'danger', msg: 'ضغط الدم مرتفع. يُنصح بمراجعة طبيب القلب.' });
    specialty = specialty || 'cardiology';
  } else if (systolic > 130 || diastolic > 80) {
    tips.push({ type: 'warning', msg: 'ضغط الدم مرتفع قليلاً. قلل الملح وزد النشاط البدني.' });
    specialty = specialty || 'cardiology';
  }

  if (!specialty) {
    tips.push({ type: 'success', msg: 'مؤشراتك الصحية طبيعية! استمر في نمط حياتك الصحي.' });
  }

  return { tips, specialty };
};

const SPECIALTIES = {
  cardiology: { label: 'قلب وأوعية دموية', icon: '❤️' },
  endocrinology: { label: 'غدد صماء وسكر', icon: '🩸' },
  orthopedics: { label: 'عظام ومفاصل', icon: '🦴' },
  internal: { label: 'باطنة', icon: '🩺' },
  pediatrics: { label: 'أطفال', icon: '👶' },
  dermatology: { label: 'جلدية', icon: '🧴' },
  gynecology: { label: 'نسا وتوليد', icon: '🤰' },
  ophthalmology: { label: 'عيون', icon: '👁️' },
  ent: { label: 'أنف وأذن وحنجرة', icon: '👂' },
  neurology: { label: 'مخ وأعصاب', icon: '🧠' },
  general_surgery: { label: 'جراحة عامة', icon: '🔪' },
  gastroenterology: { label: 'جهاز هضمي', icon: '💊' },
};

// ─── VITALS CHART ─────────────────────────────────────────────────────────────
const VitalsChart = ({ data, dataKey, color, unit }) => {
  if (!data?.length) return <div className="flex items-center justify-center h-32 text-gray-400 text-sm">لا توجد قراءات</div>;
  const chartData = data.slice(-10).map((d, i) => ({ name: i + 1, value: d.value }));
  return (
    <ResponsiveContainer width="100%" height={120}>
      <AreaChart data={chartData}>
        <defs>
          <linearGradient id={`grad-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={color} stopOpacity={0.3} />
            <stop offset="95%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
        <XAxis dataKey="name" tick={{ fontSize: 10 }} />
        <YAxis tick={{ fontSize: 10 }} />
        <Tooltip formatter={v => [`${v} ${unit}`, '']} />
        <Area type="monotone" dataKey="value" stroke={color} fill={`url(#grad-${dataKey})`} strokeWidth={2} dot={false} />
      </AreaChart>
    </ResponsiveContainer>
  );
};

// ─── ADD VITAL MODAL ──────────────────────────────────────────────────────────
const AddVitalModal = ({ isOpen, onClose, type, onAdd }) => {
  const [value, setValue] = useState('');
  const [systolic, setSystolic] = useState('');
  const [diastolic, setDiastolic] = useState('');

  const handleSubmit = () => {
    if (type === 'pressure') {
      if (!systolic || !diastolic) return;
      onAdd('pressure', `${systolic}/${diastolic}`);
    } else {
      if (!value) return;
      onAdd(type, parseFloat(value));
    }
    setValue(''); setSystolic(''); setDiastolic('');
    onClose();
  };

  const labels = { sugar: 'سكر الدم (mg/dL)', pressure: 'ضغط الدم', weight: 'الوزن (kg)' };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`إضافة قراءة - ${labels[type] || type}`}
      footer={<div className="flex gap-2 justify-end"><Button variant="secondary" onClick={onClose}>إلغاء</Button><Button onClick={handleSubmit}>حفظ</Button></div>}
    >
      <div className="space-y-4">
        {type === 'pressure' ? (
          <div className="grid grid-cols-2 gap-4">
            <Input label="الانقباضي (Systolic)" type="number" placeholder="120" value={systolic} onChange={e => setSystolic(e.target.value)} />
            <Input label="الانبساطي (Diastolic)" type="number" placeholder="80" value={diastolic} onChange={e => setDiastolic(e.target.value)} />
          </div>
        ) : (
          <Input label={labels[type]} type="number" placeholder="أدخل القراءة" value={value} onChange={e => setValue(e.target.value)} />
        )}
        <p className="text-xs text-gray-400">
          {type === 'sugar' && 'النطاق الطبيعي للصائم: 70 - 100 mg/dL'}
          {type === 'pressure' && 'النطاق الطبيعي: أقل من 120/80 mmHg'}
          {type === 'weight' && 'أدخل وزنك بالكيلوجرام'}
        </p>
      </div>
    </Modal>
  );
};

// ─── BOOK APPOINTMENT MODAL ───────────────────────────────────────────────────
const BookAppointmentModal = ({ isOpen, onClose }) => {
  const { currentUser, addNotification } = useAuthStore();
  const { hospitals, bookAppointment } = useHospitalStore();
  const [step, setStep] = useState(1);
  const [selected, setSelected] = useState({ hospitalId: '', doctorId: '', date: '', time: '', specialty: '', notes: '' });

  const hospital = hospitals.find(h => h.id === selected.hospitalId);
  const doctors = hospital?.doctors.filter(d => !selected.specialty || d.specialty === selected.specialty) || [];

  const handleBook = () => {
    if (!selected.hospitalId || !selected.doctorId || !selected.date || !selected.time) {
      showToast('يرجى إكمال جميع البيانات', 'error');
      return;
    }
    const appt = bookAppointment(selected.hospitalId, selected.doctorId, currentUser.id, {
      date: selected.date, time: selected.time, specialty: selected.specialty, notes: selected.notes,
    });
    addNotification(currentUser.id, {
      title: 'تم تأكيد الحجز',
      message: `تم حجز موعدك في ${hospital?.name}`,
      icon: '📅',
    });
    showToast('تم الحجز بنجاح! انتظر تأكيد المستشفى', 'success');
    onClose();
    setStep(1);
    setSelected({ hospitalId: '', doctorId: '', date: '', time: '', specialty: '', notes: '' });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="حجز موعد جديد" size="lg"
      footer={
        <div className="flex justify-between">
          {step > 1 ? <Button variant="secondary" onClick={() => setStep(s => s - 1)}>السابق</Button> : <div />}
          {step < 3 ? <Button onClick={() => setStep(s => s + 1)} disabled={step === 1 && !selected.hospitalId || step === 2 && !selected.doctorId}>التالي</Button>
            : <Button onClick={handleBook} icon={<CheckCircle size={16} />}>تأكيد الحجز</Button>}
        </div>
      }
    >
      {/* Step indicator */}
      <div className="flex items-center gap-2 mb-6">
        {['اختر المستشفى', 'اختر الدكتور', 'بيانات الموعد'].map((s, i) => (
          <React.Fragment key={i}>
            <div className={`flex items-center gap-1.5 ${step === i + 1 ? 'text-primary-600' : step > i + 1 ? 'text-emerald-500' : 'text-gray-400'}`}>
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${step === i + 1 ? 'bg-primary-600 text-white' : step > i + 1 ? 'bg-emerald-500 text-white' : 'bg-gray-100 dark:bg-gray-700'}`}>
                {step > i + 1 ? '✓' : i + 1}
              </div>
              <span className="text-xs font-medium hidden sm:block">{s}</span>
            </div>
            {i < 2 && <div className={`flex-1 h-0.5 ${step > i + 1 ? 'bg-emerald-500' : 'bg-gray-100 dark:bg-gray-700'}`} />}
          </React.Fragment>
        ))}
      </div>

      {step === 1 && (
        <div className="space-y-3">
          <Select label="التخصص المطلوب" value={selected.specialty} onChange={e => setSelected({ ...selected, specialty: e.target.value, hospitalId: '', doctorId: '' })}>
            <option value="">الكل</option>
            {Object.entries(SPECIALTIES).map(([k, v]) => <option key={k} value={k}>{v.icon} {v.label}</option>)}
          </Select>
          <div className="grid gap-3 mt-2">
            {hospitals.filter(h => h.status === 'active').map(h => (
              <div key={h.id} onClick={() => setSelected({ ...selected, hospitalId: h.id, doctorId: '' })}
                className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${selected.hospitalId === h.id ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/10' : 'border-gray-100 dark:border-gray-700 hover:border-primary-200'}`}>
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{h.logo}</span>
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900 dark:text-white">{h.name}</h4>
                    <p className="text-sm text-gray-500">{h.address}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-yellow-500 text-xs">★ {h.rating}</span>
                      <span className="text-xs text-gray-400">{h.beds} سرير</span>
                    </div>
                  </div>
                  {selected.hospitalId === h.id && <CheckCircle className="text-primary-500" size={20} />}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-3">
          {doctors.length === 0
            ? <EmptyState icon="👨‍⚕️" title="لا يوجد أطباء متاحون" description="اختر تخصصاً مختلفاً أو مستشفى آخر" />
            : doctors.map(d => (
              <div key={d.id} onClick={() => setSelected({ ...selected, doctorId: d.id })}
                className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${selected.doctorId === d.id ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/10' : 'border-gray-100 dark:border-gray-700 hover:border-primary-200'}`}>
                <div className="flex items-center gap-3">
                  <Avatar name={d.name} size="lg" />
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900 dark:text-white">{d.name}</h4>
                    <p className="text-sm text-primary-600">{SPECIALTIES[d.specialty]?.label || d.specialty}</p>
                    {d.experience && <p className="text-xs text-gray-400">{d.experience} سنوات خبرة</p>}
                  </div>
                  {selected.doctorId === d.id && <CheckCircle className="text-primary-500" size={20} />}
                </div>
              </div>
            ))
          }
        </div>
      )}

      {step === 3 && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input label="التاريخ" type="date" value={selected.date} onChange={e => setSelected({ ...selected, date: e.target.value })} min={new Date().toISOString().split('T')[0]} />
            <Select label="الوقت" value={selected.time} onChange={e => setSelected({ ...selected, time: e.target.value })}>
              <option value="">اختر الوقت</option>
              {['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '14:00', '14:30', '15:00', '15:30', '16:00'].map(t => <option key={t} value={t}>{t}</option>)}
            </Select>
          </div>
          <Textarea label="ملاحظات (اختياري)" placeholder="اذكر الأعراض أو أي معلومات مهمة" value={selected.notes} onChange={e => setSelected({ ...selected, notes: e.target.value })} rows={3} />
        </div>
      )}
    </Modal>
  );
};

// ─── PATIENT MAIN DASHBOARD ────────────────────────────────────────────────────
const PatientHome = () => {
  const { currentUser } = useAuthStore();
  const { getAppointmentsByPatient } = useHospitalStore();
  const { getOrdersByPatient } = useLabStore();
  const { language } = useAppStore();
  const { t } = useTranslation(language);
  const [vitalModal, setVitalModal] = useState(null);
  const [apptModal, setApptModal] = useState(false);
  const { addVital } = useAuthStore();

  const vitals = currentUser?.vitals || {};
  const lastSugar = vitals.sugar?.slice(-1)[0];
  const lastPressure = vitals.pressure?.slice(-1)[0];
  const lastWeight = vitals.weight?.slice(-1)[0];
  const appointments = getAppointmentsByPatient(currentUser?.id) || [];
  const labOrders = getOrdersByPatient(currentUser?.id) || [];

  const sugarVal = parseFloat(lastSugar?.value);
  const pressParts = lastPressure?.value?.toString().split('/');
  const { tips, specialty } = recommendSpecialty(sugarVal, parseFloat(pressParts?.[0]), parseFloat(pressParts?.[1]));

  const upcomingAppts = appointments.filter(a => a.status !== 'completed' && a.status !== 'cancelled').slice(0, 3);
  const pendingLabs = labOrders.filter(o => o.status !== 'completed').length;
  const completedLabs = labOrders.filter(o => o.status === 'completed').length;

  const getSugarStatus = (v) => {
    if (!v || isNaN(v)) return null;
    if (v < 70) return { label: t('low'), color: 'danger' };
    if (v <= 100) return { label: t('normal'), color: 'success' };
    if (v <= 126) return { label: 'ما قبل السكري', color: 'warning' };
    return { label: t('high'), color: 'danger' };
  };

  const getPressureStatus = (s, d) => {
    if (!s || isNaN(s)) return null;
    if (s >= 140 || d >= 90) return { label: t('high'), color: 'danger' };
    if (s >= 130 || d >= 80) return { label: 'مرتفع قليلاً', color: 'warning' };
    return { label: t('normal'), color: 'success' };
  };

  const sugarStatus = getSugarStatus(sugarVal);
  const pressStatus = getPressureStatus(parseFloat(pressParts?.[0]), parseFloat(pressParts?.[1]));

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden bg-gradient-to-r from-primary-600 to-primary-700 rounded-2xl p-6 text-white">
        <div className="absolute inset-0">
          <div className="absolute -top-8 -end-8 w-32 h-32 bg-white/10 rounded-full" />
          <div className="absolute -bottom-4 -start-4 w-24 h-24 bg-white/5 rounded-full" />
        </div>
        <div className="relative flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">مرحباً، {currentUser?.name?.split(' ')[0]}! 👋</h1>
            <p className="text-primary-100 mt-1 text-sm">كيف حالك اليوم؟ تابع مؤشراتك الصحية</p>
            <div className="flex gap-3 mt-4">
              <Button variant="secondary" size="sm" onClick={() => setApptModal(true)} icon={<Calendar size={14} />} className="bg-white/90 text-primary-700">
                احجز موعد
              </Button>
              <Button variant="ghost" size="sm" className="text-white border border-white/30 hover:bg-white/10" icon={<TestTube size={14} />}>
                طلب تحاليل
              </Button>
              <Link to="/medical-record">
                <Button variant="ghost" size="sm" className="text-white border border-white/30 hover:bg-white/10" icon={<FileText size={14} />}>
                  ملفي الطبي
                </Button>
              </Link>
            </div>
          </div>
          <div className="hidden sm:block text-6xl">🏥</div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="المواعيد القادمة" value={upcomingAppts.length} icon={<Calendar />} color="blue" />
        <StatCard title="تحاليل معلقة" value={pendingLabs} icon={<FlaskConical />} color="orange" />
        <StatCard title="تحاليل مكتملة" value={completedLabs} icon={<CheckCircle />} color="green" />
        <StatCard title="الروشتات" value={currentUser?.prescriptions?.length || 0} icon={<FileText />} color="purple" />
      </div>

      {/* Health Tips */}
      {tips.length > 0 && (
        <div className="space-y-2">
          {tips.map((tip, i) => (
            <div key={i} className={`flex items-start gap-3 p-4 rounded-xl border text-sm
              ${tip.type === 'danger' ? 'bg-red-50 dark:bg-red-900/10 border-red-200 dark:border-red-700 text-red-700 dark:text-red-300' :
                tip.type === 'warning' ? 'bg-amber-50 dark:bg-amber-900/10 border-amber-200 dark:border-amber-700 text-amber-700 dark:text-amber-300' :
                'bg-emerald-50 dark:bg-emerald-900/10 border-emerald-200 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300'}`}>
              <span className="text-lg flex-shrink-0">{tip.type === 'danger' ? '⚠️' : tip.type === 'warning' ? '💛' : '✅'}</span>
              <p>{tip.msg}</p>
            </div>
          ))}
          {specialty && (
            <div className="flex items-center gap-3 p-4 bg-primary-50 dark:bg-primary-900/10 rounded-xl border border-primary-200 dark:border-primary-700">
              <span className="text-2xl">{SPECIALTIES[specialty]?.icon}</span>
              <div>
                <p className="font-semibold text-primary-700 dark:text-primary-300 text-sm">{t('recommendedSpecialty')}</p>
                <p className="text-primary-600 dark:text-primary-400 text-sm">{SPECIALTIES[specialty]?.label}</p>
              </div>
              <Button size="sm" className="ms-auto" onClick={() => setApptModal(true)}>احجز الآن</Button>
            </div>
          )}
        </div>
      )}

      {/* Vitals */}
      <div>
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">المؤشرات الصحية</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Sugar */}
          <Card className="p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 bg-red-100 dark:bg-red-900/30 rounded-xl flex items-center justify-center">
                  <Droplets className="text-red-500" size={18} />
                </div>
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white text-sm">سكر الدم</p>
                  <p className="text-xs text-gray-400">mg/dL</p>
                </div>
              </div>
              <Button size="xs" variant="ghost" onClick={() => setVitalModal('sugar')} icon={<Plus size={14} />} />
            </div>
            {lastSugar ? (
              <>
                <div className="flex items-end gap-2 mb-1">
                  <span className="text-3xl font-bold text-gray-900 dark:text-white">{lastSugar.value}</span>
                  {sugarStatus && <Badge variant={sugarStatus.color} size="xs" className="mb-1">{sugarStatus.label}</Badge>}
                </div>
                <VitalsChart data={vitals.sugar} dataKey="sugar" color="#ef4444" unit="mg/dL" />
              </>
            ) : <EmptyState icon="🩸" title="لا توجد قراءات" action={<Button size="sm" onClick={() => setVitalModal('sugar')}>أضف قراءة</Button>} />}
          </Card>

          {/* Pressure */}
          <Card className="p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center">
                  <Activity className="text-blue-500" size={18} />
                </div>
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white text-sm">ضغط الدم</p>
                  <p className="text-xs text-gray-400">mmHg</p>
                </div>
              </div>
              <Button size="xs" variant="ghost" onClick={() => setVitalModal('pressure')} icon={<Plus size={14} />} />
            </div>
            {lastPressure ? (
              <>
                <div className="flex items-end gap-2 mb-1">
                  <span className="text-3xl font-bold text-gray-900 dark:text-white">{lastPressure.value}</span>
                  {pressStatus && <Badge variant={pressStatus.color} size="xs" className="mb-1">{pressStatus.label}</Badge>}
                </div>
                <div className="flex items-center justify-center h-28 text-gray-400 text-xs">
                  {vitals.pressure?.length} قراءة مسجلة
                </div>
              </>
            ) : <EmptyState icon="💉" title="لا توجد قراءات" action={<Button size="sm" onClick={() => setVitalModal('pressure')}>أضف قراءة</Button>} />}
          </Card>

          {/* Weight */}
          <Card className="p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 bg-purple-100 dark:bg-purple-900/30 rounded-xl flex items-center justify-center">
                  <Scale className="text-purple-500" size={18} />
                </div>
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white text-sm">الوزن</p>
                  <p className="text-xs text-gray-400">كيلوجرام</p>
                </div>
              </div>
              <Button size="xs" variant="ghost" onClick={() => setVitalModal('weight')} icon={<Plus size={14} />} />
            </div>
            {lastWeight ? (
              <>
                <div className="flex items-end gap-2 mb-1">
                  <span className="text-3xl font-bold text-gray-900 dark:text-white">{lastWeight.value}</span>
                  <span className="text-gray-400 text-sm mb-1">kg</span>
                </div>
                <VitalsChart data={vitals.weight} dataKey="weight" color="#a855f7" unit="kg" />
              </>
            ) : <EmptyState icon="⚖️" title="لا توجد قراءات" action={<Button size="sm" onClick={() => setVitalModal('weight')}>أضف قراءة</Button>} />}
          </Card>
        </div>
      </div>

      {/* Upcoming Appointments */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">المواعيد القادمة</h3>
          <Link to="/dashboard/appointments"><Button size="sm" variant="ghost" iconRight={<ChevronRight size={14} />}>عرض الكل</Button></Link>
        </div>
        {upcomingAppts.length === 0
          ? <EmptyState icon="📅" title="لا توجد مواعيد قادمة" action={<Button onClick={() => setApptModal(true)}>احجز موعدك الأول</Button>} />
          : (
            <div className="space-y-3">
              {upcomingAppts.map(appt => (
                <Card key={appt.id} className="p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/30 rounded-2xl flex items-center justify-center text-xl">🏥</div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900 dark:text-white text-sm">{appt.hospitalName}</h4>
                      <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
                        <span className="flex items-center gap-1"><Calendar size={12} />{appt.date}</span>
                        <span className="flex items-center gap-1"><Clock size={12} />{appt.time}</span>
                      </div>
                    </div>
                    <div className="text-end">
                      <Badge variant={appt.status === 'confirmed' ? 'success' : 'warning'} size="xs" dot>
                        {appt.status === 'confirmed' ? 'مؤكد' : 'قيد الانتظار'}
                      </Badge>
                      {appt.queueNumber && <p className="text-xs text-gray-500 mt-1">دور #{appt.queueNumber}</p>}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )
        }
      </div>

      {/* Modals */}
      {vitalModal && <AddVitalModal isOpen={!!vitalModal} onClose={() => setVitalModal(null)} type={vitalModal} onAdd={addVital} />}
      <BookAppointmentModal isOpen={apptModal} onClose={() => setApptModal(false)} />
    </div>
  );
};

// ─── APPOINTMENTS PAGE ────────────────────────────────────────────────────────
const AppointmentsPage = () => {
  const { currentUser } = useAuthStore();
  const { getAppointmentsByPatient } = useHospitalStore();
  const [apptModal, setApptModal] = useState(false);
  const [activeTab, setActiveTab] = useState('upcoming');
  const [ratingAppt, setRatingAppt] = useState(null);
  const appointments = getAppointmentsByPatient(currentUser?.id) || [];

  const tabs = [
    { id: 'upcoming', label: 'القادمة', icon: <Calendar size={16} /> },
    { id: 'completed', label: 'المكتملة', icon: <CheckCircle size={16} /> },
    { id: 'cancelled', label: 'الملغاة', icon: null },
  ];

  const filtered = appointments.filter(a => {
    if (activeTab === 'upcoming') return a.status === 'pending' || a.status === 'confirmed';
    return a.status === activeTab;
  });

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">مواعيدي</h2>
        <Button size="sm" onClick={() => setApptModal(true)} icon={<Plus size={14} />}>حجز جديد</Button>
      </div>

      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

      <div className="space-y-3">
        {filtered.length === 0
          ? <EmptyState icon="📅" title="لا توجد مواعيد" action={activeTab === 'upcoming' ? <Button onClick={() => setApptModal(true)}>احجز الآن</Button> : null} />
          : filtered.map(appt => (
            <Card key={appt.id} className="p-5">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 bg-gradient-to-br from-primary-400 to-primary-600 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0">🏥</div>
                <div className="flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-bold text-gray-900 dark:text-white">{appt.hospitalName}</h4>
                      <div className="flex flex-wrap gap-3 mt-2 text-sm text-gray-500">
                        <span className="flex items-center gap-1"><Calendar size={14} />{appt.date}</span>
                        <span className="flex items-center gap-1"><Clock size={14} />{appt.time}</span>
                      </div>
                      {appt.notes && <p className="text-sm text-gray-500 mt-2">{appt.notes}</p>}
                      {appt.prescription && (
                        <div className="mt-3 p-3 bg-green-50 dark:bg-green-900/10 rounded-xl border border-green-100 dark:border-green-800">
                          <p className="text-sm font-semibold text-green-700 dark:text-green-400 mb-2">الروشتة الطبية</p>
                          <p className="text-sm text-green-600">{appt.prescription.diagnosis}</p>
                          <div className="mt-2 space-y-1">
                            {appt.prescription.medications?.map((m, i) => (
                              <div key={i} className="flex items-center gap-2 text-xs text-green-600">
                                <Pill size={12} />
                                <span>{m.name} - {m.dosage} - {m.frequency}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                    <div className="text-end flex-shrink-0">
                      <Badge variant={appt.status === 'confirmed' ? 'success' : appt.status === 'completed' ? 'primary' : appt.status === 'cancelled' ? 'danger' : 'warning'} dot>
                        {appt.status === 'pending' ? 'قيد الانتظار' : appt.status === 'confirmed' ? 'مؤكد' : appt.status === 'completed' ? 'مكتمل' : 'ملغي'}
                      </Badge>
                      {appt.queueNumber && <p className="text-xs text-gray-500 mt-2">دور #{appt.queueNumber}</p>}
                      {appt.status === 'completed' && (
                        <button
                          onClick={() => setRatingAppt(appt)}
                          className="mt-2 flex items-center gap-1 text-xs text-yellow-500 hover:text-yellow-600 font-medium transition-colors"
                        >
                          ⭐ قيّم الموعد
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          ))
        }
      </div>
      <BookAppointmentModal isOpen={apptModal} onClose={() => setApptModal(false)} />
      <RateAppointmentModal isOpen={!!ratingAppt} onClose={() => setRatingAppt(null)} appointment={ratingAppt} />
    </div>
  );
};

// ─── LAB RESULTS PAGE ─────────────────────────────────────────────────────────
const LabResultsPage = () => {
  const { currentUser } = useAuthStore();
  const { getOrdersByPatient, labs } = useLabStore();
  const [bookModal, setBookModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const orders = getOrdersByPatient(currentUser?.id);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">نتائج التحاليل</h2>
        <Button size="sm" onClick={() => setBookModal(true)} icon={<Plus size={14} />}>طلب تحليل</Button>
      </div>

      <div className="space-y-3">
        {orders.length === 0
          ? <EmptyState icon="🔬" title="لا توجد تحاليل" description="اطلب تحاليلك الأولى الآن" action={<Button onClick={() => setBookModal(true)}>طلب تحليل</Button>} />
          : orders.map(order => (
            <Card key={order.id} className="p-5 cursor-pointer hover:shadow-md transition-shadow" onClick={() => setSelectedOrder(order)}>
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-teal-100 dark:bg-teal-900/30 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0">🔬</div>
                  <div>
                    <h4 className="font-bold text-gray-900 dark:text-white">{order.labName}</h4>
                    <p className="text-sm text-gray-500">{order.tests?.join(', ')}</p>
                    <div className="flex gap-2 mt-1">
                      <Badge variant={order.homeVisit ? 'info' : 'default'} size="xs">{order.homeVisit ? '🏠 منزلي' : '🏥 عيادة'}</Badge>
                      <Badge variant={order.express ? 'warning' : 'default'} size="xs">{order.express ? '⚡ سريع' : '🕐 عادي'}</Badge>
                    </div>
                  </div>
                </div>
                <div className="text-end">
                  <Badge variant={order.status === 'completed' ? 'success' : order.status === 'in_progress' ? 'warning' : 'default'} dot size="sm">
                    {order.status === 'completed' ? 'مكتمل' : order.status === 'in_progress' ? 'جاري' : 'قيد الانتظار'}
                  </Badge>
                  <p className="text-xs text-gray-400 mt-1">{new Date(order.createdAt).toLocaleDateString('ar-EG')}</p>
                </div>
              </div>
            </Card>
          ))
        }
      </div>

      {/* Results Detail Modal */}
      <Modal isOpen={!!selectedOrder} onClose={() => setSelectedOrder(null)} title="تفاصيل التحليل" size="lg">
        {selectedOrder && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><span className="text-gray-500">المعمل:</span> <span className="font-medium ms-1">{selectedOrder.labName}</span></div>
              <div><span className="text-gray-500">التاريخ:</span> <span className="font-medium ms-1">{new Date(selectedOrder.createdAt).toLocaleDateString('ar-EG')}</span></div>
              <div><span className="text-gray-500">نوع الخدمة:</span> <span className="font-medium ms-1">{selectedOrder.homeVisit ? 'زيارة منزلية' : 'حضور للمعمل'}</span></div>
              <div><span className="text-gray-500">الأولوية:</span> <span className="font-medium ms-1">{selectedOrder.express ? 'سريع' : 'عادي'}</span></div>
            </div>
            <div>
              <p className="font-semibold text-gray-700 dark:text-gray-300 mb-2">التحاليل المطلوبة:</p>
              <div className="flex flex-wrap gap-2">
                {selectedOrder.tests?.map((t, i) => <Badge key={i} variant="primary">{t}</Badge>)}
              </div>
            </div>
            {selectedOrder.results ? (
              <div>
                <p className="font-semibold text-gray-700 dark:text-gray-300 mb-3">النتائج:</p>
                <div className="overflow-x-auto rounded-xl border border-gray-100 dark:border-gray-700">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 dark:bg-gray-700/50">
                      <tr>
                        <th className="px-4 py-2 text-start text-xs font-semibold text-gray-500 uppercase">التحليل</th>
                        <th className="px-4 py-2 text-start text-xs font-semibold text-gray-500 uppercase">النتيجة</th>
                        <th className="px-4 py-2 text-start text-xs font-semibold text-gray-500 uppercase">الوحدة</th>
                        <th className="px-4 py-2 text-start text-xs font-semibold text-gray-500 uppercase">النطاق الطبيعي</th>
                        <th className="px-4 py-2 text-start text-xs font-semibold text-gray-500 uppercase">الحالة</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50 dark:divide-gray-700">
                      {selectedOrder.results.map((r, i) => (
                        <tr key={i} className="bg-white dark:bg-gray-800">
                          <td className="px-4 py-3 font-medium text-gray-700 dark:text-gray-300">{r.name}</td>
                          <td className="px-4 py-3 font-bold text-gray-900 dark:text-white">{r.value}</td>
                          <td className="px-4 py-3 text-gray-500">{r.unit}</td>
                          <td className="px-4 py-3 text-gray-500">{r.range}</td>
                          <td className="px-4 py-3">
                            <Badge variant={r.status === 'normal' ? 'success' : r.status === 'high' ? 'danger' : 'warning'} size="xs" dot>
                              {r.status === 'normal' ? 'طبيعي' : r.status === 'high' ? 'مرتفع' : 'منخفض'}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {selectedOrder.doctorNotes && (
                  <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/10 rounded-xl border border-blue-100 dark:border-blue-800">
                    <p className="font-semibold text-blue-700 dark:text-blue-300 text-sm mb-1">ملاحظات المعمل:</p>
                    <p className="text-sm text-blue-600 dark:text-blue-400">{selectedOrder.doctorNotes}</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="py-8 text-center">
                <div className="text-4xl mb-3">⏳</div>
                <p className="text-gray-500">النتائج قيد التحضير</p>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Book Lab Modal */}
      <BookLabModal isOpen={bookModal} onClose={() => setBookModal(false)} />
    </div>
  );
};

// ─── BOOK LAB MODAL ───────────────────────────────────────────────────────────
const BookLabModal = ({ isOpen, onClose }) => {
  const { currentUser, addNotification } = useAuthStore();
  const { labs, addLabOrder } = useLabStore();
  const [form, setForm] = useState({ labId: '', tests: [], homeVisit: false, express: false, notes: '' });

  const TESTS = ['تحليل دم كامل CBC', 'سكر صائم', 'سكر بعد الأكل', 'هيموجلوبين سكري HbA1c', 'وظائف كلى', 'وظائف كبد', 'هرمونات الغدة الدرقية', 'صورة دهنيات', 'بول كامل', 'ثقافة دم', 'PCR', 'فيتامين D'];

  const toggleTest = (t) => setForm(f => ({ ...f, tests: f.tests.includes(t) ? f.tests.filter(x => x !== t) : [...f.tests, t] }));

  const handleBook = () => {
    if (!form.labId || form.tests.length === 0) { showToast('اختر المعمل والتحاليل', 'error'); return; }
    const order = addLabOrder({ ...form, patientId: currentUser.id });
    const lab = labs.find(l => l.id === form.labId);
    addNotification(currentUser.id, { title: 'تم طلب التحاليل', message: `تم تسجيل طلب التحاليل في ${lab?.name}`, icon: '🔬' });
    showToast('تم إرسال طلب التحاليل بنجاح', 'success');
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="طلب تحاليل جديدة" size="lg"
      footer={<div className="flex gap-2 justify-end"><Button variant="secondary" onClick={onClose}>إلغاء</Button><Button onClick={handleBook}>تأكيد الطلب</Button></div>}
    >
      <div className="space-y-5">
        <div>
          <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">اختر المعمل</p>
          <div className="grid gap-2">
            {labs.map(lab => (
              <div key={lab.id} onClick={() => setForm({ ...form, labId: lab.id })}
                className={`p-3 rounded-xl border-2 cursor-pointer transition-all flex items-center gap-3 ${form.labId === lab.id ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/10' : 'border-gray-100 dark:border-gray-700 hover:border-primary-200'}`}>
                <span className="text-2xl">{lab.logo}</span>
                <div className="flex-1">
                  <p className="font-semibold text-sm text-gray-900 dark:text-white">{lab.name}</p>
                  <p className="text-xs text-gray-500">{lab.address}</p>
                  <div className="flex gap-1 mt-1">
                    {lab.homeVisit && <Badge variant="info" size="xs">زيارة منزلية</Badge>}
                    {lab.express && <Badge variant="warning" size="xs">خدمة سريعة</Badge>}
                  </div>
                </div>
                {form.labId === lab.id && <CheckCircle className="text-primary-500" size={18} />}
              </div>
            ))}
          </div>
        </div>

        <div>
          <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">التحاليل المطلوبة</p>
          <div className="flex flex-wrap gap-2">
            {TESTS.map(test => (
              <button key={test} onClick={() => toggleTest(test)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${form.tests.includes(test) ? 'bg-primary-600 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200'}`}>
                {test}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">نوع الخدمة</p>
            <div className="flex gap-2">
              <button onClick={() => setForm({ ...form, homeVisit: false })} className={`flex-1 p-3 rounded-xl border-2 text-xs font-medium transition-all ${!form.homeVisit ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/10 text-primary-700' : 'border-gray-100 dark:border-gray-700 text-gray-500'}`}>
                🏥 حضور للمعمل
              </button>
              <button onClick={() => setForm({ ...form, homeVisit: true })} className={`flex-1 p-3 rounded-xl border-2 text-xs font-medium transition-all ${form.homeVisit ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/10 text-primary-700' : 'border-gray-100 dark:border-gray-700 text-gray-500'}`}>
                🏠 زيارة منزلية
              </button>
            </div>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">الأولوية</p>
            <div className="flex gap-2">
              <button onClick={() => setForm({ ...form, express: false })} className={`flex-1 p-3 rounded-xl border-2 text-xs font-medium transition-all ${!form.express ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/10 text-primary-700' : 'border-gray-100 dark:border-gray-700 text-gray-500'}`}>
                🕐 عادي
              </button>
              <button onClick={() => setForm({ ...form, express: true })} className={`flex-1 p-3 rounded-xl border-2 text-xs font-medium transition-all ${form.express ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/10 text-primary-700' : 'border-gray-100 dark:border-gray-700 text-gray-500'}`}>
                ⚡ سريع
              </button>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
};

// ─── HOSPITALS PAGE ───────────────────────────────────────────────────────────
const HospitalsPage = () => {
  const { hospitals } = useHospitalStore();
  const [apptModal, setApptModal] = useState(false);
  const [search, setSearch] = useState('');

  const filtered = hospitals.filter(h => h.name.includes(search) || h.address.includes(search));

  return (
    <div className="space-y-5">
      <h2 className="text-xl font-bold text-gray-900 dark:text-white">المستشفيات</h2>
      <input type="text" placeholder="ابحث عن مستشفى..." value={search} onChange={e => setSearch(e.target.value)}
        className="w-full max-w-sm px-4 py-2.5 text-sm border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map(h => (
          <Card key={h.id} className="p-5 hover:shadow-md transition-shadow">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 bg-primary-50 dark:bg-primary-900/20 rounded-2xl flex items-center justify-center text-3xl flex-shrink-0">{h.logo}</div>
              <div className="flex-1">
                <h3 className="font-bold text-gray-900 dark:text-white">{h.name}</h3>
                <p className="text-sm text-gray-500 flex items-center gap-1 mt-1"><MapPin size={12} />{h.address}</p>
                <p className="text-sm text-gray-500 flex items-center gap-1 mt-1"><Phone size={12} />{h.phone}</p>
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-yellow-500">{'★'.repeat(Math.round(h.rating))}</span>
                  <span className="text-xs text-gray-400">{h.rating}</span>
                  <Badge variant="info" size="xs">{h.beds} سرير</Badge>
                </div>
                <div className="flex flex-wrap gap-1 mt-2">
                  {h.specialties?.slice(0, 3).map(s => <Badge key={s} size="xs" variant="default">{s}</Badge>)}
                  {h.specialties?.length > 3 && <Badge size="xs" variant="default">+{h.specialties.length - 3}</Badge>}
                </div>
              </div>
            </div>
            <Button size="sm" className="w-full mt-4" onClick={() => setApptModal(true)}>احجز موعد</Button>
          </Card>
        ))}
      </div>
      <BookAppointmentModal isOpen={apptModal} onClose={() => setApptModal(false)} />
    </div>
  );
};

// ─── PATIENT DASHBOARD ROUTER ─────────────────────────────────────────────────
export const PatientDashboard = () => (
  <MainLayout>
    <Routes>
      <Route index element={<PatientHome />} />
      <Route path="appointments" element={<AppointmentsPage />} />
      <Route path="labs" element={<LabResultsPage />} />
      <Route path="hospitals" element={<HospitalsPage />} />
      <Route path="prescriptions" element={<PrescriptionsPage />} />
      <Route path="health" element={<HealthPage />} />
      <Route path="find-doctor" element={<FindDoctorPage />} />
      <Route path="find-lab" element={<FindLabPage />} />
    </Routes>
  </MainLayout>
);

// ─── PRESCRIPTIONS PAGE ───────────────────────────────────────────────────────
const PrescriptionsPage = () => {
  const { currentUser } = useAuthStore();
  const { getAppointmentsByPatient } = useHospitalStore();
  const appointments = getAppointmentsByPatient(currentUser?.id) || [];
  const prescriptions = appointments.filter(a => a.prescription).map(a => ({ ...a.prescription, hospitalName: a.hospitalName, date: a.date }));

  return (
    <div className="space-y-5">
      <h2 className="text-xl font-bold text-gray-900 dark:text-white">روشتاتي الطبية</h2>
      {prescriptions.length === 0
        ? <EmptyState icon="💊" title="لا توجد روشتات" description="ستظهر هنا الروشتات التي يكتبها لك الأطباء" />
        : (
          <div className="space-y-4">
            {prescriptions.map(rx => (
              <Card key={rx.id} className="p-5">
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div>
                    <h4 className="font-bold text-gray-900 dark:text-white">{rx.hospitalName}</h4>
                    <p className="text-sm text-gray-500 mt-0.5">{rx.date}</p>
                  </div>
                  <Badge variant="success" dot>صادرة</Badge>
                </div>
                {rx.diagnosis && (
                  <div className="mb-3 p-3 bg-blue-50 dark:bg-blue-900/10 rounded-xl">
                    <p className="text-xs font-medium text-blue-700 dark:text-blue-300 mb-1">التشخيص</p>
                    <p className="text-sm text-blue-600 dark:text-blue-400">{rx.diagnosis}</p>
                  </div>
                )}
                {rx.medications && (
                  <div>
                    <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">الأدوية</p>
                    <div className="space-y-2">
                      {rx.medications.map((m, i) => (
                        <div key={i} className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                          <span className="text-xl">💊</span>
                          <div className="flex-1">
                            <p className="font-medium text-sm text-gray-900 dark:text-white">{m.name}</p>
                            <p className="text-xs text-gray-500">{m.dosage} · {m.frequency} · {m.duration}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {rx.notes && <p className="mt-3 text-sm text-gray-500 italic">{rx.notes}</p>}
              </Card>
            ))}
          </div>
        )}
    </div>
  );
};

// ─── HEALTH OVERVIEW ──────────────────────────────────────────────────────────
const HealthPage = () => {
  const { currentUser } = useAuthStore();
  const vitals = currentUser?.vitals || {};
  const [vitalModal, setVitalModal] = useState(null);
  const { addVital } = useAuthStore();

  const allSugar = vitals.sugar || [];
  const chartData = allSugar.slice(-14).map((d, i) => ({ day: i + 1, sugar: d.value }));

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-gray-900 dark:text-white">ملفي الصحي</h2>

      {/* Full chart */}
      {chartData.length > 0 && (
        <Card className="p-5">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">تاريخ سكر الدم</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
              <XAxis dataKey="day" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} domain={[60, 200]} />
              <Tooltip formatter={v => [`${v} mg/dL`, 'سكر']} />
              <Line type="monotone" dataKey="sugar" stroke="#ef4444" strokeWidth={2} dot={{ fill: '#ef4444', r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      )}

      {/* All Vitals Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { key: 'sugar', label: 'سكر الدم', icon: '🩸', unit: 'mg/dL', color: '#ef4444' },
          { key: 'pressure', label: 'ضغط الدم', icon: '💉', unit: 'mmHg', color: '#3b82f6' },
          { key: 'weight', label: 'الوزن', icon: '⚖️', unit: 'kg', color: '#a855f7' },
        ].map(v => (
          <Card key={v.key} className="p-5">
            <div className="flex justify-between items-center mb-3">
              <div className="flex items-center gap-2">
                <span className="text-xl">{v.icon}</span>
                <span className="font-semibold text-sm text-gray-900 dark:text-white">{v.label}</span>
              </div>
              <Button size="xs" variant="ghost" onClick={() => setVitalModal(v.key)} icon={<Plus size={14} />} />
            </div>
            <p className="text-xs text-gray-400 mb-3">{(vitals[v.key] || []).length} قراءة مسجلة</p>
            <div className="space-y-1 max-h-32 overflow-y-auto">
              {(vitals[v.key] || []).slice().reverse().slice(0, 5).map((d, i) => (
                <div key={i} className="flex justify-between text-xs py-1 border-b border-gray-50 dark:border-gray-700 last:border-0">
                  <span className="text-gray-500">{new Date(d.date).toLocaleDateString('ar-EG')}</span>
                  <span className="font-medium text-gray-700 dark:text-gray-300">{d.value} {v.unit}</span>
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>

      {vitalModal && <AddVitalModal isOpen={!!vitalModal} onClose={() => setVitalModal(null)} type={vitalModal} onAdd={addVital} />}
    </div>
  );
};

// ─── FIND DOCTOR PAGE ─────────────────────────────────────────────────────────
const FindDoctorPage = () => {
  const { hospitals } = useHospitalStore();
  const { getDoctorAvg, getDoctorRatings } = useRatingStore();
  const [specialty, setSpecialty] = useState('');
  const [apptModal, setApptModal] = useState(false);
  const allDoctors = hospitals.flatMap(h => (h.doctors || []).map(d => ({ ...d, hospitalName: h.name, hospitalId: h.id })));
  const filtered = specialty ? allDoctors.filter(d => d.specialty === specialty) : allDoctors;

  return (
    <div className="space-y-5">
      <h2 className="text-xl font-bold text-gray-900 dark:text-white">البحث عن دكتور</h2>
      <Select value={specialty} onChange={e => setSpecialty(e.target.value)}>
        <option value="">كل التخصصات</option>
        {Object.entries(SPECIALTIES).map(([k, v]) => <option key={k} value={k}>{v.icon} {v.label}</option>)}
      </Select>
      {filtered.length === 0
        ? <EmptyState icon="👨‍⚕️" title="لا يوجد أطباء" description="لم يتم إضافة أطباء حتى الآن" />
        : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map(d => {
              const avg = getDoctorAvg(d.id);
              const ratingCount = getDoctorRatings(d.id).length;
              return (
                <Card key={d.id} className="p-5 hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-4 mb-3">
                    <Avatar name={d.name} size="xl" />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-gray-900 dark:text-white">{d.name}</h3>
                      <p className="text-sm text-primary-600">{SPECIALTIES[d.specialty]?.icon} {SPECIALTIES[d.specialty]?.label}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{d.hospitalName}</p>
                      {d.experience && <Badge variant="info" size="xs" className="mt-1">{d.experience} سنوات خبرة</Badge>}
                    </div>
                  </div>
                  {/* Rating */}
                  <div className="flex items-center gap-1.5 mb-3">
                    {avg ? (
                      <>
                        {[1,2,3,4,5].map(s => (
                          <span key={s} className={`text-sm ${s <= Math.round(avg) ? 'text-yellow-400' : 'text-gray-200'}`}>★</span>
                        ))}
                        <span className="text-xs font-bold text-gray-700 dark:text-gray-300">{avg}</span>
                        <span className="text-xs text-gray-400">({ratingCount} تقييم)</span>
                      </>
                    ) : (
                      <span className="text-xs text-gray-400">لا يوجد تقييم بعد</span>
                    )}
                  </div>
                  <Button size="sm" className="w-full" onClick={() => setApptModal(true)}>احجز موعد</Button>
                </Card>
              );
            })}
          </div>
        )}
      <BookAppointmentModal isOpen={apptModal} onClose={() => setApptModal(false)} />
    </div>
  );
};

// ─── FIND LAB PAGE ────────────────────────────────────────────────────────────
const FindLabPage = () => {
  const { labs } = useLabStore();
  const [bookModal, setBookModal] = useState(false);

  return (
    <div className="space-y-5">
      <h2 className="text-xl font-bold text-gray-900 dark:text-white">البحث عن معمل</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {labs.map(lab => (
          <Card key={lab.id} className="p-5 hover:shadow-md transition-shadow">
            <div className="flex items-start gap-4 mb-4">
              <div className="w-14 h-14 bg-teal-50 dark:bg-teal-900/20 rounded-2xl flex items-center justify-center text-3xl">{lab.logo}</div>
              <div>
                <h3 className="font-bold text-gray-900 dark:text-white">{lab.name}</h3>
                <p className="text-sm text-gray-500 flex items-center gap-1"><MapPin size={12} />{lab.address}</p>
                <div className="flex items-center gap-1 mt-1 text-yellow-500 text-xs">★ {lab.rating}</div>
                <div className="flex gap-1 mt-2">
                  {lab.homeVisit && <Badge variant="info" size="xs">🏠 زيارة منزلية</Badge>}
                  {lab.express && <Badge variant="warning" size="xs">⚡ سريع</Badge>}
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-1 mb-4">
              {lab.services?.slice(0, 4).map(s => <Badge key={s} size="xs">{s}</Badge>)}
            </div>
            <Button size="sm" className="w-full" onClick={() => setBookModal(true)}>طلب تحليل</Button>
          </Card>
        ))}
      </div>
      <BookLabModal isOpen={bookModal} onClose={() => setBookModal(false)} />
    </div>
  );
};
