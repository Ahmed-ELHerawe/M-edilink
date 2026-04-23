import React, { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import { FlaskConical, CheckCircle, Clock, Plus, FileText, Send, BarChart3 } from 'lucide-react';
import { useAuthStore, useLabStore, useAppStore } from '../../store';
import { usePaymentStore } from '../../store';
import { Card, StatCard, Button, Badge, Modal, Input, Textarea, EmptyState, showToast } from '../../components/ui';
import { MainLayout } from '../../components/layout';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

// ─── WRITE RESULTS MODAL ──────────────────────────────────────────────────────
const WriteResultsModal = ({ isOpen, onClose, order }) => {
  const { updateOrderStatus } = useLabStore();
  const { addNotification } = useAuthStore();
  const [results, setResults] = useState(
    (order?.tests || []).map(t => ({ name: t, value: '', unit: '', range: '', status: 'normal' }))
  );
  const [notes, setNotes] = useState('');

  const updateResult = (i, field, val) => setResults(prev => prev.map((r, idx) => idx === i ? { ...r, [field]: val } : r));

  const handleSubmit = () => {
    if (results.some(r => !r.value)) { showToast('أدخل جميع النتائج', 'error'); return; }
    updateOrderStatus(order.labId, order.id, 'completed', results.map(r => ({ ...r, doctorNotes: notes })));
    addNotification(order.patientId, { title: 'نتائج التحاليل جاهزة', message: 'تم رفع نتائج تحاليلك - يمكنك مراجعتها الآن', icon: '🔬' });
    showToast('تم رفع النتائج وإرسالها للمريض', 'success');
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="إدخال نتائج التحاليل" size="xl"
      footer={<div className="flex gap-2 justify-end"><Button variant="secondary" onClick={onClose}>إلغاء</Button><Button onClick={handleSubmit} icon={<Send size={16} />}>إرسال النتائج</Button></div>}
    >
      <div className="space-y-4">
        <div className="overflow-x-auto rounded-xl border border-gray-100 dark:border-gray-700">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-gray-700/50">
              <tr>
                {['التحليل', 'النتيجة', 'الوحدة', 'النطاق الطبيعي', 'الحالة'].map((h, i) => (
                  <th key={i} className="px-3 py-2.5 text-start text-xs font-semibold text-gray-500 uppercase whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-gray-700">
              {results.map((r, i) => (
                <tr key={i} className="bg-white dark:bg-gray-800">
                  <td className="px-3 py-2">
                    <span className="font-medium text-gray-700 dark:text-gray-300 text-xs">{r.name}</span>
                  </td>
                  <td className="px-3 py-2">
                    <Input placeholder="القيمة" value={r.value} onChange={e => updateResult(i, 'value', e.target.value)} className="w-24" />
                  </td>
                  <td className="px-3 py-2">
                    <Input placeholder="mg/dL" value={r.unit} onChange={e => updateResult(i, 'unit', e.target.value)} className="w-24" />
                  </td>
                  <td className="px-3 py-2">
                    <Input placeholder="70-100" value={r.range} onChange={e => updateResult(i, 'range', e.target.value)} className="w-28" />
                  </td>
                  <td className="px-3 py-2">
                    <select value={r.status} onChange={e => updateResult(i, 'status', e.target.value)}
                      className="text-xs border border-gray-200 dark:border-gray-700 rounded-lg px-2 py-1.5 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-1 focus:ring-primary-500">
                      <option value="normal">طبيعي</option>
                      <option value="high">مرتفع</option>
                      <option value="low">منخفض</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Textarea label="ملاحظات المعمل" placeholder="أي ملاحظات إضافية للمريض..." rows={2} value={notes} onChange={e => setNotes(e.target.value)} />
      </div>
    </Modal>
  );
};

// ─── LAB OWNER HOME ───────────────────────────────────────────────────────────
const LabOwnerHome = () => {
  const { currentUser } = useAuthStore();
  const { labs } = useLabStore();

  const myLab = labs.find(l => l.ownerId === currentUser?.id) || labs[0];
  if (!myLab) return <EmptyState icon="🔬" title="لا يوجد معمل مرتبط بحسابك" />;

  const orders = myLab.orders || [];
  const statsData = [
    { name: 'السبت', orders: 5 }, { name: 'الأحد', orders: 8 },
    { name: 'الاثنين', orders: 12 }, { name: 'الثلاثاء', orders: 7 },
    { name: 'الأربعاء', orders: 15 }, { name: 'الخميس', orders: 4 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <div className="w-16 h-16 bg-teal-50 dark:bg-teal-900/20 rounded-2xl flex items-center justify-center text-4xl">{myLab.logo}</div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{myLab.name}</h1>
          <p className="text-gray-500 text-sm">{myLab.address}</p>
          <Badge variant="success" dot size="sm" className="mt-1">نشط</Badge>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="إجمالي الطلبات" value={orders.length} icon={<FlaskConical />} color="teal" />
        <StatCard title="في الانتظار" value={orders.filter(o => o.status === 'pending').length} icon={<Clock />} color="orange" />
        <StatCard title="جاري التحضير" value={orders.filter(o => o.status === 'in_progress').length} icon={<FileText />} color="blue" />
        <StatCard title="مكتملة" value={orders.filter(o => o.status === 'completed').length} icon={<CheckCircle />} color="green" />
      </div>

      <Card className="p-5">
        <h3 className="font-semibold text-gray-900 dark:text-white mb-4">الطلبات الأسبوعية</h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={statsData}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
            <XAxis dataKey="name" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip />
            <Bar dataKey="orders" fill="#14b8a6" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      <Card className="p-5">
        <h3 className="font-bold text-gray-900 dark:text-white mb-4">الخدمات المتاحة</h3>
        <div className="flex flex-wrap gap-2">
          {myLab.services?.map(s => <Badge key={s} variant="info">{s}</Badge>)}
        </div>
        <div className="flex gap-4 mt-4 text-sm text-gray-600 dark:text-gray-400">
          {myLab.homeVisit && <span className="flex items-center gap-1.5">✅ زيارة منزلية متاحة</span>}
          {myLab.express && <span className="flex items-center gap-1.5">⚡ خدمة سريعة متاحة</span>}
        </div>
      </Card>
    </div>
  );
};

// ─── LAB STAFF HOME ───────────────────────────────────────────────────────────
const LabStaffHome = () => {
  const { users } = useAuthStore();
  const { labs, updateOrderStatus } = useLabStore();
  const [resultsModal, setResultsModal] = useState(null);

  const myLab = labs[0];
  const orders = myLab?.orders || [];

  const handleStart = (order) => {
    updateOrderStatus(myLab.id, order.id, 'in_progress');
    showToast('تم بدء تحضير التحليل', 'info');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">لوحة موظف المعمل</h1>
        <p className="text-sm text-gray-500">{myLab?.name}</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard title="جديدة" value={orders.filter(o => o.status === 'pending').length} icon={<Clock />} color="orange" />
        <StatCard title="جاري التحضير" value={orders.filter(o => o.status === 'in_progress').length} icon={<FlaskConical />} color="blue" />
        <StatCard title="مكتملة اليوم" value={orders.filter(o => o.status === 'completed').length} icon={<CheckCircle />} color="green" />
      </div>

      <Card className="p-5">
        <h3 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <FlaskConical size={20} className="text-teal-500" />
          طلبات التحاليل
        </h3>
        {orders.length === 0
          ? <EmptyState icon="🔬" title="لا توجد طلبات حالياً" />
          : (
            <div className="space-y-3">
              {orders.map(order => {
                const patient = users.find(u => u.id === order.patientId);
                return (
                  <div key={order.id} className={`p-4 rounded-xl border-2 transition-all ${
                    order.status === 'completed' ? 'border-green-100 dark:border-green-800 bg-green-50/50 dark:bg-green-900/5' :
                    order.status === 'in_progress' ? 'border-blue-100 dark:border-blue-800 bg-blue-50/50 dark:bg-blue-900/5' :
                    'border-gray-100 dark:border-gray-700'
                  }`}>
                    <div className="flex items-start justify-between gap-3 flex-wrap">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-teal-100 dark:bg-teal-900/30 rounded-xl flex items-center justify-center text-xl flex-shrink-0">🔬</div>
                        <div>
                          <p className="font-semibold text-sm text-gray-900 dark:text-white">{patient?.name || 'مريض'}</p>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {order.tests?.map(t => <Badge key={t} size="xs" variant="info">{t}</Badge>)}
                          </div>
                          <div className="flex gap-2 mt-1.5">
                            {order.homeVisit && <Badge size="xs" variant="purple">🏠 منزلي</Badge>}
                            {order.express && <Badge size="xs" variant="warning">⚡ سريع</Badge>}
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <Badge variant={order.status === 'completed' ? 'success' : order.status === 'in_progress' ? 'info' : 'warning'} dot size="sm">
                          {order.status === 'pending' ? 'جديد' : order.status === 'in_progress' ? 'جاري' : 'مكتمل'}
                        </Badge>
                        <div className="flex gap-1">
                          {order.status === 'pending' && (
                            <Button size="xs" variant="secondary" onClick={() => handleStart(order)}>ابدأ</Button>
                          )}
                          {order.status === 'in_progress' && (
                            <Button size="xs" onClick={() => setResultsModal(order)} icon={<FileText size={12} />}>أدخل النتائج</Button>
                          )}
                          {order.status === 'completed' && (
                            <Badge variant="success" size="xs">✓ تم الإرسال</Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )
        }
      </Card>

      {resultsModal && <WriteResultsModal isOpen={!!resultsModal} onClose={() => setResultsModal(null)} order={resultsModal} />}
    </div>
  );
};

// ─── LAB ROUTERS ─────────────────────────────────────────────────────────────
export const LabOwnerDashboard = () => (
  <MainLayout>
    <Routes>
      <Route index element={<LabOwnerHome />} />
      <Route path="orders" element={<LabOwnerHome />} />
      <Route path="staff" element={<LabOwnerHome />} />
      <Route path="stats" element={<LabOwnerHome />} />
    </Routes>
  </MainLayout>
);

export const LabStaffDashboard = () => (
  <MainLayout>
    <Routes>
      <Route index element={<LabStaffHome />} />
      <Route path="orders" element={<LabStaffHome />} />
      <Route path="results" element={<LabStaffHome />} />
    </Routes>
  </MainLayout>
);