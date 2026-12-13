import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Driver } from '../types';
import { X, Star, AlertCircle, CheckCircle2 } from 'lucide-react';
import confetti from 'canvas-confetti';

interface DriverReviewModalProps {
  driver: Driver | null;
  isOpen: boolean;
  onClose: () => void;
}

export const DriverReviewModal: React.FC<DriverReviewModalProps> = ({
  driver,
  isOpen,
  onClose
}) => {
  const { currentUser, addDriverReview } = useApp();
  const previous = driver?.reviews.find(r=>r.studentId===currentUser?.id);
  const [rating, setRating] = useState(previous?.rating ?? 0);
  const [saving,setSaving] = useState(false);
  const [error,setError] = useState('');
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState(previous?.comment ?? '');
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen || !driver) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rating || saving) return;
    setSaving(true);
    setError('');
    try {
      await addDriverReview(driver.id,rating,comment.trim());
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save rating.');
    } finally { setSaving(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-100 animate-in fade-in zoom-in-95 duration-200">
        <div className="bg-emerald-900 p-5 text-white relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-white/80 hover:text-white bg-white/10 p-1.5 rounded-full"
          >
            <X className="w-5 h-5" />
          </button>
          <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-400 text-slate-900 px-2 py-0.5 rounded-full">
            Driver Review & Rating
          </span>
          <h3 className="text-xl font-bold mt-1">Review {driver.name}</h3>
          <p className="text-xs text-emerald-100">
            Vehicle: {driver.vehicleNumber} ({driver.vehicleColor})
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {submitted ? (
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-center space-y-1">
              <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
              <div className="text-sm font-bold text-emerald-900">Review Submitted!</div>
              <p className="text-xs text-emerald-700">Your rating has been saved.</p><p><button type="button" onClick={onClose}>Done</button></p>
            </div>
          ) : (
            <>
              {/* Star selector */}
              <div className="text-center py-2">
                <label className="block text-xs font-bold text-slate-700 mb-2">
                  Rate Driver Experience (1 to 5 Stars)
                </label>
                <div className="flex items-center justify-center gap-2">
                  {[1, 2, 3, 4, 5].map(star => (
                    <button
                      type="button"
                      key={star}
                      aria-label={star + " stars"} aria-pressed={rating===star} onClick={() => setRating(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      className="p-1 text-2xl transition-transform hover:scale-125 focus:outline-none"
                    >
                      <Star
                        className={`w-8 h-8 ${
                          (hoverRating || rating) >= star
                            ? 'text-amber-400 fill-amber-400'
                            : 'text-slate-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
                <span className="text-xs font-bold text-slate-500 mt-1 block">
                  {rating === 0 ? 'Select a star' : rating === 5
                    ? 'Excellent • Safe & Courteous'
                    : rating === 4
                    ? 'Very Good • Punctual'
                    : rating === 3
                    ? 'Average'
                    : 'Needs Improvement'}
                </span>
              </div>

              {error && <p role="alert" className="text-red-700">{error}</p>}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Comment (optional)
                </label>
                <textarea
                  rows={3}
                  value={comment}
                  onChange={e => setComment(e.target.value)}
                  placeholder="e.g. Very polite bhaiya, drove safely inside campus, accepted UPI payment easily..."
                  className="w-full text-xs p-3 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  maxLength={500}
                />
              </div>

              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-[11px] text-slate-600">
                Reviewing as: <strong>{currentUser?.name}</strong> ({currentUser?.rollNo})
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  disabled={!rating || saving} type="submit"
                  className="disabled:opacity-50 px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs"
                >
                  {saving ? 'Saving…' : 'Save rating'}
                </button>
              </div>
            </>
          )}
        </form>
      </div>
    </div>
  );
};
