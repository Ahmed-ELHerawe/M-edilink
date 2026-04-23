import React, { useState } from 'react';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { TrendingUp, Users, Building2, FlaskConical, Calendar, DollarSign, Activity, Shield, UserCheck, AlertCircle } from 'lucide-react';
import { useAuthStore, useHospitalStore, useLabStore } from '../../store';
import { usePaymentStore } from '../../store';
import { Card, StatCard, Badge, EmptyState } from '../../components/ui';
import { MainLayout } from '../../components/layout';

export const AdminStatsPage = () => {
  const { users } = useAuthStore();
  const { hospitals } = useHospitalStore();
  const { labs } = useLabStore();
  const { invoices } = usePaymentStore();
  const [period, setPeriod] = useState('month');

  const totalRevenue = invoices.filter(i => i.status === 'paid').reduce((s, i) => s + i.amount, 0);
  const totalAppts = hospitals.flatMap(h => h.appointments || []);
  const totalOrders = labs.flatMap(l => l.orders || []);

  const roleData = [
    { name: 'مرضى', value: users.filter(u=>u.role==='patient').length, color: '#3b82f6' },
    { name: 'أطباء', value: users.filter(u=>u.role==='doctor').length, color: '#22c55e' },
    { name: 'موظفو مستشفيات', value: users.filter(u=>u.role==='hospital_staff').length, color: '#a855f7' },
    { name: 'موظفو معامل', value: users.filter(u=>u.role==='lab_staff').length, color: '#f97316' },
    { name: 'أصحاب مستشفيات', value: users.filter(u=>u.role==='hospital_owner').length, color: '#14b8a6' },
    { name: 'أصحاب معامل', value: users.filter(u=>u.role==='lab_owner').length, color: '#ec4899' },
  ].filter(d=>d.value>0);

  const monthlyData = ['يناير','فبراير','مارس','أبريل','مايو','يونيو'].map((m,i) => ({
    month: m,
    مستخدمون: Math.floor(Math.random()*15)+3,
    مواعيد: Math.floor(Math.random()*20)+5,
    إيرادات: Math.floor(Math.random()*5000)+1000,
  }));

  const apptStatus = [
    { name: 'معلق', value: totalAppts.filter(a=>a.status==='pending').length, color: '#f59e0b' },
    { name: 'مؤكد', value: totalAppts.filter(a=>a.status==='confirmed').length, color: '#3b82f6' },
    { name: 'مكتمل', value: totalAppts.filter(a=>a.status==='completed').length, color: '#22c55e' },
    { name: 'ملغي', value: totalAppts.filter(a=>a.status==='cancelled').length, color: '#ef4444' },
  ].filter(d=>d.value>0);

  const hospitalRevData = hospitals.map(h => ({
    name: h.name.substring(0,12),
    مواعيد: h.appointments?.length || 0,
    أطباء: h.doctors?.length || 0,
  }));

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between p-5 bg-gradient-to-r from-indigo-600 to-purple-700 rounded-2xl text-white">
          <div className="flex items-center gap-3"><Shield size={32}/><div><h1 className="text-xl font-bold">إحصائيات النظام</h1><p className="text-indigo-200 text-sm">نظرة شاملة على أداء المنصة</p></div></div>
          <div className="flex gap-2">
            {['week','month','year'].map(p => (
              <button key={p} onClick={()=>setPeriod(p)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${period===p?'bg-white text-indigo-600':'bg-white/10 text-white hover:bg-white/20'}`}>
                {p==='week'?'أسبوع':p==='month'?'شهر':'سنة'}
              </button>
            ))}
          </div>
        </div>

        {/* Main Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="إجمالي المستخدمين" value={users.length} icon={<Users/>} color="blue" trend={12} />
          <StatCard title="إجمالي المواعيد" value={totalAppts.length} icon={<Calendar/>} color="green" trend={8} />
          <StatCard title="طلبات التحاليل" value={totalOrders.length} icon={<FlaskConical/>} color="teal" />
          <StatCard title="الإيرادات" value={`${totalRevenue.toLocaleString()} ج.م`} icon={<DollarSign/>} color="orange" trend={15} />
        </div>

        {/* Charts Row 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <Card className="p-5">
            <h3 className="font-bold text-gray-900 dark:text-white mb-4">النشاط الشهري</h3>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={monthlyData}>
                <defs>
                  <linearGradient id="gUsers" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/><stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/></linearGradient>
                  <linearGradient id="gAppts" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#22c55e" stopOpacity={0.3}/><stop offset="95%" stopColor="#22c55e" stopOpacity={0}/></linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" opacity={0.1}/>
                <XAxis dataKey="month" tick={{fontSize:10}}/>
                <YAxis tick={{fontSize:10}}/>
                <Tooltip/>
                <Area type="monotone" dataKey="مستخدمون" stroke="#3b82f6" fill="url(#gUsers)" strokeWidth={2}/>
                <Area type="monotone" dataKey="مواعيد" stroke="#22c55e" fill="url(#gAppts)" strokeWidth={2}/>
              </AreaChart>
            </ResponsiveContainer>
          </Card>

          <Card className="p-5">
            <h3 className="font-bold text-gray-900 dark:text-white mb-4">توزيع المستخدمين</h3>
            {roleData.length > 0 ? (
              <>
                <ResponsiveContainer width="100%" height={180}>
                  <PieChart>
                    <Pie data={roleData} cx="50%" cy="50%" innerRadius={45} outerRadius={75} paddingAngle={3} dataKey="value">
                      {roleData.map((e,i) => <Cell key={i} fill={e.color}/>)}
                    </Pie>
                    <Tooltip/>
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex flex-wrap gap-2 justify-center mt-2">
                  {roleData.map(d => (
                    <div key={d.name} className="flex items-center gap-1 text-xs text-gray-600 dark:text-gray-400">
                      <span className="w-2 h-2 rounded-full" style={{background:d.color}}/>{d.name} ({d.value})
                    </div>
                  ))}
                </div>
              </>
            ) : <EmptyState icon="👥" title="لا يوجد مستخدمون"/>}
          </Card>
        </div>

        {/* Charts Row 2 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <Card className="p-5">
            <h3 className="font-bold text-gray-900 dark:text-white mb-4">أداء المستشفيات</h3>
            {hospitalRevData.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={hospitalRevData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.1}/>
                  <XAxis dataKey="name" tick={{fontSize:9}}/>
                  <YAxis tick={{fontSize:10}}/>
                  <Tooltip/>
                  <Bar dataKey="مواعيد" fill="#6366f1" radius={[4,4,0,0]}/>
                  <Bar dataKey="أطباء" fill="#22c55e" radius={[4,4,0,0]}/>
                </BarChart>
              </ResponsiveContainer>
            ) : <EmptyState icon="🏥" title="لا توجد بيانات"/>}
          </Card>

          <Card className="p-5">
            <h3 className="font-bold text-gray-900 dark:text-white mb-4">حالة المواعيد</h3>
            {apptStatus.length > 0 ? (
              <>
                <ResponsiveContainer width="100%" height={160}>
                  <PieChart>
                    <Pie data={apptStatus} cx="50%" cy="50%" outerRadius={65} paddingAngle={3} dataKey="value">
                      {apptStatus.map((e,i) => <Cell key={i} fill={e.color}/>)}
                    </Pie>
                    <Tooltip/>
                  </PieChart>
                </ResponsiveContainer>
                <div className="grid grid-cols-2 gap-2 mt-3">
                  {apptStatus.map(d => (
                    <div key={d.name} className="flex items-center gap-2 p-2 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                      <span className="w-3 h-3 rounded-full flex-shrink-0" style={{background:d.color}}/>
                      <span className="text-xs text-gray-600 dark:text-gray-400">{d.name}: {d.value}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : <EmptyState icon="📅" title="لا توجد مواعيد"/>}
          </Card>
        </div>

        {/* Revenue Summary */}
        <Card className="p-5">
          <h3 className="font-bold text-gray-900 dark:text-white mb-4">ملخص الإيرادات</h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.1}/>
              <XAxis dataKey="month" tick={{fontSize:10}}/>
              <YAxis tick={{fontSize:10}}/>
              <Tooltip formatter={v=>[`${v} ج.م`,'إيرادات']}/>
              <Bar dataKey="إيرادات" fill="#f97316" radius={[6,6,0,0]}/>
            </BarChart>
          </ResponsiveContainer>
          <div className="grid grid-cols-3 gap-4 mt-4 pt-4 border-t border-gray-100 dark:border-gray-700">
            <div className="text-center"><p className="text-2xl font-bold text-orange-600">{totalRevenue.toLocaleString()}</p><p className="text-xs text-gray-500">ج.م إجمالي</p></div>
            <div className="text-center"><p className="text-2xl font-bold text-blue-600">{invoices.filter(i=>i.status==='pending').length}</p><p className="text-xs text-gray-500">فاتورة معلقة</p></div>
            <div className="text-center"><p className="text-2xl font-bold text-green-600">{invoices.filter(i=>i.status==='paid').length}</p><p className="text-xs text-gray-500">فاتورة مدفوعة</p></div>
          </div>
        </Card>

        {/* System Health */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {icon:'🏥', label:'مستشفيات نشطة', val:hospitals.filter(h=>h.status==='active').length, total:hospitals.length, color:'blue'},
            {icon:'🔬', label:'معامل نشطة', val:labs.filter(l=>l.status==='active').length, total:labs.length, color:'teal'},
            {icon:'👨‍⚕️', label:'أطباء مسجلون', val:hospitals.flatMap(h=>h.doctors||[]).length, total:null, color:'green'},
            {icon:'✅', label:'تحاليل مكتملة', val:totalOrders.filter(o=>o.status==='completed').length, total:totalOrders.length, color:'purple'},
          ].map(s => (
            <Card key={s.label} className="p-4 text-center">
              <div className="text-3xl mb-2">{s.icon}</div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{s.val}{s.total?`/${s.total}`:''}</p>
              <p className="text-xs text-gray-500 mt-1">{s.label}</p>
            </Card>
          ))}
        </div>
      </div>
    </MainLayout>
  );
};
