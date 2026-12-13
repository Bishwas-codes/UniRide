import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { RidePool } from '../types';
import {
  X,
  MapPin,
  Phone,
  Calendar,
  Clock,
  Users,
  Shield,
  AlertCircle,
  Sparkles,
  CheckCircle2,
  Send
} from 'lucide-react';
import { formatTimeAmPm, formatDatePretty } from '../utils/fareCalculator';
import confetti from 'canvas-confetti';

interface JoinRideModalProps {
  pool: RidePool | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const JoinRideModal: React.FC<JoinRideModalProps> = ({
  pool,
  isOpen,
  onClose,
  onSuccess
}) => {
  const { currentUser, requestToJoinPool } = useApp();

  const [requestedSeats, setRequestedSeats] = useState(1);
  const [selectedDropPoint, setSelectedDropPoint] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (!isOpen || !pool) return null;

  // Available drop options: intermediate stoppages + final destination
  const dropOptions = [...pool.intermediateStoppages, pool.destination];
  const activeDrop = selectedDropPoint || pool.destination;

  // Proportional fare estimate: midway drop gets slight discount
  const isMidway = activeDrop !== pool.destination;
  const estimatedFare = isMidway
    ? Math.max(10, Math.round(pool.estimatedFarePerSeat * 0.75))
    : pool.estimatedFarePerSeat;
  const totalRiderCost = estimatedFare * requestedSeats;

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    const res = requestToJoinPool(pool.id, requestedSeats, activeDrop, message);
    if (!res.success) {
      setError(res.message);
      return;
    }

    try {
      confetti({
        particleCount: 50,
        spread: 50,
        origin: { y: 0.6 }
      });
    } catch {
      // ignore
    }

    setSuccessMsg(res.message);
    setTimeout(() => {
      onSuccess();
      onClose();
      setSuccessMsg('');
      setMessage('');
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden border border-slate-100 my-8 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="bg-emerald-900 p-5 text-white relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 p-1.5 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2 mb-1">
            <span className="bg-emerald-400 text-slate-900 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
              Seat Request
            </span>
            {pool.isWomenOnly && (
              <span className="bg-pink-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                <Shield className="w-3 h-3" /> Women-Only Pool
              </span>
            )}
          </div>
          <h2 className="text-xl font-bold">Request to Join Pool</h2>
          <p className="text-emerald-100 text-xs mt-0.5">
            Host will review your seat request and confirm your spot.
          </p>
        </div>

        {/* Content */}
        <form onSubmit={handleJoin} className="p-5 space-y-4">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center gap-2 font-semibold">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Ride Summary Card */}
          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/80 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-800">{pool.vehicleTypeName}</span>
              <span className="text-emerald-700 font-bold bg-emerald-100/80 px-2 py-0.5 rounded-md text-[11px]">
                {pool.seatsAvailable} seats empty
              </span>
            </div>

            <div className="text-xs space-y-1 text-slate-600">
              <div className="flex items-start gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-slate-800">From:</strong> {pool.origin}
                </span>
              </div>
              <div className="flex items-start gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-slate-800">To:</strong> {pool.destination}
                </span>
              </div>
              <div className="flex items-center gap-4 text-[11px] text-slate-500 pt-1 border-t border-slate-200/60 mt-1">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  {formatDatePretty(pool.departureDate)}
                </span>
                <span className="flex items-center gap-1 font-bold text-slate-700">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  {formatTimeAmPm(pool.departureTime)}
                </span>
                <span>Host: {pool.hostName}</span>
                {pool.hostPhone && (
                  <a
                    href={`tel:${pool.hostPhone}`}
                    className="inline-flex items-center gap-1 text-emerald-700 font-bold hover:underline ml-1"
                  >
                    <Phone className="w-3 h-3" /> {pool.hostPhone}
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Drop Point Selection (Stoppage System) */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Select Your Drop-off Checkpoint
            </label>
            <select
              value={activeDrop}
              onChange={e => setSelectedDropPoint(e.target.value)}
              className="w-full text-xs font-medium p-2.5 rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-emerald-500"
            >
              {dropOptions.map((opt, i) => (
                <option key={i} value={opt}>
                  {opt} {opt === pool.destination ? '(Final Destination)' : '(Midway Stoppage)'}
                </option>
              ))}
            </select>
            {isMidway && (
              <p className="text-[11px] text-emerald-700 mt-1 font-medium">
                💡 Midway drop detected! Proportional split applied (₹{estimatedFare}/seat instead of ₹{pool.estimatedFarePerSeat}).
              </p>
            )}
          </div>

          {/* Number of Seats */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Seats Needed
              </label>
              <select
                value={requestedSeats}
                onChange={e => setRequestedSeats(Number(e.target.value))}
                className="w-full text-xs font-bold p-2.5 rounded-xl border border-slate-300 bg-white"
              >
                {Array.from({ length: Math.min(3, pool.seatsAvailable) }, (_, i) => i + 1).map(
                  num => (
                    <option key={num} value={num}>
                      {num} Seat{num > 1 ? 's' : ''}
                    </option>
                  )
                )}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Your Estimated Fare
              </label>
              <div className="p-2 bg-emerald-50 border border-emerald-200 rounded-xl text-center">
                <span className="text-base font-extrabold text-emerald-800">
                  ₹{totalRiderCost}
                </span>
                <span className="text-[10px] text-emerald-600 block">
                  (₹{estimatedFare} × {requestedSeats})
                </span>
              </div>
            </div>
          </div>

          {/* Note to Host */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Coordination Note to Host (Optional)
            </label>
            <input
              type="text"
              value={message}
              onChange={e => setMessage(e.target.value)}
              placeholder="e.g. Catching the same train! Bringing 1 backpack & 1 trolley bag."
              className="w-full text-xs p-2.5 rounded-xl border border-slate-300"
            />
          </div>

          {/* Action buttons */}
          <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!!successMsg}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white text-xs font-bold shadow-md shadow-emerald-600/30 transition-all flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              Send Seat Request to {pool.hostName.split(' ')[0]}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
