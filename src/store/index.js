import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// ─── AUTH STORE ───────────────────────────────────────────────────────────────
export const useAuthStore = create(
  persist(
    (set, get) => ({
      currentUser: null,
      users: [],
      isAuthenticated: false,

      register: (userData) => {
        const users = get().users;
        const exists = users.find(u => u.email === userData.email);
        if (exists) return { success: false, message: 'البريد الإلكتروني مسجل مسبقاً' };
        const newUser = {
          ...userData,
          id: Date.now().toString(),
          role: userData.role || 'patient',
          createdAt: new Date().toISOString(),
          avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(userData.name)}&background=3b82f6&color=fff`,
          medicalHistory: [],
          prescriptions: [],
          labResults: [],
          appointments: [],
          vitals: { sugar: [], pressure: [], weight: [] },
          notifications: [],
        };
        set({ users: [...users, newUser], currentUser: newUser, isAuthenticated: true });
        return { success: true };
      },

      login: (email, password) => {
        const users = get().users;
        const user = users.find(u => u.email === email && u.password === password);
        if (!user) return { success: false, message: 'البريد أو كلمة المرور غير صحيحة' };
        set({ currentUser: user, isAuthenticated: true });
        return { success: true, user };
      },

      logout: () => set({ currentUser: null, isAuthenticated: false }),

      updateUser: (updates) => {
        const { currentUser, users } = get();
        const updatedUser = { ...currentUser, ...updates };
        const updatedUsers = users.map(u => u.id === currentUser.id ? updatedUser : u);
        set({ currentUser: updatedUser, users: updatedUsers });
      },

      addVital: (type, value, date) => {
        const { currentUser, users } = get();
        const vital = { id: Date.now().toString(), value, date: date || new Date().toISOString(), type };
        const updatedVitals = { ...currentUser.vitals, [type]: [...(currentUser.vitals[type] || []), vital] };
        const updatedUser = { ...currentUser, vitals: updatedVitals };
        const updatedUsers = users.map(u => u.id === currentUser.id ? updatedUser : u);
        set({ currentUser: updatedUser, users: updatedUsers });
      },

      addNotification: (userId, notification) => {
        const { users, currentUser } = get();
        const notif = { id: Date.now().toString(), ...notification, read: false, createdAt: new Date().toISOString() };
        const updatedUsers = users.map(u => u.id === userId ? { ...u, notifications: [...(u.notifications || []), notif] } : u);
        const updatedCurrentUser = currentUser?.id === userId ? { ...currentUser, notifications: [...(currentUser.notifications || []), notif] } : currentUser;
        set({ users: updatedUsers, currentUser: updatedCurrentUser });
      },

      markNotificationRead: (notifId) => {
        const { currentUser, users } = get();
        const updatedNotifs = (currentUser.notifications || []).map(n => n.id === notifId ? { ...n, read: true } : n);
        const updatedUser = { ...currentUser, notifications: updatedNotifs };
        const updatedUsers = users.map(u => u.id === currentUser.id ? updatedUser : u);
        set({ currentUser: updatedUser, users: updatedUsers });
      },

      markAllNotificationsRead: () => {
        const { currentUser, users } = get();
        const updatedNotifs = (currentUser.notifications || []).map(n => ({ ...n, read: true }));
        const updatedUser = { ...currentUser, notifications: updatedNotifs };
        const updatedUsers = users.map(u => u.id === currentUser.id ? updatedUser : u);
        set({ currentUser: updatedUser, users: updatedUsers });
      },

      deleteNotification: (notifId) => {
        const { currentUser, users } = get();
        const updatedNotifs = (currentUser.notifications || []).filter(n => n.id !== notifId);
        const updatedUser = { ...currentUser, notifications: updatedNotifs };
        const updatedUsers = users.map(u => u.id === currentUser.id ? updatedUser : u);
        set({ currentUser: updatedUser, users: updatedUsers });
      },

      getUserById: (id) => get().users.find(u => u.id === id),
    }),
    { name: 'medilink-auth' }
  )
);

// ─── APP STORE ────────────────────────────────────────────────────────────────
export const useAppStore = create(
  persist(
    (set, get) => ({
      theme: 'light',
      language: 'ar',
      sidebarOpen: true,

      toggleTheme: () => set(s => ({ theme: s.theme === 'light' ? 'dark' : 'light' })),
      toggleLanguage: () => set(s => ({ language: s.language === 'ar' ? 'en' : 'ar' })),
      toggleSidebar: () => set(s => ({ sidebarOpen: !s.sidebarOpen })),
    }),
    { name: 'medilink-app' }
  )
);

// ─── HOSPITAL STORE ───────────────────────────────────────────────────────────
export const useHospitalStore = create(
  persist(
    (set, get) => ({
      hospitals: [
        {
          id: 'h1', name: 'مستشفى النيل العام', nameEn: 'Nile General Hospital',
          address: 'شارع النيل، القاهرة', phone: '02-22345678', email: 'info@nilehosp.com',
          logo: '🏥', rating: 4.5, beds: 250, established: 2005,
          specialties: ['قلب وأوعية دموية', 'عظام', 'جراحة عامة', 'أطفال', 'نسا وتوليد'],
          ownerId: 'admin1',
          doctors: [],
          staff: [],
          appointments: [],
          status: 'active',
        },
        {
          id: 'h2', name: 'مركز الشفاء الطبي', nameEn: 'Al-Shifa Medical Center',
          address: 'شارع التحرير، الجيزة', phone: '02-33456789', email: 'info@shifa.com',
          logo: '🏨', rating: 4.2, beds: 150, established: 2010,
          specialties: ['باطنة', 'جلدية', 'عيون', 'أنف وأذن وحنجرة'],
          ownerId: 'admin2',
          doctors: [],
          staff: [],
          appointments: [],
          status: 'active',
        },
      ],

      addHospital: (hospital) => {
        const newHospital = { ...hospital, id: Date.now().toString(), doctors: [], staff: [], appointments: [], status: 'active' };
        set(s => ({ hospitals: [...s.hospitals, newHospital] }));
        return newHospital;
      },

      updateHospital: (id, updates) => {
        set(s => ({ hospitals: s.hospitals.map(h => h.id === id ? { ...h, ...updates } : h) }));
      },

      addDoctor: (hospitalId, doctor) => {
        const newDoctor = { ...doctor, id: Date.now().toString(), appointments: [], schedule: {} };
        set(s => ({
          hospitals: s.hospitals.map(h => h.id === hospitalId ? { ...h, doctors: [...h.doctors, newDoctor] } : h)
        }));
        return newDoctor;
      },

      updateDoctor: (hospitalId, doctorId, updates) => {
        set(s => ({
          hospitals: s.hospitals.map(h => h.id === hospitalId ? {
            ...h,
            doctors: h.doctors.map(d => d.id === doctorId ? { ...d, ...updates } : d)
          } : h)
        }));
      },

      addStaff: (hospitalId, staff) => {
        const newStaff = { ...staff, id: Date.now().toString() };
        set(s => ({
          hospitals: s.hospitals.map(h => h.id === hospitalId ? { ...h, staff: [...h.staff, newStaff] } : h)
        }));
      },

      bookAppointment: (hospitalId, doctorId, patientId, appointmentData) => {
        const appt = {
          id: Date.now().toString(),
          hospitalId, doctorId, patientId,
          ...appointmentData,
          status: 'pending',
          queueNumber: null,
          createdAt: new Date().toISOString(),
        };
        set(s => ({
          hospitals: s.hospitals.map(h => h.id === hospitalId ? { ...h, appointments: [...h.appointments, appt] } : h)
        }));
        return appt;
      },

      confirmAppointment: (hospitalId, appointmentId, queueNumber) => {
        set(s => ({
          hospitals: s.hospitals.map(h => h.id === hospitalId ? {
            ...h,
            appointments: h.appointments.map(a => a.id === appointmentId ? { ...a, status: 'confirmed', queueNumber } : a)
          } : h)
        }));
      },

      addPrescription: (hospitalId, appointmentId, prescription) => {
        const rx = { id: Date.now().toString(), appointmentId, ...prescription, createdAt: new Date().toISOString() };
        set(s => ({
          hospitals: s.hospitals.map(h => h.id === hospitalId ? {
            ...h,
            appointments: h.appointments.map(a => a.id === appointmentId ? { ...a, prescription: rx, status: 'completed' } : a)
          } : h)
        }));
        return rx;
      },

      getHospitalById: (id) => get().hospitals.find(h => h.id === id),
      getDoctorsByHospital: (id) => get().hospitals.find(h => h.id === id)?.doctors || [],
      getAppointmentsByPatient: (patientId) =>
        get().hospitals.flatMap(h => h.appointments.filter(a => a.patientId === patientId).map(a => ({ ...a, hospitalName: h.name }))),
      getAppointmentsByDoctor: (doctorId) =>
        get().hospitals.flatMap(h => h.appointments.filter(a => a.doctorId === doctorId).map(a => ({ ...a, hospitalName: h.name }))),
    }),
    { name: 'medilink-hospitals' }
  )
);

// ─── LAB STORE ────────────────────────────────────────────────────────────────
export const useLabStore = create(
  persist(
    (set, get) => ({
      labs: [
        {
          id: 'lab1', name: 'معمل النور للتحاليل', nameEn: 'Al-Nour Lab',
          address: 'شارع قصر العيني، القاهرة', phone: '02-22567890',
          logo: '🔬', rating: 4.6, ownerId: 'labowner1',
          services: ['تحليل دم كامل', 'سكر صائم', 'وظائف كلى', 'وظائف كبد', 'هرمونات', 'بول كامل'],
          staff: [], orders: [], status: 'active', homeVisit: true, express: true,
        },
        {
          id: 'lab2', name: 'مختبر الدقة الطبية', nameEn: 'Precision Medical Lab',
          address: 'شارع الهرم، الجيزة', phone: '02-33678901',
          logo: '⚗️', rating: 4.3, ownerId: 'labowner2',
          services: ['PCR', 'تحاليل فيروسات', 'ثقافات بكتيرية', 'أورام'],
          staff: [], orders: [], status: 'active', homeVisit: true, express: false,
        },
      ],

      addLabOrder: (order) => {
        const newOrder = {
          ...order,
          id: Date.now().toString(),
          status: 'pending',
          createdAt: new Date().toISOString(),
          results: null,
        };
        set(s => ({
          labs: s.labs.map(l => l.id === order.labId ? { ...l, orders: [...l.orders, newOrder] } : l)
        }));
        return newOrder;
      },

      updateOrderStatus: (labId, orderId, status, results) => {
        set(s => ({
          labs: s.labs.map(l => l.id === labId ? {
            ...l,
            orders: l.orders.map(o => o.id === orderId ? { ...o, status, results: results || o.results, completedAt: status === 'completed' ? new Date().toISOString() : o.completedAt } : o)
          } : l)
        }));
      },

      getOrdersByPatient: (patientId) =>
        get().labs.flatMap(l => l.orders.filter(o => o.patientId === patientId).map(o => ({ ...o, labName: l.name }))),
      getLabById: (id) => get().labs.find(l => l.id === id),
    }),
    { name: 'medilink-labs' }
  )
);

// ─── CHAT STORE ───────────────────────────────────────────────────────────────
export const useChatStore = create(
  persist(
    (set, get) => ({
      conversations: [],

      getOrCreateConversation: (userId1, userId2) => {
        const convos = get().conversations;
        const existing = convos.find(c =>
          c.participants.includes(userId1) && c.participants.includes(userId2)
        );
        if (existing) return existing;
        const newConvo = {
          id: `conv_${Date.now()}`,
          participants: [userId1, userId2],
          messages: [],
          lastMessage: null,
          updatedAt: new Date().toISOString(),
        };
        set({ conversations: [...convos, newConvo] });
        return newConvo;
      },

      sendMessage: (conversationId, senderId, text, attachment = null) => {
        const msg = {
          id: `msg_${Date.now()}`,
          senderId, text, attachment,
          createdAt: new Date().toISOString(),
          read: false,
        };
        set(s => ({
          conversations: s.conversations.map(c =>
            c.id === conversationId
              ? { ...c, messages: [...c.messages, msg], lastMessage: msg, updatedAt: new Date().toISOString() }
              : c
          ),
        }));
        return msg;
      },

      markAsRead: (conversationId, userId) => {
        set(s => ({
          conversations: s.conversations.map(c =>
            c.id === conversationId
              ? { ...c, messages: c.messages.map(m => m.senderId !== userId ? { ...m, read: true } : m) }
              : c
          ),
        }));
      },

      getConversationsByUser: (userId) =>
        get().conversations
          .filter(c => c.participants.includes(userId))
          .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)),

      getUnreadCount: (conversationId, userId) => {
        const convo = get().conversations.find(c => c.id === conversationId);
        return convo?.messages.filter(m => !m.read && m.senderId !== userId).length || 0;
      },

      getTotalUnread: (userId) =>
        get().conversations
          .filter(c => c.participants.includes(userId))
          .reduce((sum, c) => sum + c.messages.filter(m => !m.read && m.senderId !== userId).length, 0),
    }),
    { name: 'medilink-chat' }
  )
);

// ─── RATINGS STORE ────────────────────────────────────────────────────────────
export const useRatingStore = create(
  persist(
    (set, get) => ({
      ratings: [],

      addRating: (rating) => {
        const existing = get().ratings.find(
          r => r.appointmentId === rating.appointmentId && r.patientId === rating.patientId
        );
        if (existing) return { success: false, message: 'قيّمت هذا الموعد من قبل' };
        const newRating = { ...rating, id: Date.now().toString(), createdAt: new Date().toISOString() };
        set(s => ({ ratings: [...s.ratings, newRating] }));
        return { success: true };
      },

      getDoctorRatings: (doctorId) => get().ratings.filter(r => r.doctorId === doctorId),

      getDoctorAvg: (doctorId) => {
        const rs = get().ratings.filter(r => r.doctorId === doctorId);
        if (!rs.length) return null;
        return (rs.reduce((sum, r) => sum + r.score, 0) / rs.length).toFixed(1);
      },

      getHospitalRatings: (hospitalId) => get().ratings.filter(r => r.hospitalId === hospitalId),

      getHospitalAvg: (hospitalId) => {
        const rs = get().ratings.filter(r => r.hospitalId === hospitalId);
        if (!rs.length) return null;
        return (rs.reduce((sum, r) => sum + r.score, 0) / rs.length).toFixed(1);
      },

      hasRated: (appointmentId, patientId) =>
        get().ratings.some(r => r.appointmentId === appointmentId && r.patientId === patientId),
    }),
    { name: 'medilink-ratings' }
  )
);

// ─── PAYMENTS STORE ───────────────────────────────────────────────────────────
export const usePaymentStore = create(
  persist(
    (set, get) => ({
      invoices: [],

      createInvoice: ({ patientId, patientName, type, description, amount, relatedId, hospitalId, labId }) => {
        const inv = {
          id: `INV-${Date.now()}`,
          patientId, patientName, type, description, amount,
          relatedId, hospitalId, labId,
          status: 'pending',
          createdAt: new Date().toISOString(),
          paidAt: null,
          method: null,
        };
        set(s => ({ invoices: [...s.invoices, inv] }));
        return inv;
      },

      payInvoice: (invoiceId, method = 'card') => {
        set(s => ({
          invoices: s.invoices.map(inv =>
            inv.id === invoiceId
              ? { ...inv, status: 'paid', paidAt: new Date().toISOString(), method }
              : inv
          ),
        }));
      },

      cancelInvoice: (invoiceId) => {
        set(s => ({
          invoices: s.invoices.map(inv =>
            inv.id === invoiceId ? { ...inv, status: 'cancelled' } : inv
          ),
        }));
      },

      getPatientInvoices: (patientId) =>
        get().invoices.filter(i => i.patientId === patientId),

      getHospitalRevenue: (hospitalId) =>
        get().invoices.filter(i => i.hospitalId === hospitalId && i.status === 'paid')
          .reduce((sum, i) => sum + i.amount, 0),

      getLabRevenue: (labId) =>
        get().invoices.filter(i => i.labId === labId && i.status === 'paid')
          .reduce((sum, i) => sum + i.amount, 0),
    }),
    { name: 'medilink-payments' }
  )
);

// ─── PRESCRIPTION STORE (Digital) ─────────────────────────────────────────────
export const usePrescriptionStore = create(
  persist(
    (set, get) => ({
      prescriptions: [],

      addPrescription: (rx) => {
        const newRx = {
          ...rx,
          id: `RX-${Date.now()}`,
          qrCode: `RX-${Date.now()}-${rx.patientId}`,
          dispensed: false,
          dispensedAt: null,
          createdAt: new Date().toISOString(),
        };
        set(s => ({ prescriptions: [...s.prescriptions, newRx] }));
        return newRx;
      },

      dispensePrescription: (rxId) => {
        set(s => ({
          prescriptions: s.prescriptions.map(rx =>
            rx.id === rxId ? { ...rx, dispensed: true, dispensedAt: new Date().toISOString() } : rx
          ),
        }));
      },

      getPatientPrescriptions: (patientId) =>
        get().prescriptions.filter(rx => rx.patientId === patientId),

      getDoctorPrescriptions: (doctorId) =>
        get().prescriptions.filter(rx => rx.doctorId === doctorId),

      getByQR: (qrCode) =>
        get().prescriptions.find(rx => rx.qrCode === qrCode),
    }),
    { name: 'medilink-prescriptions' }
  )
);

// ─── MEDICINE REMINDERS ───────────────────────────────────────────────────────
export const useReminderStore = create(
  persist(
    (set, get) => ({
      reminders: [],

      addReminder: (reminder) => {
        const r = { ...reminder, id: Date.now().toString(), active: true, createdAt: new Date().toISOString() };
        set(s => ({ reminders: [...s.reminders, r] }));
        return r;
      },

      toggleReminder: (id) => {
        set(s => ({ reminders: s.reminders.map(r => r.id === id ? { ...r, active: !r.active } : r) }));
      },

      deleteReminder: (id) => {
        set(s => ({ reminders: s.reminders.filter(r => r.id !== id) }));
      },

      getPatientReminders: (patientId) =>
        get().reminders.filter(r => r.patientId === patientId),
    }),
    { name: 'medilink-reminders' }
  )
);
