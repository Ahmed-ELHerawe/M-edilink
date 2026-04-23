// Seeds demo accounts into localStorage on first run
export const seedDemoData = (authStore) => {
  const { users, register } = authStore;

  const demoAccounts = [
    { name: 'أحمد محمد علي', email: 'patient@demo.com', password: 'demo123', role: 'patient', phone: '01012345678', gender: 'male', age: '35' },
    { name: 'د. سارة إبراهيم', email: 'doctor@demo.com', password: 'demo123', role: 'doctor', phone: '01123456789', gender: 'female', age: '42', specialty: 'cardiology', experience: '15' },
    { name: 'محمد صالح', email: 'hospowner@demo.com', password: 'demo123', role: 'hospital_owner', phone: '01234567890', gender: 'male', age: '55' },
    { name: 'نورا أحمد', email: 'hospstaff@demo.com', password: 'demo123', role: 'hospital_staff', phone: '01034567890', gender: 'female', age: '28' },
    { name: 'د. كريم عبدالله', email: 'labowner@demo.com', password: 'demo123', role: 'lab_owner', phone: '01145678901', gender: 'male', age: '48' },
    { name: 'ياسمين خالد', email: 'labstaff@demo.com', password: 'demo123', role: 'lab_staff', phone: '01056789012', gender: 'female', age: '26' },
    { name: 'مدير النظام', email: 'admin@demo.com', password: 'demo123', role: 'admin', phone: '01167890123', gender: 'male', age: '40' },
  ];

  const existingEmails = new Set(users.map(u => u.email));
  demoAccounts.forEach(account => {
    if (!existingEmails.has(account.email)) register(account);
  });
};

// Seed demo notifications using proper store API
export const seedDemoNotifications = (authStore) => {
  const { users, addNotification } = authStore;
  const patient = users.find(u => u.email === 'patient@demo.com');
  if (!patient || (patient.notifications?.length > 0)) return;

  const notifs = [
    { title: 'مرحباً بك في ميديلينك! 🎉', message: 'حسابك مفعّل وجاهز — استكشف خدماتنا الطبية', icon: '🎉', type: 'system' },
    { title: 'تذكير بالدواء', message: 'حان وقت أخذ دواء ضغط الدم — أموديبين 5mg', icon: '💊', type: 'prescription' },
    { title: 'نتائج التحاليل جاهزة', message: 'تحاليل معمل النور للتحاليل مكتملة — اضغط للاستعراض', icon: '🔬', type: 'lab' },
    { title: 'رسالة جديدة من الطبيب', message: 'د. سارة إبراهيم أرسلت لك رسالة جديدة', icon: '💬', type: 'message' },
    { title: 'تم تأكيد موعدك 📅', message: 'موعدك في مستشفى النيل العام يوم الأحد الساعة 10:00 صباحاً', icon: '📅', type: 'appointment' },
  ];

  notifs.forEach(n => addNotification(patient.id, n));
};
