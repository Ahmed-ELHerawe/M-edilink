import React, { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import { Users, Building2, FlaskConical, Activity, Shield, Calendar, CheckCircle, Clock, Stethoscope, FileText, Plus, Trash2 } from 'lucide-react';
import { useAuthStore, useHospitalStore, useLabStore, useAppStore } from '../../store';
import { usePaymentStore } from '../../store';
import { Card, StatCard, Button, Badge, Modal, Input, Textarea, EmptyState, Avatar, showToast, Table } from '../../components/ui';
import { MainLayout } from '../../components/layout';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

// ─── ADMIN DASHBOARD ──────────────────────────────────────────────────────────
const AdminHome = () => {
  const { users } = useAuthStore();
  const { hospitals } = useHospitalStore();
  const { labs } = useLabStore();
  const [activeTab, setActiveTab] = useState('users');

  const totalAppts = hospitals.flatMap(h => h.appointments).length;
  const totalLabOrders = labs.flatMap(l => l.orders).length;

  const roleData = [
    { name: 'مرضى', value: users.filter(u => u.role === 'patient').length, color: '#3b82f6' },
    { name: 'أطباء', value: users.filter(u => u.role === 'doctor').length, color: '#22c55e' },
    { name: 'موظفو المستشفيات', value: users.filter(u => u.role === 'hospital_staff').length, color: '#a855f7' },
    { name: 'موظفو المعامل', value: users.filter(u => u.role === 'lab_staff').length, color: '#f97316' },
    { name: 'أصحاب مستشفيات', value: users.filter(u => u.role === 'hospital_owner').length, color: '#14b8a6' },
    { name: 'أصحاب معامل', value: users.filter(u => u.role === 'lab_owner').length, color: '#ec4899' },
  ].filter(d => d.value > 0);

  const weeklyData = [
    { day: 'السبت', users: 3, appts: 8 }, { day: 'الأحد', users: 5, appts: 12 },
    { day: 'الاثنين', users: 8, appts: 18 }, { day: 'الثلاثاء', users: 4, appts: 9 },
    { day: 'الأربعاء', users: 12, appts: 22 }, { day: 'الخميس', users: 6, appts: 14 },
  ];

  const userColumns = [
    { header: 'المستخدم', render: u => <div className="flex items-center gap-2"><Avatar name={u.name} size="sm" src={u.avatar} /><div><p className="font-medium text-sm">{u.name}</p><p className="text-xs text-gray-400">{u.email}</p></div></div> },
    { header: 'الدور', render: u => {
      const labels = { patient: 'مريض', doctor: 'دكتور', admin: 'مدير', hospital_owner: 'صاحب مستشفى', hospital_staff: 'موظف مستشفى', lab_owner: 'صاحب معمل', lab_staff: 'موظف معمل' };
      return <Badge variant="primary" size="xs">{labels[u.role] || u.role}</Badge>;
    }},
    { header: 'تاريخ التسجيل', render: u => <span className="text-xs text-gray-500">{new Date(u.createdAt).toLocaleDateString('ar-EG')}</span> },
    { header: 'الحالة', render: () => <Badge variant="success" dot size="xs">نشط</Badge> },
  ];

  const hospitalColumns = [
    { header: 'المستشفى', render: h => <div className="flex items-center gap-2"><span className="text-2xl">{h.logo}</span><div><p className="font-medium text-sm">{h.name}</p><p className="text-xs text-gray-400">{h.address}</p></div></div> },
    { header: 'الأطباء', render: h => h.doctors?.length || 0 },
    { header: 'المواعيد', render: h => h.appointments?.length || 0 },
    { header: 'الحالة', render: h => <Badge variant={h.status === 'active' ? 'success' : 'danger'} dot size="xs">{h.status === 'active' ? 'نشط' : 'متوقف'}</Badge> },
  ];

  const labColumns = [
    { header: 'المعمل', render: l => <div className="flex items-center gap-2"><span className="text-2xl">{l.logo}</span><div><p className="font-medium text-sm">{l.name}</p><p className="text-xs text-gray-400">{l.address}</p></div></div> },
    { header: 'الطلبات', render: l => l.orders?.length || 0 },
    { header: 'الزيارة المنزلية', render: l => l.homeVisit ? '✅' : '❌' },
    { header: 'الحالة', render: l => <Badge variant={l.status === 'active' ? 'success' : 'danger'} dot size="xs">نشط</Badge> },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3 p-5 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl text-white">
        <Shield size={32} />
        <div>
          <h1 className="text-xl font-bold">لوحة مدير النظام</h1>
          <p className="text-indigo-200 text-sm">إدارة شاملة لكل مكونات المنصة</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="إجمالي المستخدمين" value={users.length} icon={<Users />} color="blue" trend={12} />
        <StatCard title="المستشفيات" value={hospitals.length} icon={<Building2 />} color="purple" />
        <StatCard title="المعامل" value={labs.length} icon={<FlaskConical />} color="teal" />
        <StatCard title="المواعيد" value={totalAppts} icon={<Calendar />} color="green" trend={8} />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card className="p-5">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">توزيع المستخدمين</h3>
          {roleData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={roleData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                  {roleData.map((entry, index) => <Cell key={index} fill={entry.color} />)}
                </Pie>
                <Tooltip formatter={(v, n) => [v, n]} />
              </PieChart>
            </ResponsiveContainer>
          ) : <EmptyState icon="👥" title="لا يوجد مستخدمون" />}
          <div className="flex flex-wrap gap-2 mt-2 justify-center">
            {roleData.map(d => (
              <div key={d.name} className="flex items-center gap-1 text-xs text-gray-600 dark:text-gray-400">
                <span className="w-2 h-2 rounded-full" style={{ background: d.color }} />
                {d.name} ({d.value})
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">النشاط الأسبوعي</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={weeklyData}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
              <XAxis dataKey="day" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip />
              <Bar dataKey="users" fill="#6366f1" radius={[3, 3, 0, 0]} name="مستخدمون" />
              <Bar dataKey="appts" fill="#22c55e" radius={[3, 3, 0, 0]} name="مواعيد" />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Tables */}
      <Card className="p-5">
        <div className="flex gap-2 mb-4">
          {['users', 'hospitals', 'labs'].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`px-4 py-1.5 rounded-xl text-sm font-medium transition-all ${activeTab === tab ? 'bg-primary-600 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'}`}>
              {tab === 'users' ? `المستخدمون (${users.length})` : tab === 'hospitals' ? `المستشفيات (${hospitals.length})` : `المعامل (${labs.length})`}
            </button>
          ))}
        </div>
        {activeTab === 'users' && <Table columns={userColumns} data={users} />}
        {activeTab === 'hospitals' && <Table columns={hospitalColumns} data={hospitals} />}
        {activeTab === 'labs' && <Table columns={labColumns} data={labs} />}
      </Card>
    </div>
  );
};

export const AdminDashboard = () => (
  <MainLayout>
    <Routes>
      <Route index element={<AdminHome />} />
      <Route path="users" element={<AdminHome />} />
      <Route path="hospitals" element={<AdminHome />} />
      <Route path="labs" element={<AdminHome />} />
      <Route path="stats" element={<AdminHome />} />
    </Routes>
  </MainLayout>
);

// ─── DOCTOR DASHBOARD ─────────────────────────────────────────────────────────
const DoctorHome = () => {
  const { currentUser, users } = useAuthStore();
  const { hospitals } = useHospitalStore();
  const [prescModal, setPrescModal] = useState(null);
  const [schedModal, setSchedModal] = useState(false);

  const myAppointments = hospitals.flatMap(h =>
    (h.appointments || []).filter(a => a.doctorId === currentUser?.id).map(a => ({ ...a, hospitalName: h.name, hospitalId: h.id }))
  );

  const pending = myAppointments.filter(a => a.status === 'pending' || a.status === 'confirmed');
  const completed = myAppointments.filter(a => a.status === 'completed');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Avatar name={currentUser?.name} size="xl" src={currentUser?.avatar} />
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">{currentUser?.name}</h1>
            <p className="text-primary-600 text-sm">طبيب</p>
            <Badge variant="success" dot className="mt-1">نشط</Badge>
          </div>
        </div>
        <Button size="sm" variant="outline" onClick={() => setSchedModal(true)} icon={<Calendar size={14} />}>جدول العمل</Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="مواعيد اليوم" value={pending.length} icon={<Calendar />} color="blue" />
        <StatCard title="مكتملة" value={completed.length} icon={<CheckCircle />} color="green" />
        <StatCard title="المرضى" value={new Set(myAppointments.map(a => a.patientId)).size} icon={<Users />} color="purple" />
        <StatCard title="الروشتات" value={completed.filter(a => a.prescription).length} icon={<FileText />} color="orange" />
      </div>

      <Card className="p-5">
        <h3 className="font-bold text-gray-900 dark:text-white mb-4">مواعيدي</h3>
        {myAppointments.length === 0
          ? <EmptyState icon="📅" title="لا توجد مواعيد" description="لم يتم تعيينك في مستشفى بعد" />
          : (
            <div className="space-y-3">
              {myAppointments.slice(0, 10).map(appt => {
                const patient = users.find(u => u.id === appt.patientId);
                return (
                  <div key={appt.id} className="p-4 rounded-xl border border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 hover:shadow-sm transition-shadow">
                    <div className="flex items-center justify-between gap-3 flex-wrap">
                      <div className="flex items-center gap-3">
                        <Avatar name={patient?.name} size="md" src={patient?.avatar} />
                        <div>
                          <p className="font-semibold text-sm text-gray-900 dark:text-white">{patient?.name || 'مريض'}</p>
                          <p className="text-xs text-gray-500">{appt.hospitalName} · {appt.date} · {appt.time}</p>
                          {appt.notes && <p className="text-xs text-gray-400 mt-0.5">{appt.notes}</p>}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={appt.status === 'confirmed' ? 'success' : appt.status === 'completed' ? 'primary' : 'warning'} size="xs" dot>
                          {appt.status === 'pending' ? 'انتظار' : appt.status === 'confirmed' ? 'مؤكد' : 'مكتمل'}
                        </Badge>
                        {appt.status === 'pending' && (
                          <Button size="xs" variant="success" onClick={() => {
                            const hosp = hospitals.find(h => h.appointments?.some(a => a.id === appt.id));
                            if (hosp) { const qn = hosp.appointments.filter(a=>a.status==='confirmed').length + 1; useHospitalStore.getState().confirmAppointment(hosp.id, appt.id, qn); addNotification(appt.patientId, {title:'تم تأكيد موعدك ✅', message:`دورك: #${qn} في ${hosp.name}`, icon:'📅', type:'appointment'}); } }}>
                            تأكيد
                          </Button>
                        )}
                        {appt.status === 'confirmed' && !appt.prescription && (
                          <Button size="xs" onClick={() => setPrescModal(appt)} icon={<FileText size={12} />}>كتابة روشتة</Button>
                        )}
                        {appt.prescription && <Badge variant="success" size="xs">✓ روشتة مكتوبة</Badge>}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )
        }
      </Card>

      {/* Prescription Modal */}
      {prescModal && (
        <DoctorPrescriptionModal isOpen={!!prescModal} onClose={() => setPrescModal(null)} appointment={prescModal} />
      )}
    </div>
  );
};

const DoctorPrescriptionModal = ({ isOpen, onClose, appointment }) => {
  const { addPrescription, hospitals } = useHospitalStore();
  const { addNotification } = useAuthStore();
  const [form, setForm] = useState({ diagnosis: '', medications: [{ name: '', dosage: '', frequency: '', duration: '' }], notes: '', labTests: [] });

  const LAB_TESTS = ['تحليل دم كامل', 'سكر صائم', 'وظائف كلى', 'وظائف كبد', 'هرمونات', 'صورة دهنيات'];
  const toggleTest = (t) => setForm(f => ({ ...f, labTests: f.labTests.includes(t) ? f.labTests.filter(x => x !== t) : [...f.labTests, t] }));

  const handleSubmit = () => {
    if (!form.diagnosis) { showToast('أدخل التشخيص', 'error'); return; }
    const hospital = hospitals.find(h => h.appointments?.some(a => a.id === appointment.id));
    if (hospital) {
      addPrescription(hospital.id, appointment.id, form);
      addNotification(appointment.patientId, { title: 'روشتة طبية جديدة', message: 'أضاف طبيبك روشتة جديدة لملفك الطبي', icon: '💊' });
    }
    showToast('تم حفظ الروشتة', 'success');
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="كتابة الروشتة الطبية" size="lg"
      footer={<div className="flex gap-2 justify-end"><Button variant="secondary" onClick={onClose}>إلغاء</Button><Button onClick={handleSubmit}>حفظ الروشتة</Button></div>}
    >
      <div className="space-y-4">
        <Textarea label="التشخيص" placeholder="التشخيص الطبي..." rows={2} value={form.diagnosis} onChange={e => setForm({ ...form, diagnosis: e.target.value })} />
        {form.medications.map((med, i) => (
          <div key={i} className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-xl space-y-2">
            <p className="text-xs font-medium text-gray-500">دواء {i + 1}</p>
            <Input placeholder="اسم الدواء" value={med.name} onChange={e => setForm(f => ({ ...f, medications: f.medications.map((m, idx) => idx === i ? { ...m, name: e.target.value } : m) }))} />
            <div className="grid grid-cols-3 gap-2">
              <Input placeholder="الجرعة" value={med.dosage} onChange={e => setForm(f => ({ ...f, medications: f.medications.map((m, idx) => idx === i ? { ...m, dosage: e.target.value } : m) }))} />
              <Input placeholder="التكرار" value={med.frequency} onChange={e => setForm(f => ({ ...f, medications: f.medications.map((m, idx) => idx === i ? { ...m, frequency: e.target.value } : m) }))} />
              <Input placeholder="المدة" value={med.duration} onChange={e => setForm(f => ({ ...f, medications: f.medications.map((m, idx) => idx === i ? { ...m, duration: e.target.value } : m) }))} />
            </div>
          </div>
        ))}
        <Button size="sm" variant="ghost" onClick={() => setForm(f => ({ ...f, medications: [...f.medications, { name: '', dosage: '', frequency: '', duration: '' }] }))} icon={<Plus size={14} />}>إضافة دواء</Button>

        <div>
          <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">طلب تحاليل (اختياري)</p>
          <div className="flex flex-wrap gap-2">
            {LAB_TESTS.map(t => (
              <button key={t} onClick={() => toggleTest(t)}
                className={`px-2.5 py-1 rounded-xl text-xs font-medium transition-all ${form.labTests.includes(t) ? 'bg-teal-600 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'}`}>
                {t}
              </button>
            ))}
          </div>
        </div>
        <Textarea label="ملاحظات" placeholder="تعليمات للمريض..." rows={2} value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
      </div>
    </Modal>
  );
};

export const DoctorDashboard = () => (
  <MainLayout>
    <Routes>
      <Route index element={<DoctorHome />} />
      <Route path="appointments" element={<DoctorHome />} />
      <Route path="patients" element={<DoctorHome />} />
      <Route path="schedule" element={<DoctorHome />} />
      <Route path="prescriptions" element={<DoctorHome />} />
    </Routes>
  </MainLayout>
);