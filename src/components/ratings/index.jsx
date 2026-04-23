import React, { useState } from 'react';
import { Star } from 'lucide-react';
import { useAuthStore, useRatingStore } from '../../store';
import { Modal, Button, Textarea, showToast, Badge } from '../ui';

// ─── STAR RATING INPUT ────────────────────────────────────────────────────────
export const StarInput = ({ value, onChange, size = 24, readonly = false }) => (
  <div className="flex items-center gap-1">
    {[1, 2, 3, 4, 5].map(s => (
      <button
        key={s}
        type="button"
        disabled={readonly}
        onClick={() => !readonly && onChange(s)}
        className={`transition-all ${readonly ? 'cursor-default' : 'hover:scale-110 cursor-pointer'}`}
      >
        <Star
          size={size}
          className={s <= value ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300 dark:text-gray-600'}
        />
      </button>
    ))}
  </div>
);

// ─── RATING DISPLAY ───────────────────────────────────────────────────────────
export const RatingDisplay = ({ avg, count, size = 14 }) => {
  if (!avg) return (
    <div className="flex items-center gap-1">
      {[1,2,3,4,5].map(s => <Star key={s} size={size} className="text-gray-200 dark:text-gray-700" />)}
      <span className="text-xs text-gray-400 ms-1">لا يوجد تقييم</span>
    </div>
  );
  return (
    <div className="flex items-center gap-1.5">
      {[1,2,3,4,5].map(s => (
        <Star key={s} size={size} className={s <= Math.round(avg) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200 dark:text-gray-700'} />
      ))}
      <span className="text-xs font-bold text-gray-700 dark:text-gray-300 ms-1">{avg}</span>
      {count !== undefined && <span className="text-xs text-gray-400">({count})</span>}
    </div>
  );
};

// ─── RATE APPOINTMENT MODAL ───────────────────────────────────────────────────
export const RateAppointmentModal = ({ isOpen, onClose, appointment }) => {
  const { currentUser } = useAuthStore();
  const { addRating, hasRated } = useRatingStore();
  const [score, setScore] = useState(5);
  const [comment, setComment] = useState('');

  if (!appointment) return null;
  const alreadyRated = hasRated(appointment.id, currentUser?.id);

  const handleSubmit = () => {
    if (!score) { showToast('اختر عدد النجوم', 'error'); return; }
    const result = addRating({
      appointmentId: appointment.id,
      patientId: currentUser?.id,
      doctorId: appointment.doctorId,
      hospitalId: appointment.hospitalId,
      score,
      comment,
    });
    if (result.success) {
      showToast('شكراً على تقييمك! 🌟', 'success');
      onClose();
    } else {
      showToast(result.message, 'error');
    }
  };

  const scoreLabels = { 1: 'سيئ جداً', 2: 'سيئ', 3: 'مقبول', 4: 'جيد', 5: 'ممتاز' };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="تقييم الموعد الطبي"
      footer={
        !alreadyRated
          ? <div className="flex gap-2 justify-end">
              <Button variant="secondary" onClick={onClose}>إلغاء</Button>
              <Button onClick={handleSubmit} icon={<Star size={14} />}>إرسال التقييم</Button>
            </div>
          : <Button variant="secondary" className="w-full" onClick={onClose}>إغلاق</Button>
      }
    >
      {alreadyRated ? (
        <div className="text-center py-6">
          <div className="text-5xl mb-3">🌟</div>
          <p className="font-bold text-gray-800 dark:text-white">لقد قيّمت هذا الموعد مسبقاً</p>
          <p className="text-sm text-gray-500 mt-1">شكراً لمشاركتك رأيك</p>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Hospital info */}
          <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
            <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center text-xl">🏥</div>
            <div>
              <p className="font-semibold text-sm text-gray-900 dark:text-white">{appointment.hospitalName}</p>
              <p className="text-xs text-gray-500">{appointment.date} · {appointment.time}</p>
            </div>
          </div>

          {/* Stars */}
          <div className="text-center">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">كيف كانت تجربتك؟</p>
            <div className="flex justify-center">
              <StarInput value={score} onChange={setScore} size={36} />
            </div>
            {score > 0 && (
              <p className={`mt-2 text-sm font-bold ${
                score >= 4 ? 'text-green-500' : score === 3 ? 'text-yellow-500' : 'text-red-500'
              }`}>
                {scoreLabels[score]}
              </p>
            )}
          </div>

          {/* Comment */}
          <Textarea
            label="تعليقك (اختياري)"
            placeholder="أخبرنا عن تجربتك..."
            value={comment}
            onChange={e => setComment(e.target.value)}
            rows={3}
          />
        </div>
      )}
    </Modal>
  );
};

// ─── DOCTOR RATINGS CARD ──────────────────────────────────────────────────────
export const DoctorRatingsCard = ({ doctorId }) => {
  const { getDoctorRatings, getDoctorAvg } = useRatingStore();
  const { users } = useAuthStore();

  const ratings = getDoctorRatings(doctorId);
  const avg = getDoctorAvg(doctorId);

  if (ratings.length === 0) return null;

  const dist = [5, 4, 3, 2, 1].map(s => ({
    score: s,
    count: ratings.filter(r => r.score === s).length,
    pct: Math.round((ratings.filter(r => r.score === s).length / ratings.length) * 100),
  }));

  return (
    <div className="space-y-4">
      {/* Summary */}
      <div className="flex items-center gap-6 p-4 bg-yellow-50 dark:bg-yellow-900/10 rounded-xl border border-yellow-100 dark:border-yellow-800/30">
        <div className="text-center">
          <p className="text-4xl font-black text-yellow-500">{avg}</p>
          <StarInput value={Math.round(avg)} onChange={() => {}} size={14} readonly />
          <p className="text-xs text-gray-400 mt-1">{ratings.length} تقييم</p>
        </div>
        <div className="flex-1 space-y-1">
          {dist.map(d => (
            <div key={d.score} className="flex items-center gap-2">
              <span className="text-xs text-gray-500 w-4">{d.score}</span>
              <Star size={10} className="text-yellow-400 fill-yellow-400" />
              <div className="flex-1 h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                <div className="h-full bg-yellow-400 rounded-full transition-all" style={{ width: `${d.pct}%` }} />
              </div>
              <span className="text-xs text-gray-400 w-6">{d.pct}%</span>
            </div>
          ))}
        </div>
      </div>

      {/* Comments */}
      <div className="space-y-3">
        {ratings.slice(-3).reverse().map((r, i) => {
          const patient = users.find(u => u.id === r.patientId);
          return (
            <div key={i} className="p-3 bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 bg-primary-100 rounded-full flex items-center justify-center text-xs font-bold text-primary-600">
                    {patient?.name?.[0] || '؟'}
                  </div>
                  <span className="text-xs font-medium text-gray-700 dark:text-gray-300">{patient?.name || 'مريض'}</span>
                </div>
                <StarInput value={r.score} onChange={() => {}} size={12} readonly />
              </div>
              {r.comment && <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">{r.comment}</p>}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default RateAppointmentModal;
