import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Star, Calendar, Check, CreditCard, Banknote, Clock, Stethoscope, MapPin, FileText } from 'lucide-react';
import { useAuthStore, useHospitalStore } from '../../store';
import { usePaymentStore } from '../../store';
import { Card, Button, Badge, Modal, Input, Textarea, Avatar, showToast, EmptyState } from '../../components/ui';
import { MainLayout } from '../../components/layout';

const SPECIALTIES = {
  cardiology: { label: 'قلب وأوعية دموية', icon: '❤️', price: 300 },
  endocrinology: { label: 'غدد صماء وسكر', icon: '🩸', price: 250 },
  orthopedics: { label: 'عظام ومفاصل', icon: '🦴', price: 280 },
  internal: { label: 'باطنة', icon: '🩺', price: 200 },
  pediatrics: { label: 'أطفال', icon: '👶', price: 220 },
  dermatology: { label: 'جلدية', icon: '🧴', price: 200 },
  gynecology: { label: 'نسا وتوليد', icon: '🤰', price: 260 },
  ophthalmology: { label: 'عيون', icon: '👁️', price: 220 },
  ent: { label: 'أنف وأذن وحنجرة', icon: '👂', price: 200 },
  neurology: { label: 'مخ وأعصاب', icon: '🧠', price: 350 },
  general_surgery: { label: 'جراحة عامة', icon: '🔪', price: 400 },
  gastroenterology: { label: 'جهاز هضمي', icon: '💊', price: 250 },
  urology: { label: 'مسالك بولية', icon: '🫘', price: 250 },
};

const TIME_SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '14:00', '14:30', '15:00', '15:30', '16:00'];

const BookingWizard = ({ doctor, hospital, onClose }) => {
  const [step, setStep] = useState(1);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [notes, setNotes] = useState('');
  const [payMethod, setPayMethod] = useState('card');
  const [loading, setLoading] = useState(false);
  const { currentUser, addNotification } = useAuthStore();
  const { bookAppointment } = useHospitalStore();
  const { createInvoice, payInvoice } = usePaymentStore();
  const price = SPECIALTIES[doctor?.specialty]?.price || 200;
  const dates = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() + i + 1);
    return { value: d.toISOString().split('T')[0], label: d.toLocaleDateString('ar-EG', { weekday: 'short', month: 'short', day: 'numeric' }) };
  });
  const handleBook = async () => {
    setLoading(true);
    const appt = bookAppointment(hospital.id, doctor.id, currentUser.id, { date, time, notes, specialty: doctor.specialty, doctorName: doctor.name });
    const inv = createInvoice({ patientId: currentUser.id, patientName: currentUser.name, type: 'appointment', description: `كشف - ${doctor.name}`, amount: price, relatedId: appt.id, hospitalId: hospital.id });
    if (payMethod !== 'later') payInvoice(inv.id, payMethod);
    addNotification(currentUser.id, { title: 'تم تأكيد موعدك', message: `موعدك مع ${doctor.name} يوم ${date} الساعة ${time}`, icon: '📅', type: 'appointment' });
    setLoading(false);
    setStep(4);
  };
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2">
        {[1,2,3,4].map(s => (
          <React.Fragment key={s}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${s <= step ? 'bg-primary-600 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-400'}`}>
              {s < step ? <Check size={14} /> : s}
            </div>
            {s < 4 && <div className={`flex-1 h-1 rounded-full ${s < step ? 'bg-primary-600' : 'bg-gray-100 dark:bg-gray-700'}`} />}
          </React.Fragment>
        ))}
      </div>
      {step === 1 && (
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-4 bg-primary-50 dark:bg-primary-900/20 rounded-xl">
            <Avatar name={doctor.name} size="lg" />
            <div className="flex-1">
              <p className="font-bold text-gray-900 dark:text-white">{doctor.name}</p>
              <p className="text-sm text-primary-600">{SPECIALTIES[doctor.specialty]?.label}</p>
              <p className="text-xs text-gray-500">{hospital.name}</p>
            </div>
            <div className="text-left"><p className="text-xl font-bold text-primary-600">{price} ج.م</p></div>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">اختر التاريخ</p>
            <div className="flex gap-2 overflow-x-auto pb-2">
              {dates.map(d => (
                <button key={d.value} onClick={() => setDate(d.value)}
                  className={`flex-shrink-0 px-3 py-2 rounded-xl text-xs transition-all border ${date === d.value ? 'bg-primary-600 text-white border-primary-600' : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700'}`}>
                  {d.label}
                </button>
              ))}
            </div>
          </div>
          {date && (
            <div>
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">اختر الوقت</p>
              <div className="grid grid-cols-4 gap-2">
                {TIME_SLOTS.map(t => (
                  <button key={t} onClick={() => setTime(t)}
                    className={`py-2 rounded-xl text-sm font-medium transition-all border ${time === t ? 'bg-primary-600 text-white border-primary-600' : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 border-gray-200 dark:border-gray-700'}`}>
                    {t}
                  </button>
                ))}
              </div>
            </div>
          )}
          <Button onClick={() => { if (!date || !time) { showToast('اختر التاريخ والوقت', 'error'); return; } setStep(2); }} className="w-full">التالي</Button>
        </div>
      )}
      {step === 2 && (
        <div className="space-y-4">
          <p className="text-sm text-gray-500">{date} · {time} · {hospital.name}</p>
          <Textarea label="شكوى أو ملاحظات (اختياري)" placeholder="اكتب شكواك..." rows={4} value={notes} onChange={e => setNotes(e.target.value)} />
          <div className="flex gap-3"><Button variant="secondary" onClick={() => setStep(1)} className="flex-1">رجوع</Button><Button onClick={() => setStep(3)} className="flex-1">التالي</Button></div>
        </div>
      )}
      {step === 3 && (
        <div className="space-y-4">
          <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl flex items-center justify-between">
            <p className="font-medium">رسوم الكشف</p>
            <p className="text-2xl font-bold text-primary-600">{price} ج.م</p>
          </div>
          {[{id:'card',icon:<CreditCard size={18}/>,label:'بطاقة بنكية',sub:'Visa / Mastercard'},{id:'cash',icon:<Banknote size={18}/>,label:'نقداً عند الكشف',sub:'ادفع في العيادة'},{id:'later',icon:<Clock size={18}/>,label:'لاحقاً',sub:'فاتورة معلقة'}].map(m => (
            <button key={m.id} onClick={() => setPayMethod(m.id)}
              className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all text-right ${payMethod === m.id ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' : 'border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800'}`}>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${payMethod === m.id ? 'bg-primary-600 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-500'}`}>{m.icon}</div>
              <div><p className="font-semibold text-sm">{m.label}</p><p className="text-xs text-gray-500">{m.sub}</p></div>
              {payMethod === m.id && <Check size={18} className="mr-auto text-primary-600" />}
            </button>
          ))}
          <div className="flex gap-3"><Button variant="secondary" onClick={() => setStep(2)} className="flex-1">رجوع</Button><Button onClick={handleBook} loading={loading} className="flex-1">تأكيد الحجز</Button></div>
        </div>
      )}
      {step === 4 && (
        <div className="text-center py-6 space-y-4">
          <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto text-4xl">✅</div>
          <h3 className="text-xl font-bold">تم تأكيد الحجز!</h3>
          <p className="text-gray-500">{doctor.name} · {date} · {time}</p>
          <Button onClick={onClose} className="w-full">حسناً</Button>
        </div>
      )}
    </div>
  );
};

export const FindDoctorPage = () => {
  const { hospitals } = useHospitalStore();
  const [search, setSearch] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [booking, setBooking] = useState(null);
  const allDoctors = hospitals.flatMap(h => (h.doctors || []).map(d => ({ ...d, hospital: h })));
  const filtered = allDoctors.filter(d => (!search || d.name.includes(search) || d.hospital.name.includes(search)) && (!specialty || d.specialty === specialty));
  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-3 p-5 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl text-white">
          <Stethoscope size={32} /><div><h1 className="text-xl font-bold">ابحث عن طبيب</h1><p className="text-blue-200 text-sm">احجز موعدك مباشرة</p></div>
        </div>
        <div className="flex gap-3 flex-wrap">
          <div className="flex-1 relative min-w-48">
            <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="ابحث باسم الطبيب أو المستشفى..." className="w-full pr-10 pl-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
          </div>
          <select value={specialty} onChange={e => setSpecialty(e.target.value)} className="px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
            <option value="">كل التخصصات</option>
            {Object.entries(SPECIALTIES).map(([k, v]) => <option key={k} value={k}>{v.icon} {v.label}</option>)}
          </select>
        </div>
        {!search && !specialty && (
          <div>
            <h2 className="font-bold text-gray-900 dark:text-white mb-4">🏥 المستشفيات</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              {hospitals.map(h => (
                <Card key={h.id} className="p-4">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{h.logo}</span>
                    <div><p className="font-bold text-sm">{h.name}</p><p className="text-xs text-gray-500 flex items-center gap-1"><MapPin size={11}/>{h.address}</p><p className="text-xs text-gray-400 mt-1">⭐ {h.rating} · 👨‍⚕️ {h.doctors?.length||0} طبيب</p></div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}
        <div>
          <h2 className="font-bold text-gray-900 dark:text-white mb-4">👨‍⚕️ الأطباء ({filtered.length})</h2>
          {filtered.length === 0
            ? <EmptyState icon="👨‍⚕️" title="لا يوجد أطباء" description="يمكن لصاحب المستشفى إضافة أطباء من لوحة التحكم" />
            : <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {filtered.map(doc => (
                  <Card key={doc.id} className="p-4">
                    <div className="flex items-start gap-3">
                      <Avatar name={doc.name} size="lg" />
                      <div className="flex-1">
                        <p className="font-bold text-gray-900 dark:text-white">{doc.name}</p>
                        <p className="text-sm text-primary-600">{SPECIALTIES[doc.specialty]?.icon} {SPECIALTIES[doc.specialty]?.label}</p>
                        <p className="text-xs text-gray-500">{doc.hospital.name}</p>
                        <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                          {doc.experience && <span>⏱ {doc.experience} سنة</span>}
                          <span className="font-semibold text-primary-600">{SPECIALTIES[doc.specialty]?.price} ج.م</span>
                        </div>
                      </div>
                    </div>
                    {doc.bio && <p className="text-xs text-gray-500 mt-3 line-clamp-2">{doc.bio}</p>}
                    <div className="flex items-center justify-between mt-4">
                      <Badge variant="success" dot size="xs">متاح</Badge>
                      <Button size="sm" onClick={() => setBooking(doc)}>احجز موعد</Button>
                    </div>
                  </Card>
                ))}
              </div>
          }
        </div>
      </div>
      <Modal isOpen={!!booking} onClose={() => setBooking(null)} title="حجز موعد" size="lg">
        {booking && <BookingWizard doctor={booking} hospital={booking.hospital} onClose={() => setBooking(null)} />}
      </Modal>
    </MainLayout>
  );
};

export const MyAppointmentsPage = () => {
  const { currentUser } = useAuthStore();
  const { getAppointmentsByPatient } = useHospitalStore();
  const { getPatientInvoices, payInvoice } = usePaymentStore();
  const [tab, setTab] = useState('upcoming');
  const allAppts = getAppointmentsByPatient(currentUser?.id);
  const invoices = getPatientInvoices(currentUser?.id);
  const upcoming = allAppts.filter(a => a.status === 'pending' || a.status === 'confirmed');
  const completed = allAppts.filter(a => a.status === 'completed');
  const ApptCard = ({ appt }) => {
    const inv = invoices.find(i => i.relatedId === appt.id);
    return (
      <Card className="p-4">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div>
            <p className="font-bold text-gray-900 dark:text-white">{appt.doctorName || 'طبيب'}</p>
            <p className="text-sm text-gray-500">{appt.hospitalName}</p>
            <div className="flex items-center gap-3 mt-2 text-xs text-gray-400">
              <span>📅 {appt.date}</span><span>🕐 {appt.time}</span>
              {appt.queueNumber && <span className="text-primary-600 font-bold">دورك: #{appt.queueNumber}</span>}
            </div>
          </div>
          <div className="flex flex-col items-end gap-2">
            <Badge variant={appt.status==='confirmed'?'success':appt.status==='completed'?'primary':'warning'} dot size="xs">
              {appt.status==='pending'?'انتظار':appt.status==='confirmed'?'مؤكد':'مكتمل'}
            </Badge>
            {inv && (inv.status==='paid' ? <span className="text-xs text-green-600 font-semibold">✓ مدفوع {inv.amount} ج.م</span> : <Button size="xs" onClick={()=>payInvoice(inv.id,'card')}>دفع {inv.amount} ج.م</Button>)}
          </div>
        </div>
        {appt.prescription && (
          <div className="mt-3 p-3 bg-green-50 dark:bg-green-900/20 rounded-xl border border-green-100 dark:border-green-800">
            <p className="text-xs font-bold text-green-700 dark:text-green-400 mb-1">💊 الروشتة</p>
            <p className="text-xs text-gray-600">التشخيص: {appt.prescription.diagnosis}</p>
            {appt.prescription.medications?.map((m,i)=>m.name&&<p key={i} className="text-xs text-gray-500">• {m.name} - {m.dosage} - {m.frequency}</p>)}
          </div>
        )}
      </Card>
    );
  };
  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-3 p-5 bg-gradient-to-r from-indigo-600 to-blue-600 rounded-2xl text-white">
          <Calendar size={28}/><div><h1 className="text-xl font-bold">مواعيدي</h1><p className="text-indigo-200 text-sm">{allAppts.length} موعد</p></div>
        </div>
        <div className="flex gap-2 flex-wrap">
          {[['upcoming',`القادمة (${upcoming.length})`],['completed',`المكتملة (${completed.length})`],['invoices',`الفواتير (${invoices.length})`]].map(([k,l])=>(
            <button key={k} onClick={()=>setTab(k)} className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${tab===k?'bg-primary-600 text-white':'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 border border-gray-100 dark:border-gray-700'}`}>{l}</button>
          ))}
        </div>
        {tab==='upcoming' && (upcoming.length===0?<EmptyState icon="📅" title="لا توجد مواعيد قادمة"/>:<div className="space-y-3">{upcoming.map(a=><ApptCard key={a.id} appt={a}/>)}</div>)}
        {tab==='completed' && (completed.length===0?<EmptyState icon="✅" title="لا توجد مواعيد مكتملة"/>:<div className="space-y-3">{completed.map(a=><ApptCard key={a.id} appt={a}/>)}</div>)}
        {tab==='invoices' && (invoices.length===0?<EmptyState icon="🧾" title="لا توجد فواتير"/>:
          <div className="space-y-3">{invoices.map(inv=>(
            <Card key={inv.id} className="p-4">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div><p className="font-bold text-sm">{inv.description}</p><p className="text-xs text-gray-500 mt-1">{inv.id} · {new Date(inv.createdAt).toLocaleDateString('ar-EG')}</p></div>
                <div className="text-left">
                  <p className="text-lg font-bold text-primary-600">{inv.amount} ج.م</p>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge variant={inv.status==='paid'?'success':inv.status==='cancelled'?'danger':'warning'} size="xs" dot>{inv.status==='paid'?'مدفوع':inv.status==='cancelled'?'ملغي':'معلق'}</Badge>
                    {inv.status==='pending'&&<Button size="xs" onClick={()=>payInvoice(inv.id,'card')}>دفع الآن</Button>}
                  </div>
                </div>
              </div>
            </Card>
          ))}</div>
        )}
      </div>
    </MainLayout>
  );
};
