import React, { useState } from 'react';
import { Pill, QrCode, Check, Clock, Search, AlertCircle } from 'lucide-react';
import { useAuthStore, useHospitalStore } from '../../store';
import { Card, Button, Badge, Input, EmptyState, Avatar, showToast } from '../../components/ui';
import { MainLayout } from '../../components/layout';

// ─── PATIENT PRESCRIPTIONS PAGE ───────────────────────────────────────────────
export const MyPrescriptionsPage = () => {
  const { currentUser } = useAuthStore();
  const { hospitals } = useHospitalStore();

  const allPrescriptions = hospitals.flatMap(h =>
    (h.appointments || [])
      .filter(a => a.patientId === currentUser?.id && a.prescription)
      .map(a => ({
        ...a.prescription,
        appointmentId: a.id,
        date: a.date,
        doctorName: a.doctorName,
        hospitalName: h.name,
        status: a.status,
      }))
  );

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-3 p-5 bg-gradient-to-r from-green-600 to-teal-600 rounded-2xl text-white">
          <Pill size={32} /><div><h1 className="text-xl font-bold">وصفاتي الطبية</h1><p className="text-green-200 text-sm">{allPrescriptions.length} وصفة</p></div>
        </div>
        {allPrescriptions.length === 0
          ? <EmptyState icon="💊" title="لا توجد وصفات طبية" description="ستظهر هنا الوصفات الطبية بعد زيارة الطبيب" />
          : <div className="space-y-4">
              {allPrescriptions.map((rx, i) => (
                <Card key={i} className="p-5">
                  <div className="flex items-start justify-between gap-3 flex-wrap mb-4">
                    <div>
                      <p className="font-bold text-gray-900 dark:text-white">{rx.doctorName}</p>
                      <p className="text-sm text-gray-500">{rx.hospitalName} · {rx.date}</p>
                    </div>
                    <div className="text-left">
                      <p className="text-xs text-gray-400 font-mono">QR: RX-{i+1000}</p>
                      <div className="w-12 h-12 bg-gray-100 dark:bg-gray-700 rounded-xl flex items-center justify-center mt-1">
                        <QrCode size={24} className="text-gray-500" />
                      </div>
                    </div>
                  </div>
                  <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl mb-3">
                    <p className="text-xs font-bold text-blue-700 dark:text-blue-400 mb-1">التشخيص</p>
                    <p className="text-sm text-gray-700 dark:text-gray-300">{rx.diagnosis}</p>
                  </div>
                  {(rx.medications || []).filter(m => m.name).map((med, mi) => (
                    <div key={mi} className="flex items-center gap-3 p-3 border border-gray-100 dark:border-gray-700 rounded-xl mb-2">
                      <div className="w-8 h-8 bg-orange-100 dark:bg-orange-900/30 rounded-lg flex items-center justify-center text-base">💊</div>
                      <div className="flex-1">
                        <p className="font-semibold text-sm text-gray-900 dark:text-white">{med.name}</p>
                        <p className="text-xs text-gray-500">{med.dosage} · {med.frequency} · {med.duration}</p>
                      </div>
                    </div>
                  ))}
                  {rx.labTests?.length > 0 && (
                    <div className="mt-3">
                      <p className="text-xs font-bold text-gray-600 dark:text-gray-400 mb-2">تحاليل مطلوبة:</p>
                      <div className="flex flex-wrap gap-2">
                        {rx.labTests.map((t, ti) => (
                          <span key={ti} className="px-2.5 py-1 bg-teal-50 dark:bg-teal-900/20 text-teal-700 dark:text-teal-400 rounded-xl text-xs">🔬 {t}</span>
                        ))}
                      </div>
                    </div>
                  )}
                  {rx.notes && <p className="text-xs text-gray-500 mt-3 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-xl">📝 {rx.notes}</p>}
                </Card>
              ))}
            </div>
        }
      </div>
    </MainLayout>
  );
};

// ─── MEDICINE REMINDERS PAGE ──────────────────────────────────────────────────
export const MedicineRemindersPage = () => {
  const { currentUser, addNotification } = useAuthStore();
  const { hospitals } = useHospitalStore();
  const [reminders, setReminders] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: '', dosage: '', times: ['08:00'], notes: '' });

  const myMeds = hospitals.flatMap(h =>
    (h.appointments || [])
      .filter(a => a.patientId === currentUser?.id && a.prescription)
      .flatMap(a => (a.prescription.medications || []).filter(m => m.name))
  );

  const addReminder = () => {
    if (!form.name) { showToast('أدخل اسم الدواء', 'error'); return; }
    const r = { ...form, id: Date.now().toString(), active: true, createdAt: new Date().toISOString() };
    setReminders(p => [...p, r]);
    addNotification(currentUser.id, { title: 'تذكير دواء مضاف', message: `تذكير: ${form.name} - ${form.times.join(', ')}`, icon: '⏰', type: 'prescription' });
    showToast('تم إضافة التذكير', 'success');
    setForm({ name: '', dosage: '', times: ['08:00'], notes: '' });
    setShowAdd(false);
  };

  const toggleReminder = (id) => setReminders(p => p.map(r => r.id === id ? { ...r, active: !r.active } : r));
  const deleteReminder = (id) => setReminders(p => p.filter(r => r.id !== id));

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between p-5 bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl text-white">
          <div className="flex items-center gap-3"><Clock size={28}/><div><h1 className="text-xl font-bold">تذكيرات الدواء</h1><p className="text-orange-100 text-sm">{reminders.filter(r=>r.active).length} تذكير نشط</p></div></div>
          <Button variant="secondary" size="sm" onClick={() => setShowAdd(true)}>+ إضافة</Button>
        </div>

        {myMeds.length > 0 && !showAdd && (
          <Card className="p-4">
            <p className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-3">💊 أدويتك الحالية (من الروشتات)</p>
            <div className="space-y-2">
              {myMeds.slice(0,5).map((med, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                  <div><p className="text-sm font-semibold text-gray-900 dark:text-white">{med.name}</p><p className="text-xs text-gray-500">{med.dosage} · {med.frequency}</p></div>
                  <Button size="xs" variant="outline" onClick={() => { setForm(f=>({...f, name: med.name, dosage: med.dosage})); setShowAdd(true); }}>إضافة تذكير</Button>
                </div>
              ))}
            </div>
          </Card>
        )}

        {showAdd && (
          <Card className="p-5">
            <h3 className="font-bold text-gray-900 dark:text-white mb-4">تذكير جديد</h3>
            <div className="space-y-3">
              <Input label="اسم الدواء" placeholder="باراسيتامول" value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))} />
              <Input label="الجرعة" placeholder="500mg" value={form.dosage} onChange={e=>setForm(f=>({...f,dosage:e.target.value}))} />
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">أوقات التذكير</label>
                <div className="flex gap-2 flex-wrap">
                  {form.times.map((t,i)=>(
                    <div key={i} className="flex items-center gap-1">
                      <input type="time" value={t} onChange={e=>setForm(f=>({...f,times:f.times.map((x,xi)=>xi===i?e.target.value:x)}))} className="px-2 py-1.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500" />
                      {form.times.length > 1 && <button onClick={()=>setForm(f=>({...f,times:f.times.filter((_,xi)=>xi!==i)}))} className="text-red-400 hover:text-red-600">×</button>}
                    </div>
                  ))}
                  <Button size="xs" variant="ghost" onClick={()=>setForm(f=>({...f,times:[...f.times,'12:00']}))}>+ وقت</Button>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="secondary" onClick={()=>setShowAdd(false)} className="flex-1">إلغاء</Button>
                <Button onClick={addReminder} className="flex-1">حفظ التذكير</Button>
              </div>
            </div>
          </Card>
        )}

        {reminders.length === 0 && !showAdd
          ? <EmptyState icon="⏰" title="لا توجد تذكيرات" description="أضف تذكيرات لمواعيد أدويتك" action={<Button onClick={()=>setShowAdd(true)}>إضافة تذكير</Button>} />
          : <div className="space-y-3">
              {reminders.map(r => (
                <Card key={r.id} className={`p-4 transition-all ${!r.active ? 'opacity-50' : ''}`}>
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg ${r.active ? 'bg-orange-100 dark:bg-orange-900/30' : 'bg-gray-100 dark:bg-gray-700'}`}>💊</div>
                    <div className="flex-1">
                      <p className="font-bold text-gray-900 dark:text-white">{r.name}</p>
                      {r.dosage && <p className="text-xs text-gray-500">{r.dosage}</p>}
                      <div className="flex gap-2 mt-1 flex-wrap">
                        {r.times.map((t,i)=><span key={i} className="px-2 py-0.5 bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400 rounded-lg text-xs font-mono">⏰ {t}</span>)}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={()=>toggleReminder(r.id)}
                        className={`w-11 h-6 rounded-full transition-all ${r.active?'bg-primary-600':'bg-gray-200 dark:bg-gray-700'} relative`}>
                        <div className={`w-5 h-5 bg-white rounded-full shadow-sm absolute top-0.5 transition-all ${r.active?'right-0.5':'left-0.5'}`} />
                      </button>
                      <button onClick={()=>deleteReminder(r.id)} className="text-red-400 hover:text-red-600 text-sm">🗑</button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
        }
      </div>
    </MainLayout>
  );
};
