import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Send, Search, MessageSquare, Check, CheckCheck,
  Stethoscope, User, Phone, Video, MoreVertical,
  Paperclip, Smile, ArrowRight,
} from 'lucide-react';
import { useAuthStore, useHospitalStore, useChatStore } from '../../store';
import { MainLayout } from '../../components/layout';
import { Avatar } from '../../components/ui';

// ─── HELPERS ──────────────────────────────────────────────────────────────────
const formatTime = (isoStr) => {
  if (!isoStr) return '';
  const d = new Date(isoStr);
  const now = new Date();
  const diff = (now - d) / 1000;
  if (diff < 60) return 'الآن';
  if (diff < 3600) return `منذ ${Math.floor(diff / 60)} د`;
  if (diff < 86400) return d.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
  return d.toLocaleDateString('ar-EG', { month: 'short', day: 'numeric' });
};

const formatMsgTime = (isoStr) => {
  if (!isoStr) return '';
  return new Date(isoStr).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
};

// ─── CONTACTS PANEL ───────────────────────────────────────────────────────────
const ContactsPanel = ({ currentConvoId, onSelect, mobile, onBack }) => {
  const { currentUser, users } = useAuthStore();
  const { hospitals } = useHospitalStore();
  const { getConversationsByUser, getOrCreateConversation, getUnreadCount, getTotalUnread } = useChatStore();
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState('chats'); // 'chats' | 'doctors'

  const convos = getConversationsByUser(currentUser?.id);
  const totalUnread = getTotalUnread(currentUser?.id);

  // Get all doctors from hospitals
  const allDoctors = hospitals.flatMap(h =>
    (h.doctors || []).map(d => ({ ...d, hospitalName: h.name, role: 'doctor' }))
  );

  // Get registered doctors (users with role=doctor)
  const registeredDoctors = users.filter(u => u.role === 'doctor');

  // Merge: prefer registered, fall back to hospital doctors
  const contactDoctors = registeredDoctors.length > 0
    ? registeredDoctors
    : allDoctors.slice(0, 5).map(d => ({ ...d, id: d.id || `doc_${d.name}`, name: d.name }));

  const filteredDoctors = contactDoctors.filter(d =>
    d.name?.toLowerCase().includes(search.toLowerCase())
  );

  const getOtherUser = (convo) => {
    const otherId = convo.participants.find(p => p !== currentUser?.id);
    const found = users.find(u => u.id === otherId);
    if (found) return found;
    // fallback: hospital doctor
    const hDoc = allDoctors.find(d => d.id === otherId || `doc_${d.name}` === otherId);
    return hDoc ? { ...hDoc, name: hDoc.name } : { name: 'مستخدم', role: 'unknown' };
  };

  const startChat = (doctor) => {
    const convo = getOrCreateConversation(currentUser?.id, doctor.id);
    onSelect(convo.id);
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-gray-900 border-e border-gray-100 dark:border-gray-700">
      {/* Header */}
      <div className="p-4 border-b border-gray-100 dark:border-gray-700">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
            💬 الرسائل
            {totalUnread > 0 && (
              <span className="bg-primary-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                {totalUnread}
              </span>
            )}
          </h2>
        </div>
        <div className="relative">
          <Search size={14} className="absolute start-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            placeholder="ابحث..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full ps-9 pe-4 py-2 text-sm rounded-xl bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 border-0"
          />
        </div>
        {/* Tabs */}
        <div className="flex gap-1 mt-3">
          {[{ id: 'chats', label: 'المحادثات' }, { id: 'doctors', label: 'الأطباء' }].map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${tab === t.id ? 'bg-primary-600 text-white' : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'}`}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto">
        {tab === 'chats' ? (
          convos.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full p-6 text-center">
              <div className="text-5xl mb-3">💬</div>
              <p className="text-sm text-gray-500 dark:text-gray-400">لا توجد محادثات بعد</p>
              <p className="text-xs text-gray-400 mt-1">ابدأ محادثة من تبويب "الأطباء"</p>
            </div>
          ) : (
            convos.map(convo => {
              const other = getOtherUser(convo);
              const unread = getUnreadCount(convo.id, currentUser?.id);
              const isActive = convo.id === currentConvoId;
              return (
                <button key={convo.id} onClick={() => onSelect(convo.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 transition-all hover:bg-gray-50 dark:hover:bg-gray-800 text-start ${isActive ? 'bg-primary-50 dark:bg-primary-900/20 border-e-2 border-primary-500' : ''}`}>
                  <div className="relative flex-shrink-0">
                    <Avatar name={other?.name || '؟'} size="md" src={other?.avatar} />
                    <span className="absolute -bottom-0.5 -end-0.5 w-3 h-3 bg-emerald-400 border-2 border-white dark:border-gray-900 rounded-full" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <p className={`text-sm truncate ${unread > 0 ? 'font-bold text-gray-900 dark:text-white' : 'font-medium text-gray-700 dark:text-gray-300'}`}>
                        {other?.name || 'مستخدم'}
                      </p>
                      <span className="text-xs text-gray-400 flex-shrink-0">{formatTime(convo.updatedAt)}</span>
                    </div>
                    <div className="flex items-center justify-between mt-0.5">
                      <p className={`text-xs truncate ${unread > 0 ? 'text-gray-700 dark:text-gray-300 font-medium' : 'text-gray-400'}`}>
                        {convo.lastMessage
                          ? (convo.lastMessage.senderId === currentUser?.id ? '✓ ' : '') + convo.lastMessage.text
                          : 'ابدأ المحادثة...'}
                      </p>
                      {unread > 0 && (
                        <span className="bg-primary-600 text-white text-xs rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1 flex-shrink-0 ms-1">
                          {unread}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })
          )
        ) : (
          filteredDoctors.length === 0 ? (
            <div className="p-6 text-center">
              <p className="text-sm text-gray-400">لا يوجد أطباء متاحون</p>
            </div>
          ) : (
            filteredDoctors.map(doc => (
              <button key={doc.id} onClick={() => startChat(doc)}
                className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800 transition-all text-start">
                <div className="relative flex-shrink-0">
                  <Avatar name={doc.name} size="md" src={doc.avatar} />
                  <span className="absolute -bottom-0.5 -end-0.5 w-3 h-3 bg-emerald-400 border-2 border-white dark:border-gray-900 rounded-full" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300 truncate">{doc.name}</p>
                  <p className="text-xs text-primary-500 truncate">
                    {doc.role === 'doctor' ? '👨‍⚕️ طبيب' : doc.hospitalName || 'طبيب'}
                  </p>
                </div>
                <MessageSquare size={16} className="text-gray-300 flex-shrink-0" />
              </button>
            ))
          )
        )}
      </div>
    </div>
  );
};

// ─── CHAT WINDOW ──────────────────────────────────────────────────────────────
const ChatWindow = ({ conversationId, onBack }) => {
  const { currentUser, users } = useAuthStore();
  const { hospitals } = useHospitalStore();
  const { conversations, sendMessage, markAsRead } = useChatStore();
  const [text, setText] = useState('');
  const [showEmoji, setShowEmoji] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const convo = conversations.find(c => c.id === conversationId);
  const otherId = convo?.participants.find(p => p !== currentUser?.id);
  const other = users.find(u => u.id === otherId);

  const allDoctors = hospitals.flatMap(h => (h.doctors || []).map(d => ({ ...d })));
  const otherUser = other || allDoctors.find(d => d.id === otherId) || { name: 'طبيب', role: 'doctor' };

  // Auto scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [convo?.messages?.length]);

  // Mark as read
  useEffect(() => {
    if (conversationId) markAsRead(conversationId, currentUser?.id);
  }, [conversationId, convo?.messages?.length]);

  const handleSend = () => {
    if (!text.trim()) return;
    sendMessage(conversationId, currentUser?.id, text.trim());
    setText('');
    inputRef.current?.focus();
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const quickEmojis = ['😊', '👍', '🙏', '❤️', '✅', '😅', '🤔', '💊'];

  // Group messages by date
  const groupedMessages = [];
  let lastDate = '';
  (convo?.messages || []).forEach(msg => {
    const dateStr = new Date(msg.createdAt).toLocaleDateString('ar-EG', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    if (dateStr !== lastDate) {
      groupedMessages.push({ type: 'date', label: dateStr });
      lastDate = dateStr;
    }
    groupedMessages.push({ type: 'msg', ...msg });
  });

  if (!convo) {
    return (
      <div className="flex flex-col items-center justify-center h-full bg-gray-50 dark:bg-gray-900/50">
        <div className="text-7xl mb-4">💬</div>
        <h3 className="text-xl font-bold text-gray-700 dark:text-gray-300 mb-2">اختر محادثة</h3>
        <p className="text-gray-400 text-sm">اختر محادثة من القائمة أو ابدأ واحدة جديدة</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-white dark:bg-gray-900">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-900 shadow-sm">
        {onBack && (
          <button onClick={onBack} className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 me-1">
            <ArrowRight size={20} />
          </button>
        )}
        <div className="relative">
          <Avatar name={otherUser?.name || '؟'} size="md" src={otherUser?.avatar} />
          <span className="absolute -bottom-0.5 -end-0.5 w-3 h-3 bg-emerald-400 border-2 border-white dark:border-gray-900 rounded-full" />
        </div>
        <div className="flex-1">
          <h3 className="font-bold text-gray-900 dark:text-white text-sm">{otherUser?.name || 'مستخدم'}</h3>
          <p className="text-xs text-emerald-500 font-medium">● متصل الآن</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-gray-600 transition-colors">
            <Phone size={17} />
          </button>
          <button className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-gray-600 transition-colors">
            <Video size={17} />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-1 bg-gradient-to-b from-gray-50/50 to-white dark:from-gray-900 dark:to-gray-900">
        {groupedMessages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full py-12">
            <div className="text-5xl mb-3">👋</div>
            <p className="text-sm text-gray-400">ابدأ المحادثة مع {otherUser?.name?.split(' ')[0]}</p>
          </div>
        ) : (
          groupedMessages.map((item, idx) => {
            if (item.type === 'date') {
              return (
                <div key={`date-${idx}`} className="flex items-center gap-3 my-4">
                  <div className="flex-1 h-px bg-gray-100 dark:bg-gray-700" />
                  <span className="text-xs text-gray-400 bg-white dark:bg-gray-900 px-2">{item.label}</span>
                  <div className="flex-1 h-px bg-gray-100 dark:bg-gray-700" />
                </div>
              );
            }
            const isMine = item.senderId === currentUser?.id;
            return (
              <div key={item.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'} mb-1`}>
                {!isMine && (
                  <Avatar name={otherUser?.name || '؟'} size="xs" src={otherUser?.avatar} className="flex-shrink-0 mt-auto me-2 mb-1" />
                )}
                <div className={`max-w-[70%] group`}>
                  <div className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed shadow-sm
                    ${isMine
                      ? 'bg-primary-600 text-white rounded-ee-sm'
                      : 'bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 border border-gray-100 dark:border-gray-700 rounded-es-sm'
                    }`}>
                    {item.text}
                  </div>
                  <div className={`flex items-center gap-1 mt-0.5 ${isMine ? 'justify-end' : 'justify-start'}`}>
                    <span className="text-xs text-gray-400">{formatMsgTime(item.createdAt)}</span>
                    {isMine && (
                      item.read
                        ? <CheckCheck size={13} className="text-primary-400" />
                        : <Check size={13} className="text-gray-400" />
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Emoji row */}
      {showEmoji && (
        <div className="flex items-center gap-2 px-4 py-2 border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
          {quickEmojis.map(e => (
            <button key={e} onClick={() => setText(t => t + e)}
              className="text-xl hover:scale-125 transition-transform">{e}</button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="flex items-end gap-2 px-4 py-3 border-t border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-900">
        <button onClick={() => setShowEmoji(e => !e)}
          className={`p-2.5 rounded-xl transition-colors flex-shrink-0 ${showEmoji ? 'bg-primary-100 text-primary-600' : 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400'}`}>
          <Smile size={18} />
        </button>
        <div className="flex-1 relative">
          <textarea
            ref={inputRef}
            value={text}
            onChange={e => setText(e.target.value)}
            onKeyDown={handleKey}
            placeholder="اكتب رسالة..."
            rows={1}
            className="w-full resize-none rounded-2xl bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 placeholder:text-gray-400 text-sm px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary-500 max-h-32 overflow-y-auto"
            style={{ minHeight: '42px' }}
          />
        </div>
        <button
          onClick={handleSend}
          disabled={!text.trim()}
          className={`p-2.5 rounded-xl flex-shrink-0 transition-all ${text.trim() ? 'bg-primary-600 text-white hover:bg-primary-700 shadow-lg shadow-primary-500/25 scale-100' : 'bg-gray-100 dark:bg-gray-800 text-gray-300 cursor-not-allowed'}`}>
          <Send size={18} className={text.trim() ? 'rotate-0' : ''} style={{ transform: 'scaleX(-1)' }} />
        </button>
      </div>
    </div>
  );
};

// ─── MAIN CHAT PAGE ───────────────────────────────────────────────────────────
export const ChatPage = () => {
  const [searchParams] = useSearchParams();
  const [activeConvoId, setActiveConvoId] = useState(searchParams.get('convo') || null);
  const [mobileView, setMobileView] = useState('contacts'); // 'contacts' | 'chat'

  const handleSelectConvo = (id) => {
    setActiveConvoId(id);
    setMobileView('chat');
  };

  const handleBack = () => {
    setMobileView('contacts');
  };

  return (
    <MainLayout noPadding>
      <div className="flex h-[calc(100vh-64px)] overflow-hidden">
        {/* Contacts Panel - hidden on mobile when chat is open */}
        <div className={`w-full md:w-80 lg:w-96 flex-shrink-0 border-e border-gray-100 dark:border-gray-700
          ${mobileView === 'chat' ? 'hidden md:flex md:flex-col' : 'flex flex-col'}`}>
          <ContactsPanel
            currentConvoId={activeConvoId}
            onSelect={handleSelectConvo}
          />
        </div>

        {/* Chat Window */}
        <div className={`flex-1 ${mobileView === 'contacts' ? 'hidden md:flex md:flex-col' : 'flex flex-col'}`}>
          {activeConvoId ? (
            <ChatWindow
              conversationId={activeConvoId}
              onBack={handleBack}
            />
          ) : (
            <div className="flex flex-col items-center justify-center h-full bg-gradient-to-br from-primary-50/30 to-blue-50/30 dark:from-gray-900 dark:to-gray-800">
              <div className="text-center p-8">
                <div className="w-24 h-24 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center mx-auto mb-4 text-5xl">
                  💬
                </div>
                <h3 className="text-xl font-bold text-gray-700 dark:text-gray-300 mb-2">رسائلك الطبية</h3>
                <p className="text-gray-400 text-sm max-w-xs">
                  تواصل مع طبيبك مباشرة، اسأل واحصل على إجابات سريعة دون الحاجة لحجز موعد
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
};

export default ChatPage;
