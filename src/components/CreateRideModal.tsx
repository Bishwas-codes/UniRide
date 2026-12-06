import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  X,
  Plus,
  Trash2,
  Shield,
  Clock,
  Calendar,
  Users,
  Car,
  AlertCircle,
  Sparkles,
  Info,
  MapPin,
  Check,
  Phone
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface CreateRideModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (poolId: string) => void;
}

export const CreateRideModal: React.FC<CreateRideModalProps> = ({
  isOpen,
  onClose,
  onSuccess
}) => {
  const { currentUser, checkpoints, drivers, createRidePool } = useApp();

  const [origin, setOrigin] = useState(checkpoints[0]?.name || 'Campus Gate 1 (Main Entrance)');
  const [destination, setDestination] = useState('');
  const [viaText, setViaText] = useState('');
  const [driverPhone, setDriverPhone] = useState('');
  const [driverName, setDriverName] = useState('');
  const [driverVehicleNumber, setDriverVehicleNumber] = useState('');

  // Default date to tomorrow
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const [departureDate, setDepartureDate] = useState(tomorrow.toISOString().split('T')[0]);
  const [departureTime, setDepartureTime] = useState('06:00');

  const [poolCategory, setPoolCategory] = useState<
    'Station Pool' | 'Exam Pool' | 'Airport Pool' | 'Campus Regular' | 'Late Night Transit' | 'Market Run'
  >('Station Pool');

  const [vehicleType, setVehicleType] = useState<'tomtom' | 'auto' | 'cab'>('tomtom');
  const [totalCapacity, setTotalCapacity] = useState(7);
  const [totalEstimatedFare, setTotalEstimatedFare] = useState(140);
  const [isWomenOnly, setIsWomenOnly] = useState(currentUser?.gender === 'Female');
  const [luggageFriendly, setLuggageFriendly] = useState(true);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  // Handle vehicle capacity presets
  const handleVehicleChange = (type: 'tomtom' | 'auto' | 'cab') => {
    setVehicleType(type);
    if (type === 'tomtom') {
      setTotalCapacity(7);
      setTotalEstimatedFare(140);
    } else if (type === 'auto') {
      setTotalCapacity(4);
      setTotalEstimatedFare(200);
    } else {
      setTotalCapacity(4);
      setTotalEstimatedFare(350);
    }
  };

  

  const estimatedPerSeat = Math.round(totalEstimatedFare / totalCapacity);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!destination.trim()) {
      setError('Please enter the final destination.');
      return;
    }
    if (origin.trim().toLowerCase() === destination.trim().toLowerCase()) {
      setError('Origin and Final Destination cannot be the same.');
      return;
    }

    if (isWomenOnly && currentUser?.gender !== 'Female') {
      setError('Women-only pools can only be created by female student hosts.');
      return;
    }

    const parsedVia = viaText.split(',').map(s => s.trim()).filter(Boolean);
    const newPoolId = createRidePool({
      origin,
      destination: destination.trim(),
      intermediateStoppages: parsedVia,
      departureDate,
      departureTime,
      poolCategory,
      vehicleType,
      totalCapacity,
      totalEstimatedFare,
      isWomenOnly,
      luggageFriendly,
      notes,
      driverPhone: driverPhone.trim() || undefined,
      driverName: driverName.trim() || undefined,
      driverVehicleNumber: driverVehicleNumber.trim() || undefined
    });

    // Confetti celebration
    try {
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 }
      });
    } catch {
      // ignore
    }

    onSuccess(newPoolId);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden border border-slate-100 my-8 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-600 to-teal-700 p-6 text-white relative">
          <button
            onClick={onClose}
            className="absolute top-5 right-5 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 p-1.5 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2 mb-1">
            <span className="bg-emerald-400 text-slate-900 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
              Create New Ride Pool
            </span>
            {isWomenOnly && (
              <span className="bg-pink-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                <Shield className="w-3 h-3" /> Women-Only Safe Pool
              </span>
            )}
          </div>
          <h2 className="text-2xl font-black">Host a Campus Ride Pool</h2>
          <p className="text-emerald-100 text-xs mt-1">
            Publish your travel plan, let co-students join drop points, and split the tomtom fare!
          </p>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Host info card */}
          <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/70 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img
                src={currentUser?.avatar}
                alt={currentUser?.name}
                className="w-10 h-10 rounded-full object-cover ring-2 ring-emerald-500"
              />
              <div>
                <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <span>Host: {currentUser?.name}</span>
                  <span className="bg-emerald-100 text-emerald-800 text-[10px] px-1.5 py-0.2 rounded font-semibold">
                    {currentUser?.rollNo}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500">
                  {currentUser?.department} • {currentUser?.hostel}
                </p>
              </div>
            </div>
            <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
              Verified Student
            </span>
          </div>

          {/* Pool Category */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">
              Ride Category / Purpose
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {[
                { id: 'Station Pool', label: '🚉 Station Pool', desc: 'Catching trains' },
                { id: 'Airport Pool', label: '✈️ Airport Pool', desc: 'Catching flights' },
                { id: 'Exam Pool', label: '📝 Exam Special', desc: 'Timely test drop' },
                { id: 'Late Night Transit', label: '🌙 Late Night', desc: 'Library / Lab drop' },
                { id: 'Market Run', label: '🛍️ Market / Mall', desc: 'Weekend errands' },
                { id: 'Campus Regular', label: '🎓 Campus Transit', desc: 'Daily commute' }
              ].map(cat => (
                <button
                  type="button"
                  key={cat.id}
                  onClick={() => setPoolCategory(cat.id as any)}
                  className={`p-2.5 rounded-xl text-left border text-xs transition-all ${
                    poolCategory === cat.id
                      ? 'border-emerald-500 bg-emerald-50/70 text-emerald-900 font-bold ring-1 ring-emerald-500'
                      : 'border-slate-200 hover:border-slate-300 text-slate-600'
                  }`}
                >
                  <div className="font-semibold">{cat.label}</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">{cat.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Route: Origin & Destination */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                Origin / Pickup Checkpoint
              </label>
              <select
                value={origin}
                onChange={e => setOrigin(e.target.value)}
                className="w-full text-xs font-medium p-2.5 rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              >
                {checkpoints.map(cp => (
                  <option key={cp.id} value={cp.name}>
                    {cp.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-rose-500" />
                Final Destination (Enter Manually)
              </label>
              <input
                type="text"
                required
                value={destination}
                onChange={e => setDestination(e.target.value)}
                placeholder="e.g., Tezpur Railway Station / ASTC Bus Stand"
                className="w-full text-xs font-medium p-2.5 rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Via Route (Manual Input) */}
          <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Via (Optional — Type route places manually)
            </label>
            <input
              type="text"
              value={viaText}
              onChange={e => setViaText(e.target.value)}
              placeholder="e.g., Central Library, Mission Chariali, Medical Chowk (comma-separated)"
              className="w-full text-xs font-medium p-2.5 rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
            <p className="text-[10px] text-slate-500 mt-1">
              Separate multiple places with commas so co-riders know the exact route.
            </p>
          </div>

          {/* Date & Time */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-slate-500" />
                Departure Date
              </label>
              <input
                type="date"
                value={departureDate}
                onChange={e => setDepartureDate(e.target.value)}
                className="w-full text-xs font-medium p-2.5 rounded-xl border border-slate-300 bg-white"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-slate-500" />
                Departure Time (24h)
              </label>
              <input
                type="time"
                value={departureTime}
                onChange={e => setDepartureTime(e.target.value)}
                className="w-full text-xs font-medium p-2.5 rounded-xl border border-slate-300 bg-white"
                required
              />
            </div>
          </div>

          {/* Vehicle Selection & Capacity */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">
              Vehicle Type & Capacity
            </label>
            <div className="grid grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => handleVehicleChange('tomtom')}
                className={`p-3 rounded-2xl border text-center transition-all ${
                  vehicleType === 'tomtom'
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-900 font-bold ring-2 ring-emerald-500/30'
                    : 'border-slate-200 text-slate-600 hover:border-slate-300'
                }`}
              >
                <div className="text-xl mb-1">🛺</div>
                <div className="text-xs font-bold">TomTom E-Rickshaw</div>
                <div className="text-[10px] text-slate-500 mt-0.5">7 Passenger Seats</div>
              </button>

              <button
                type="button"
                onClick={() => handleVehicleChange('auto')}
                className={`p-3 rounded-2xl border text-center transition-all ${
                  vehicleType === 'auto'
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-900 font-bold ring-2 ring-emerald-500/30'
                    : 'border-slate-200 text-slate-600 hover:border-slate-300'
                }`}
              >
                <div className="text-xl mb-1">🛺</div>
                <div className="text-xs font-bold">Bajaj Auto</div>
                <div className="text-[10px] text-slate-500 mt-0.5">4 Passenger Seats</div>
              </button>

              <button
                type="button"
                onClick={() => handleVehicleChange('cab')}
                className={`p-3 rounded-2xl border text-center transition-all ${
                  vehicleType === 'cab'
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-900 font-bold ring-2 ring-emerald-500/30'
                    : 'border-slate-200 text-slate-600 hover:border-slate-300'
                }`}
              >
                <div className="text-xl mb-1">🚕</div>
                <div className="text-xs font-bold">Campus Taxi / Cab</div>
                <div className="text-[10px] text-slate-500 mt-0.5">4 Passenger Seats</div>
              </button>
            </div>
          </div>

          {/* Fare Calculator preview box */}
          <div className="bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200 p-4 rounded-2xl">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-emerald-600" />
                Smart Fare Split Calculator
              </span>
              <span className="text-[10px] bg-emerald-200/60 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
                Auto-Split Formula
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                  Total Vehicle Fare (₹)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-xs font-bold text-slate-500">₹</span>
                  <input
                    type="number"
                    min="20"
                    max="1000"
                    step="10"
                    value={totalEstimatedFare}
                    onChange={e => setTotalEstimatedFare(Number(e.target.value) || 0)}
                    className="w-full pl-6 pr-2 py-2 text-xs font-bold rounded-xl border border-emerald-300 bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                  Total No. of Passengers
                </label>
                <input
                  type="number"
                  min="2"
                  max="15"
                  value={totalCapacity}
                  onChange={e => setTotalCapacity(Math.max(2, Number(e.target.value) || 2))}
                  className="w-full px-3 py-2 text-xs font-bold rounded-xl border border-emerald-300 bg-white"
                />
              </div>

              <div className="col-span-2 sm:col-span-1">
                <label className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider block mb-1">
                  Est. Fare / Person
                </label>
                <div className="text-base font-extrabold py-1.5 px-3 bg-emerald-600 text-white rounded-xl shadow-xs text-center">
                  ₹{estimatedPerSeat} <span className="text-[10px] font-medium opacity-80">/ rider</span>
                </div>
              </div>
            </div>

            <p className="text-[11px] text-emerald-800 mt-2.5 flex items-center gap-1">
              <Info className="w-3.5 h-3.5 shrink-0" />
              If {totalCapacity} passengers join, each pays only ₹{estimatedPerSeat} instead of paying the full ₹{totalEstimatedFare} solo!
            </p>
          </div>

          {/* Chosen Driver Details (Negotiated by Host) */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-emerald-600" />
                Driver Details (After Negotiating Fare)
              </label>
              {drivers.length > 0 && (
                <select
                  onChange={e => {
                    const d = drivers.find(x => x.id === e.target.value);
                    if (d) {
                      setDriverName(d.name);
                      setDriverPhone(d.phone);
                      setDriverVehicleNumber(d.vehicleNumber);
                    }
                  }}
                  defaultValue=""
                  className="text-[11px] px-2 py-1 rounded-lg border border-slate-300 bg-white text-slate-700"
                >
                  <option value="">Auto-fill from Driver Directory...</option>
                  {drivers.map(d => (
                    <option key={d.id} value={d.id}>
                      {d.name} ({d.vehicleNumber})
                    </option>
                  ))}
                </select>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <input
                type="tel"
                value={driverPhone}
                onChange={e => setDriverPhone(e.target.value)}
                placeholder="Driver Phone Number *"
                className="w-full text-xs p-2.5 rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-emerald-500 outline-none"
              />
              <input
                type="text"
                value={driverName}
                onChange={e => setDriverName(e.target.value)}
                placeholder="Driver Name (optional)"
                className="w-full text-xs p-2.5 rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-emerald-500 outline-none"
              />
              <input
                type="text"
                value={driverVehicleNumber}
                onChange={e => setDriverVehicleNumber(e.target.value)}
                placeholder="Vehicle No. (optional)"
                className="w-full text-xs p-2.5 rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-emerald-500 outline-none uppercase"
              />
            </div>
            <p className="text-[10px] text-slate-500">
              Call drivers from the Driver Directory to negotiate the best fare, then enter your chosen driver&apos;s phone number here.
            </p>
          </div>

          {/* Safety & Preferences Toggles */}
          <div className="space-y-2.5">
            {/* Women-Only Pool Toggle */}
            <div
              onClick={() => {
                if (currentUser?.gender !== 'Female') {
                  alert('Women-Only filter can only be hosted and joined by female students.');
                  return;
                }
                setIsWomenOnly(!isWomenOnly);
              }}
              className={`p-3.5 rounded-2xl border cursor-pointer transition-all flex items-start gap-3 ${
                isWomenOnly
                  ? 'border-pink-300 bg-pink-50/70'
                  : 'border-slate-200 bg-slate-50 hover:bg-slate-100/70'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                  isWomenOnly ? 'bg-pink-600 text-white' : 'border border-slate-300 bg-white'
                }`}
              >
                {isWomenOnly && <Check className="w-3.5 h-3.5" />}
              </div>
              <div className="flex-1">
                <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <span>Women-Only Campus Pool</span>
                  <span className="bg-pink-100 text-pink-700 text-[10px] font-bold px-1.5 py-0.2 rounded-full">
                    Campus Safety Shield
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Restricts seat requests strictly to verified female students. Ideal for late-night library drops and early morning station runs.
                </p>
              </div>
            </div>

            {/* Luggage friendly */}
            <label className="p-3 rounded-2xl border border-slate-200 bg-slate-50 flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={luggageFriendly}
                onChange={e => setLuggageFriendly(e.target.checked)}
                className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500"
              />
              <div>
                <span className="text-xs font-bold text-slate-800">Trolley / Luggage Friendly</span>
                <p className="text-[11px] text-slate-500">
                  Vehicle has roof rack or trunk space for train/flight suitcases.
                </p>
              </div>
            </label>
          </div>

          {/* Notes & Meeting Instructions */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Pickup & Assembly Notes (Optional)
            </label>
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="e.g. Assembling near Gate 1 ATM booth 10 mins prior. I am in a black hoodie. Driver already contacted."
              rows={2}
              className="w-full text-xs p-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>

          {/* Submit Buttons */}
          <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white text-xs font-bold shadow-md shadow-emerald-600/30 transition-all flex items-center gap-1.5"
            >
              <Sparkles className="w-4 h-4" />
              Publish Pool to Campus Board
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
