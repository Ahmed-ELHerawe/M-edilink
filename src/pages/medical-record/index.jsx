import React, { useState, useRef } from 'react';
import {
  FileText, Download, Printer, User, Activity, Calendar,
  FlaskConical, Pill, Heart, Droplets, Scale, CheckCircle,
  Shield, Phone, Mail, MapPin, Clock,
} from 'lucide-react';
import { useAuthStore, useHospitalStore, useLabStore } from '../../store';
import { MainLayout } from '../../components/layout';
import { Card, Button, Badge, StatCard } from '../../components/ui';

// ─── PRINT STYLES (injected dynamically) ─────────────────────────────────────
const PRINT_CSS = `
  @media print {
    body * { visibility: hidden; }
    #medical-record-print, #medical-record-print * { visibility: visible; }
    #medical-record-print { position: fixed; inset: 0; padding: 24px; background: white; z-index: 9999; }
    .no-print { display: none !important; }
    .page-break { page-break-before: always; }
    * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  }
`;

// ─── SECTION HEADER ───────────────────────────────────────────────────────────
const SectionHeader = ({ icon, title, count }) => (
  <div className="flex items-center gap-3 mb-4 pb-3 border-b-2 border-primary-100 dark:border-primary-900/30">
    <div className="w-9 h-9 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center text-primary-600 dark:text-primary-400">
      {icon}
    </div>
    <h3 className="text-base font-bold text-gray-900 dark:text-white flex-1">{title}</h3>
    {count !== undefined && (
      <Badge variant="primary" size="xs">{count} سجل</Badge>
    )}
  </div>
);

// ─── VITALS SUMMARY ───────────────────────────────────────────────────────────
const VitalsSummary = ({ vitals }) => {
  const lastSugar = vitals?.sugar?.slice(-1)[0];
  const lastPressure = vitals?.pressure?.slice(-1)[0];
  const lastWeight = vitals?.weight?.slice(-1)[0];

  const items = [
    { label: 'آخر قراءة سكر', value: lastSugar?.value, unit: 'mg/dL', icon: <Droplets size={16} />, color: 'red' },
    { label: 'آخر قراءة ضغط', value: lastPressure?.value, unit: 'mmHg', icon: <Activity size={16} />, color: 'blue' },
    { label: 'آخر وزن مسجل', value: lastWeight?.value, unit: 'kg', icon: <Scale size={16} />, color: 'purple' },
  ];

  return (
    <div className="grid grid-cols-3 gap-3">
      {items.map((item, i) => (
        <div key={i} className={`p-3 rounded-xl bg-${item.color}-50 dark:bg-${item.color}-900/10 border border-${item.color}-100 dark:border-${item.color}-800/30`}>
          <div className={`text-${item.color}-500 mb-1`}>{item.icon}</div>
          <p className="text-xs text-gray-500 dark:text-gray-400">{item.label}</p>
          {item.value
            ? <p className="text-base font-bold text-gray-900 dark:text-white mt-0.5">{item.value} <span className="text-xs font-normal text-gray-400">{item.unit}</span></p>
            : <p className="text-sm text-gray-400 mt-0.5">لا يوجد</p>
          }
        </div>
      ))}
    </div>
  );
};

// ─── MAIN PAGE ────────────────────────────────────────────────────────────────
export const MedicalRecordPage = () => {
  const { currentUser } = useAuthStore();
  const { getAppointmentsByPatient } = useHospitalStore();
  const { getOrdersByPatient } = useLabStore();
  const printRef = useRef(null);
  const [printing, setPrinting] = useState(false);
  const [sections, setSections] = useState({
    personal: true, vitals: true, appointments: true,
    prescriptions: true, labs: true,
  });

  const appointments = getAppointmentsByPatient(currentUser?.id) || [];
  const labOrders = getOrdersByPatient(currentUser?.id) || [];
  const prescriptions = appointments.filter(a => a.prescription).map(a => ({ ...a.prescription, hospitalName: a.hospitalName, date: a.date }));
  const vitals = currentUser?.vitals || {};

  const completedAppts = appointments.filter(a => a.status === 'completed');
  const completedLabs = labOrders.filter(o => o.status === 'completed');

  const handlePrint = () => {
    // Inject print CSS
    let style = document.getElementById('print-style');
    if (!style) {
      style = document.createElement('style');
      style.id = 'print-style';
      document.head.appendChild(style);
    }
    style.textContent = PRINT_CSS;
    setPrinting(true);
    setTimeout(() => {
      window.print();
      setPrinting(false);
    }, 300);
  };

  const toggleSection = (key) => setSections(s => ({ ...s, [key]: !s[key] }));

  const sectionList = [
    { key: 'personal', label: 'البيانات الشخصية' },
    { key: 'vitals', label: 'المؤشرات الصحية' },
    { key: 'appointments', label: 'سجل المواعيد' },
    { key: 'prescriptions', label: 'الروشتات الطبية' },
    { key: 'labs', label: 'نتائج التحاليل' },
  ];

  return (
    <MainLayout>
      <div className="max-w-4xl mx-auto space-y-5">
        {/* Page Header */}
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <FileText size={22} className="text-primary-600" />
              الملف الطبي الإلكتروني
            </h2>
            <p className="text-sm text-gray-500 mt-0.5">تقرير صحي شامل قابل للطباعة والتصدير</p>
          </div>
          <div className="flex gap-2 no-print">
            <Button variant="secondary" size="sm" icon={<Printer size={15} />} onClick={handlePrint} loading={printing}>
              طباعة
            </Button>
            <Button size="sm" icon={<Download size={15} />} onClick={handlePrint}>
              تصدير PDF
            </Button>
          </div>
        </div>

        {/* Sections Toggle */}
        <Card className="p-4 no-print">
          <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">اختر الأقسام المراد تضمينها:</p>
          <div className="flex flex-wrap gap-2">
            {sectionList.map(s => (
              <button key={s.key} onClick={() => toggleSection(s.key)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all border ${
                  sections[s.key]
                    ? 'bg-primary-600 text-white border-primary-600'
                    : 'bg-white dark:bg-gray-800 text-gray-500 border-gray-200 dark:border-gray-700'
                }`}>
                {sections[s.key] ? '✓ ' : ''}{s.label}
              </button>
            ))}
          </div>
        </Card>

        {/* ── PRINTABLE RECORD ── */}
        <div id="medical-record-print" ref={printRef} className="space-y-5">

          {/* Record Header */}
          <div className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-2xl p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Shield size={18} className="opacity-80" />
                  <span className="text-primary-200 text-sm font-medium">ميديلينك — الملف الطبي الإلكتروني</span>
                </div>
                <h1 className="text-2xl font-bold">{currentUser?.name}</h1>
                <p className="text-primary-200 text-sm mt-0.5">رقم الملف: ML-{currentUser?.id?.slice(-6)?.toUpperCase()}</p>
              </div>
              <div className="text-end">
                <p className="text-primary-200 text-xs">تاريخ الإصدار</p>
                <p className="font-bold">{new Date().toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                <div className="mt-2 flex items-center justify-end gap-2">
                  <Badge variant="success" size="xs" dot>ملف نشط</Badge>
                </div>
              </div>
            </div>
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <StatCard title="مواعيد مكتملة" value={completedAppts.length} icon={<Calendar />} color="blue" />
            <StatCard title="روشتات طبية" value={prescriptions.length} icon={<Pill />} color="green" />
            <StatCard title="تحاليل مكتملة" value={completedLabs.length} icon={<FlaskConical />} color="teal" />
            <StatCard title="قراءات صحية" value={(vitals.sugar?.length || 0) + (vitals.pressure?.length || 0) + (vitals.weight?.length || 0)} icon={<Heart />} color="red" />
          </div>

          {/* 1. Personal Info */}
          {sections.personal && (
            <Card className="p-5">
              <SectionHeader icon={<User size={16} />} title="البيانات الشخصية" />
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                {[
                  { label: 'الاسم الكامل', value: currentUser?.name, icon: <User size={13} /> },
                  { label: 'البريد الإلكتروني', value: currentUser?.email, icon: <Mail size={13} /> },
                  { label: 'رقم الهاتف', value: currentUser?.phone || '—', icon: <Phone size={13} /> },
                  { label: 'العمر', value: currentUser?.age ? `${currentUser.age} سنة` : '—', icon: <User size={13} /> },
                  { label: 'الجنس', value: currentUser?.gender === 'male' ? 'ذكر' : currentUser?.gender === 'female' ? 'أنثى' : '—', icon: <User size={13} /> },
                  { label: 'العنوان', value: currentUser?.address || '—', icon: <MapPin size={13} /> },
                ].map((item, i) => (
                  <div key={i} className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                    <div className="flex items-center gap-1.5 text-gray-400 mb-1">{item.icon}<span className="text-xs">{item.label}</span></div>
                    <p className="font-semibold text-gray-800 dark:text-white truncate">{item.value}</p>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* 2. Vitals */}
          {sections.vitals && (
            <Card className="p-5">
              <SectionHeader icon={<Activity size={16} />} title="المؤشرات الصحية" count={(vitals.sugar?.length || 0) + (vitals.pressure?.length || 0) + (vitals.weight?.length || 0)} />
              <VitalsSummary vitals={vitals} />
              {vitals.sugar?.length > 0 && (
                <div className="mt-4">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">آخر 5 قراءات سكر</p>
                  <div className="flex flex-wrap gap-2">
                    {vitals.sugar.slice(-5).reverse().map((r, i) => (
                      <div key={i} className="flex items-center gap-2 px-3 py-1.5 bg-red-50 dark:bg-red-900/10 rounded-xl border border-red-100 dark:border-red-800/30">
                        <span className="text-xs font-bold text-red-600">{r.value}</span>
                        <span className="text-xs text-gray-400">mg/dL</span>
                        <span className="text-xs text-gray-400">·</span>
                        <span className="text-xs text-gray-400">{new Date(r.date).toLocaleDateString('ar-EG')}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </Card>
          )}

          {/* 3. Appointments */}
          {sections.appointments && (
            <Card className="p-5">
              <SectionHeader icon={<Calendar size={16} />} title="سجل المواعيد" count={appointments.length} />
              {appointments.length === 0 ? (
                <p className="text-sm text-gray-400 text-center py-4">لا توجد مواعيد مسجلة</p>
              ) : (
                <div className="space-y-2">
                  {appointments.slice().reverse().map(appt => (
                    <div key={appt.id} className="flex items-center gap-4 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                      <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center text-xl flex-shrink-0">🏥</div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm text-gray-900 dark:text-white truncate">{appt.hospitalName}</p>
                        <div className="flex items-center gap-3 mt-0.5 text-xs text-gray-500">
                          <span className="flex items-center gap-1"><Calendar size={10} />{appt.date}</span>
                          <span className="flex items-center gap-1"><Clock size={10} />{appt.time}</span>
                        </div>
                      </div>
                      <Badge size="xs" variant={
                        appt.status === 'completed' ? 'success' : appt.status === 'confirmed' ? 'primary' :
                        appt.status === 'cancelled' ? 'danger' : 'warning'
                      } dot>
                        {appt.status === 'completed' ? 'مكتمل' : appt.status === 'confirmed' ? 'مؤكد' : appt.status === 'cancelled' ? 'ملغي' : 'قيد الانتظار'}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          )}

          {/* 4. Prescriptions */}
          {sections.prescriptions && (
            <Card className="p-5">
              <SectionHeader icon={<Pill size={16} />} title="الروشتات الطبية" count={prescriptions.length} />
              {prescriptions.length === 0 ? (
                <p className="text-sm text-gray-400 text-center py-4">لا توجد روشتات</p>
              ) : (
                <div className="space-y-4">
                  {prescriptions.map((rx, i) => (
                    <div key={i} className="p-4 bg-green-50 dark:bg-green-900/10 rounded-xl border border-green-100 dark:border-green-800/30">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <p className="font-bold text-sm text-gray-900 dark:text-white">{rx.hospitalName}</p>
                          <p className="text-xs text-gray-500">{rx.date}</p>
                        </div>
                        <Badge variant="success" size="xs">صادرة</Badge>
                      </div>
                      {rx.diagnosis && (
                        <p className="text-sm text-green-700 dark:text-green-300 mb-2 font-medium">التشخيص: {rx.diagnosis}</p>
                      )}
                      {rx.medications?.map((m, j) => (
                        <div key={j} className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400 mb-1">
                          <span>💊</span>
                          <span className="font-medium">{m.name}</span>
                          <span>—</span>
                          <span>{m.dosage}</span>
                          <span>·</span>
                          <span>{m.frequency}</span>
                          <span>·</span>
                          <span>{m.duration}</span>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              )}
            </Card>
          )}

          {/* 5. Lab Results */}
          {sections.labs && (
            <Card className="p-5">
              <SectionHeader icon={<FlaskConical size={16} />} title="نتائج التحاليل" count={labOrders.length} />
              {labOrders.length === 0 ? (
                <p className="text-sm text-gray-400 text-center py-4">لا توجد تحاليل</p>
              ) : (
                <div className="space-y-3">
                  {labOrders.map(order => (
                    <div key={order.id} className="p-4 bg-teal-50 dark:bg-teal-900/10 rounded-xl border border-teal-100 dark:border-teal-800/30">
                      <div className="flex items-center justify-between mb-2">
                        <div>
                          <p className="font-bold text-sm text-gray-900 dark:text-white">{order.labName}</p>
                          <p className="text-xs text-gray-500">{new Date(order.createdAt).toLocaleDateString('ar-EG')}</p>
                        </div>
                        <Badge size="xs" variant={order.status === 'completed' ? 'success' : 'warning'} dot>
                          {order.status === 'completed' ? 'مكتمل' : 'جاري'}
                        </Badge>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {order.tests?.map((t, i) => (
                          <span key={i} className="px-2 py-0.5 bg-white dark:bg-gray-800 rounded-lg text-xs text-gray-600 dark:text-gray-400 border border-teal-200 dark:border-teal-700">{t}</span>
                        ))}
                      </div>
                      {order.results && (
                        <div className="mt-3 overflow-x-auto">
                          <table className="w-full text-xs">
                            <thead>
                              <tr className="text-gray-400 border-b border-teal-200 dark:border-teal-700">
                                <th className="text-start pb-1 font-semibold">التحليل</th>
                                <th className="text-start pb-1 font-semibold">النتيجة</th>
                                <th className="text-start pb-1 font-semibold">الوحدة</th>
                                <th className="text-start pb-1 font-semibold">الحالة</th>
                              </tr>
                            </thead>
                            <tbody>
                              {order.results.map((r, i) => (
                                <tr key={i} className="border-b border-teal-100 dark:border-teal-800/30 last:border-0">
                                  <td className="py-1.5 font-medium text-gray-700 dark:text-gray-300">{r.name}</td>
                                  <td className="py-1.5 font-bold text-gray-900 dark:text-white">{r.value}</td>
                                  <td className="py-1.5 text-gray-500">{r.unit}</td>
                                  <td className="py-1.5">
                                    <span className={`font-medium ${r.status === 'normal' ? 'text-green-600' : r.status === 'high' ? 'text-red-500' : 'text-orange-500'}`}>
                                      {r.status === 'normal' ? '✓ طبيعي' : r.status === 'high' ? '↑ مرتفع' : '↓ منخفض'}
                                    </span>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </Card>
          )}

          {/* Footer */}
          <div className="text-center py-4 text-xs text-gray-400 border-t border-gray-100 dark:border-gray-700">
            <p>تم إصدار هذا التقرير من منصة <span className="font-bold text-primary-600">ميديلينك</span> بتاريخ {new Date().toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
            <p className="mt-1">هذا المستند سري ومخصص للاستخدام الطبي فقط</p>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default MedicalRecordPage;
