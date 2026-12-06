import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { X, Car, Phone, MapPin, Shield, CheckCircle2 } from 'lucide-react';
import confetti from 'canvas-confetti';

interface RegisterDriverModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const RegisterDriverModal: React.FC<RegisterDriverModalProps> = ({
  isOpen,
  onClose
}) => {
  const { registerNewDriver } = useApp();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('+91 ');
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [vehicleColor, setVehicleColor] = useState('Green & Yellow Eco Rickshaw');
  const [vehicleType, setVehicleType] = useState<'tomtom' | 'auto'>('tomtom');
  const [standbyZone, setStandbyZone] = useState('Campus Gate 1 (Main Entrance)');
  const [success, setSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !vehicleNumber.trim()) return;

    registerNewDriver({
      name: name.trim(),
      phone: phone.trim(),
      vehicleNumber: vehicleNumber.trim().toUpperCase(),
      vehicleColor,
      vehicleType,
      standbyZone
    });

    try {
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
    } catch {
      // ignore
    }

    setSuccess(true);
    setTimeout(() => {
      setSuccess(false);
      setName('');
      setVehicleNumber('');
      onClose();
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-100 animate-in fade-in zoom-in-95 duration-200">
        <div className="bg-gradient-to-r from-emerald-600 to-teal-700 p-5 text-white relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-white/80 hover:text-white bg-white/10 p-1.5 rounded-full"
          >
            <X className="w-5 h-5" />
          </button>
          <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-400 text-slate-900 px-2 py-0.5 rounded-full">
            Driver Onboarding
          </span>
          <h3 className="text-xl font-black mt-1">Register Campus Driver</h3>
          <p className="text-xs text-emerald-100">
            Submit driver & vehicle details for Campus Security / Proctor verification.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3.5">
          {success ? (
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-center space-y-1">
              <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
              <div className="text-sm font-bold text-emerald-900">Driver Registered!</div>
              <p className="text-xs text-emerald-700">
                Driver record submitted. Proctor will verify vehicle registration plate.
              </p>
            </div>
          ) : (
            <>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Driver Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="e.g. Ramesh Kumar Yadav (Ramesh Bhaiya)"
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Contact Phone Number (WhatsApp Enabled)
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Vehicle Plate No.
                  </label>
                  <input
                    type="text"
                    value={vehicleNumber}
                    onChange={e => setVehicleNumber(e.target.value)}
                    placeholder="UP-65-TT-XXXX"
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-300 uppercase font-mono font-bold"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Vehicle Type
                  </label>
                  <select
                    value={vehicleType}
                    onChange={e => setVehicleType(e.target.value as any)}
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-300 bg-white"
                  >
                    <option value="tomtom">TomTom E-Rickshaw (7-Seater)</option>
                    <option value="auto">Bajaj Auto (4-Seater)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Vehicle Color & Motif
                </label>
                <input
                  type="text"
                  value={vehicleColor}
                  onChange={e => setVehicleColor(e.target.value)}
                  placeholder="e.g. Emerald Green Solar Leaf Motif"
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-300"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Primary Standby Zone / Stand
                </label>
                <input
                  type="text"
                  value={standbyZone}
                  onChange={e => setStandbyZone(e.target.value)}
                  placeholder="e.g. Stands near Gate 1 & Station Road"
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-300"
                  required
                />
              </div>

              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-[11px] text-amber-800 flex items-start gap-2">
                <Shield className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
                <span>
                  After registration, the vehicle plate will undergo verification by Campus Proctor before receiving the "Verified by Campus Security" trust badge.
                </span>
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
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs"
                >
                  Register Driver
                </button>
              </div>
            </>
          )}
        </form>
      </div>
    </div>
  );
};
