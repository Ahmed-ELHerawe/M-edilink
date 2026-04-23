import React, { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import {
  Users, Calendar, Stethoscope, BarChart3, Plus, CheckCircle,
  Clock, ClipboardList, Building2, UserCog, Star, Phone, Mail,
  Activity, TrendingUp, AlertCircle, FileText, Pill,
} from 'lucide-react';
import { useAuthStore, useHospitalStore, useAppStore } from '../../store';
import { usePaymentStore } from '../../store';
import { useTranslation } from '../../i18n/translations';
import { Card, StatCard, Button, Badge, Modal, Input, Select, Textarea, EmptyState, Avatar, Table, showToast, Tabs } from '../../components/ui';
import { MainLayout } from '../../components/layout';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const SPECIALTIES = {
  cardiology: 'قلب وأوعية دموية', endocrinology: 'غدد صماء وسكر',
  orthopedics: 'عظام ومفاصل', internal: 'باطنة', pediatrics: 'أطفال',
  dermatology: 'جلدية', gynecology: 'نسا وتوليد', ophthalmology: 'عيون',
  ent: 'أنف وأذن وحنجرة', neurology: 'مخ وأعصاب', general_surgery: 'جراحة عامة',
  gastroenterology: 'جهاز هضمي', urology: 'مسالك بولية',
};

// ─── ADD DOCTOR MODAL ─────────────────────────────────────────────────────────
const AddDoctorModal = ({ isOpen, onClose, hospitalId }) => {
  const { addDoctor } = useHospitalStore();
  const [form, setForm] = useState({ name: '', specialty: 'cardiology', phone: '', email: '', experience: '', bio: '', schedule: { sat: true, sun: true, mon: true, tue: true, wed: true, thu: false, fri: false }, startTime: '09:00', endTime: '17:00' });

  const handleSubmit = () => {
    if (!form.name || !form.specialty) { showToast('يرجى إدخال اسم الدكتور والتخصص', 'error'); return; }
    addDoctor(hospitalId, form);
    showToast('تم إضافة الدكتور بنجاح', 'success');
    onClose();
    setForm({ name: '', specialty: 'cardiology', phone: '', email: '', experience: '', bio: '', schedule: {}, startTime: '09:00', endTime: '17:00' });
  };

  const days = [{ key: 'sat', label: 'س' }, { key: 'sun', label: 'ح' }, { key: 'mon', label: 'ن' }, { key: 'tue', label: 'ث' }, { key: 'wed', label: 'ر' }, { key: 'thu', label: 'خ' }, { key: 'fri', label: 'ج' }];

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="إضافة دكتور جديد" size="lg"
      footer={<div className="flex gap-2 justify-end"><Button variant="secondary" onClick={onClose}>إلغاء</Button><Button onClick={handleSubmit}>إضافة</Button></div>}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <Input label="اسم الدكتور" placeholder="د. محمد أحمد" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          <Select label="التخصص" value={form.specialty} onChange={e => setForm({ ...form, specialty: e.target.value })}>
            {Object.entries(SPECIALTIES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </Select>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Input label="رقم الهاتف" placeholder="01xxxxxxxxx" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
          <Input label="البريد الإلكتروني" type="email" placeholder="doctor@example.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
        </div>
        <Input label="سنوات الخبرة" type="number" placeholder="5" value={form.experience} onChange={e => setForm({ ...form, experience: e.target.value })} />
        <Textarea label="نبذة تعريفية" placeholder="نبذة مختصرة عن الدكتور..." rows={2} value={form.bio} onChange={e => setForm({ ...form, bio: e.target.value })} />
        <div>
          <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">أيام العمل</p>
          <div className="flex gap-2">
            {days.map(d => (
              <button key={d.key} onClick={() => setForm(f => ({ ...f, schedule: { ...f.schedule, [d.key]: !f.schedule[d.key] } }))}
                className={`w-10 h-10 rounded-xl text-sm font-bold transition-all ${form.schedule[d.key] ? 'bg-primary-600 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-500'}`}>
                {d.label}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Input label="من" type="time" value={form.startTime} onChange={e => setForm({ ...form, startTime: e.target.value })} />
          <Input label="إلى" type="time" value={form.endTime} onChange={e => setForm({ ...form, endTime: e.target.value })} />
        </div>
      </div>
    </Modal>
  );
};

// ─── PRESCRIPTION MODAL ───────────────────────────────────────────────────────
const PrescriptionModal = ({ isOpen, onClose, appointment, hospitalId }) => {
  const { addPrescription } = useHospitalStore();
  const { addNotification, getUserById } = useAuthStore();
  const [form, setForm] = useState({ diagnosis: '', notes: '', medications: [{ name: '', dosage: '', frequency: '', duration: '' }] });

  const addMed = () => setForm(f => ({ ...f, medications: [...f.medications, { name: '', dosage: '', frequency: '', duration: '' }] }));
  const updateMed = (i, field, val) => setForm(f => ({ ...f, medications: f.medications.map((m, idx) => idx === i ? { ...m, [field]: val } : m) }));
  const removeMed = (i) => setForm(f => ({ ...f, medications: f.medications.filter((_, idx) => idx !== i) }));

  const handleSubmit = () => {
    if (!form.diagnosis) { showToast('أدخل التشخيص', 'error'); return; }
    addPrescription(hospitalId, appointment.id, form);
    addNotification(appointment.patientId, { title: 'تم كتابة الروشتة', message: 'أُضيفت روشتة طبية جديدة إلى ملفك', icon: '💊' });
    showToast('تم حفظ الروشتة وإرسالها للمريض', 'success');
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="كتابة الروشتة الطبية" size="lg"
      footer={<div className="flex gap-2 justify-end"><Button variant="secondary" onClick={onClose}>إلغاء</Button><Button onClick={handleSubmit} icon={<CheckCircle size={16} />}>حفظ وإرسال</Button></div>}
    >
      <div className="space-y-4">
        <Textarea label="التشخيص" placeholder="التشخيص الطبي..." rows={2} value={form.diagnosis} onChange={e => setForm({ ...form, diagnosis: e.target.value })} />
        <div>
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">الأدوية</p>
            <Button size="xs" variant="ghost" onClick={addMed} icon={<Plus size={14} />}>إضافة دواء</Button>
          </div>
          <div className="space-y-3">
            {form.medications.map((med, i) => (
              <div key={i} className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-gray-500">دواء {i + 1}</span>
                  {i > 0 && <button onClick={() => removeMed(i)} className="text-red-400 hover:text-red-500 text-xs">حذف</button>}
                </div>
                <Input placeholder="اسم الدواء" value={med.name} onChange={e => updateMed(i, 'name', e.target.value)} />
                <div className="grid grid-cols-3 gap-2">
                  <Input placeholder="الجرعة (مثل: 500mg)" value={med.dosage} onChange={e => updateMed(i, 'dosage', e.target.value)} />
                  <Input placeholder="التكرار (مثل: 3/يوم)" value={med.frequency} onChange={e => updateMed(i, 'frequency', e.target.value)} />
                  <Input placeholder="المدة (مثل: 7 أيام)" value={med.duration} onChange={e => updateMed(i, 'duration', e.target.value)} />
                </div>
              </div>
            ))}
          </div>
        </div>
        <Textarea label="ملاحظات إضافية" placeholder="أي تعليمات أو ملاحظات..." rows={2} value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
      </div>
    </Modal>
  );
};

// ─── HOSPITAL OWNER HOME ──────────────────────────────────────────────────────
const HospitalOwnerHome = () => {
  const { currentUser } = useAuthStore();
  const { hospitals } = useHospitalStore();
  const { language } = useAppStore();
  const { t } = useTranslation(language);
  const [addDoctorModal, setAddDoctorModal] = useState(false);

  const myHospital = hospitals.find(h => h.ownerId === currentUser?.id) || hospitals[0];
  if (!myHospital) return <EmptyState icon="🏥" title="لا يوجد مستشفى مرتبط بحسابك" />;

  const totalAppts = myHospital.appointments?.length || 0;
  const todayAppts = myHospital.appointments?.filter(a => a.date === new Date().toISOString().split('T')[0]).length || 0;
  const pendingAppts = myHospital.appointments?.filter(a => a.status === 'pending').length || 0;

  const statsData = [
    { name: 'السبت', appointments: 8 }, { name: 'الأحد', appointments: 12 },
    { name: 'الاثنين', appointments: 15 }, { name: 'الثلاثاء', appointments: 10 },
    { name: 'الأربعاء', appointments: 18 }, { name: 'الخميس', appointments: 6 },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-primary-50 dark:bg-primary-900/20 rounded-2xl flex items-center justify-center text-4xl">{myHospital.logo}</div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{myHospital.name}</h1>
            <p className="text-gray-500 text-sm">{myHospital.address}</p>
            <Badge variant={myHospital.status === 'active' ? 'success' : 'danger'} dot size="sm" className="mt-1">
              {myHospital.status === 'active' ? 'نشط' : 'متوقف'}
            </Badge>
          </div>
        </div>
        <Button icon={<Plus size={16} />} onClick={() => setAddDoctorModal(true)}>إضافة دكتور</Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="الأطباء" value={myHospital.doctors?.length || 0} icon={<Stethoscope />} color="blue" />
        <StatCard title="الموظفون" value={myHospital.staff?.length || 0} icon={<UserCog />} color="purple" />
        <StatCard title="مواعيد اليوم" value={todayAppts} icon={<Calendar />} color="green" />
        <StatCard title="في الانتظار" value={pendingAppts} icon={<Clock />} color="orange" />
      </div>

      {/* Chart */}
      <Card className="p-5">
        <h3 className="font-semibold text-gray-900 dark:text-white mb-4">المواعيد الأسبوعية</h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={statsData}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
            <XAxis dataKey="name" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip />
            <Bar dataKey="appointments" fill="#3b82f6" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      {/* Doctors List */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-gray-900 dark:text-white">الأطباء ({myHospital.doctors?.length || 0})</h3>
          <Button size="sm" variant="ghost" onClick={() => setAddDoctorModal(true)} icon={<Plus size={14} />}>إضافة</Button>
        </div>
        {(myHospital.doctors || []).length === 0
          ? <EmptyState icon="👨‍⚕️" title="لا يوجد أطباء" action={<Button onClick={() => setAddDoctorModal(true)}>إضافة أول دكتور</Button>} />
          : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {myHospital.doctors.map(d => (
                <Card key={d.id} className="p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-3 mb-3">
                    <Avatar name={d.name} size="lg" />
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-white text-sm">{d.name}</p>
                      <p className="text-xs text-primary-600">{SPECIALTIES[d.specialty] || d.specialty}</p>
                      {d.experience && <p className="text-xs text-gray-400">{d.experience} سنوات خبرة</p>}
                    </div>
                  </div>
                  {d.phone && <p className="text-xs text-gray-500 flex items-center gap-1"><Phone size={10} />{d.phone}</p>}
                  <Badge variant="success" size="xs" dot className="mt-2">نشط</Badge>
                </Card>
              ))}
            </div>
          )
        }
      </div>

      <AddDoctorModal isOpen={addDoctorModal} onClose={() => setAddDoctorModal(false)} hospitalId={myHospital.id} />
    </div>
  );
};

// ─── HOSPITAL STAFF DASHBOARD ─────────────────────────────────────────────────
const HospitalStaffHome = () => {
  const { currentUser, users, addNotification } = useAuthStore();
  const { hospitals, confirmAppointment } = useHospitalStore();
  const [prescModal, setPrescModal] = useState(null);
  const [labModal, setLabModal] = useState(false);
  const [selectedAppt, setSelectedAppt] = useState(null);

  const myHospital = hospitals[0]; // Staff sees first hospital
  const todayStr = new Date().toISOString().split('T')[0];
  const allAppts = myHospital?.appointments || [];
  const todayAppts = allAppts.filter(a => a.date === todayStr || a.status === 'pending');

  const handleConfirm = (appt, queue) => {
    confirmAppointment(myHospital.id, appt.id, queue);
    addNotification(appt.patientId, { title: 'تم تأكيد موعدك', message: `رقم دورك: ${queue} في ${myHospital.name}`, icon: '✅' });
    showToast(`تم تأكيد الموعد - دور #${queue}`, 'success');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">لوحة موظف المستشفى</h1>
          <p className="text-gray-500 text-sm">{myHospital?.name}</p>
        </div>
        <Badge variant="success" dot size="md">متصل</Badge>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="مواعيد اليوم" value={todayAppts.length} icon={<Calendar />} color="blue" />
        <StatCard title="في الانتظار" value={allAppts.filter(a => a.status === 'pending').length} icon={<Clock />} color="orange" />
        <StatCard title="مؤكدة" value={allAppts.filter(a => a.status === 'confirmed').length} icon={<CheckCircle />} color="green" />
        <StatCard title="مكتملة" value={allAppts.filter(a => a.status === 'completed').length} icon={<Activity />} color="purple" />
      </div>

      {/* Appointments Queue */}
      <Card className="p-5">
        <h3 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <ClipboardList size={20} className="text-primary-500" />
          قائمة المواعيد والطابور
        </h3>
        {todayAppts.length === 0
          ? <EmptyState icon="📋" title="لا توجد مواعيد اليوم" />
          : (
            <div className="space-y-3">
              {todayAppts.map((appt, idx) => {
                const patient = users.find(u => u.id === appt.patientId);
                const doctor = myHospital?.doctors?.find(d => d.id === appt.doctorId);
                return (
                  <div key={appt.id} className={`p-4 rounded-xl border-2 transition-all ${appt.status === 'confirmed' ? 'border-green-200 dark:border-green-700 bg-green-50 dark:bg-green-900/10' : 'border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800'}`}>
                    <div className="flex items-center justify-between gap-3 flex-wrap">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-lg font-bold text-primary-600">
                          {idx + 1}
                        </div>
                        <div>
                          <p className="font-semibold text-sm text-gray-900 dark:text-white">{patient?.name || 'مريض'}</p>
                          <p className="text-xs text-gray-500">{appt.time} · {doctor?.name || 'دكتور'}</p>
                          {appt.notes && <p className="text-xs text-gray-400 mt-0.5 truncate max-w-48">{appt.notes}</p>}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge variant={appt.status === 'confirmed' ? 'success' : appt.status === 'completed' ? 'primary' : 'warning'} size="xs" dot>
                          {appt.status === 'pending' ? 'انتظار' : appt.status === 'confirmed' ? `مؤكد #${appt.queueNumber}` : 'مكتمل'}
                        </Badge>
                        {appt.status === 'pending' && (
                          <Button size="xs" onClick={() => handleConfirm(appt, idx + 1)} icon={<CheckCircle size={12} />}>تأكيد</Button>
                        )}
                        {appt.status === 'confirmed' && (
                          <>
                            <Button size="xs" variant="success" onClick={() => { setSelectedAppt(appt); setPrescModal(true); }} icon={<FileText size={12} />}>
                              روشتة
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )
        }
      </Card>

      {selectedAppt && <PrescriptionModal isOpen={prescModal} onClose={() => { setPrescModal(false); setSelectedAppt(null); }} appointment={selectedAppt} hospitalId={myHospital?.id} />}
    </div>
  );
};

// ─── HOSPITAL DASHBOARDS ROUTER ───────────────────────────────────────────────
export const HospitalOwnerDashboard = () => (
  <MainLayout>
    <Routes>
      <Route index element={<HospitalOwnerHome />} />
      <Route path="doctors" element={<HospitalOwnerHome />} />
      <Route path="staff" element={<HospitalOwnerHome />} />
      <Route path="appointments" element={<HospitalOwnerHome />} />
      <Route path="stats" element={<HospitalOwnerHome />} />
    </Routes>
  </MainLayout>
);

export const HospitalStaffDashboard = () => (
  <MainLayout>
    <Routes>
      <Route index element={<HospitalStaffHome />} />
      <Route path="appointments" element={<HospitalStaffHome />} />
      <Route path="queue" element={<HospitalStaffHome />} />
    </Routes>
  </MainLayout>
);