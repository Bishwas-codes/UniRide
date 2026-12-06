import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Calculator,
  Sparkles,
  Users,
  Car,
  TrendingDown,
  Info,
  DollarSign,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Share2
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const SmartFareCalculatorView: React.FC = () => {
  const { checkpoints } = useApp();

  // Inputs
  const [vehicleType, setVehicleType] = useState<'tomtom' | 'auto' | 'cab'>('tomtom');
  const [totalFare, setTotalFare] = useState<number>(140);
  const [capacity, setCapacity] = useState<number>(7);
  const [confirmedPassengers, setConfirmedPassengers] = useState<number>(5);
  const [selectedRoute, setSelectedRoute] = useState<string>('station');

  // Presets
  const handleRoutePreset = (preset: string) => {
    setSelectedRoute(preset);
    if (preset === 'station') {
      setVehicleType('tomtom');
      setTotalFare(140);
      setCapacity(7);
      setConfirmedPassengers(7);
    } else if (preset === 'airport') {
      setVehicleType('auto');
      setTotalFare(280);
      setCapacity(4);
      setConfirmedPassengers(4);
    } else if (preset === 'latenight') {
      setVehicleType('tomtom');
      setTotalFare(70);
      setCapacity(7);
      setConfirmedPassengers(5);
    } else if (preset === 'market') {
      setVehicleType('tomtom');
      setTotalFare(120);
      setCapacity(7);
      setConfirmedPassengers(6);
    }
  };

  // Calculations
  const farePerHeadFull = Math.round(totalFare / capacity);
  const farePerHeadCurrent = Math.round(totalFare / Math.max(1, confirmedPassengers));
  const soloBookingCost = totalFare;
  const netSavings = Math.max(0, soloBookingCost - farePerHeadFull);
  const savingsPercent = Math.round((netSavings / soloBookingCost) * 100);

  // Midway checkpoints sample
  const midwayStoppages = [
    { name: 'Campus Gate 1 (Origin)', ratio: 0.0, fare: 0 },
    { name: 'Girls Hostel Complex', ratio: 0.25, fare: Math.max(10, Math.round(farePerHeadFull * 0.4)) },
    { name: 'Medical College Chowk', ratio: 0.65, fare: Math.max(10, Math.round(farePerHeadFull * 0.75)) },
    { name: 'City Railway Station (Final Drop)', ratio: 1.0, fare: farePerHeadFull }
  ];

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-emerald-700 via-teal-800 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl">
        <div className="inline-flex items-center gap-1.5 bg-emerald-400/20 text-emerald-200 border border-emerald-400/30 px-3 py-1 rounded-full text-xs font-bold mb-2">
          <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
          Value-Add Idea #3: Smart Fare Split Simulator
        </div>
        <h1 className="text-2xl sm:text-3xl font-black">
          Smart Fare Split & Midway Proportional Calculator
        </h1>
        <p className="text-xs sm:text-sm text-emerald-100/90 mt-1 max-w-2xl">
          Simulate how TomTom & Auto rickshaw fares are automatically divided across student co-riders, including proportional discounts for riders dropped midway along the campus route.
        </p>
      </div>

      {/* Preset Route Buttons */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider shrink-0 mr-1">
          Preset Campus Routes:
        </span>
        {[
          { id: 'station', label: '🚉 Campus → Railway Station (₹140 / 7)', desc: 'TomTom 7-seater' },
          { id: 'airport', label: '✈️ Hostels → Airport Terminal (₹280 / 4)', desc: 'Auto 4-seater' },
          { id: 'latenight', label: '🌙 Central Library → Girls Hostel (₹70 / 7)', desc: 'Late night drop' },
          { id: 'market', label: '🛍️ Gate 1 → City Center Mall (₹120 / 7)', desc: 'Weekend errands' }
        ].map(p => (
          <button
            key={p.id}
            onClick={() => handleRoutePreset(p.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all border ${
              selectedRoute === p.id
                ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-400'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Interactive Configuration Controls */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-6">
          <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <Calculator className="w-4 h-4 text-emerald-600" />
            Route & Passenger Parameters
          </h2>

          {/* Vehicle selector */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">
              Vehicle Type
            </label>
            <div className="grid grid-cols-3 gap-3">
              {[
                { type: 'tomtom', name: 'TomTom E-Rickshaw', seats: 7, emoji: '🛺' },
                { type: 'auto', name: 'Bajaj Auto Rickshaw', seats: 4, emoji: '🛺' },
                { type: 'cab', name: 'Shared Campus Taxi', seats: 4, emoji: '🚕' }
              ].map(v => (
                <button
                  type="button"
                  key={v.type}
                  onClick={() => {
                    setVehicleType(v.type as any);
                    setCapacity(v.seats);
                    if (confirmedPassengers > v.seats) setConfirmedPassengers(v.seats);
                  }}
                  className={`p-3 rounded-2xl border text-center transition-all ${
                    vehicleType === v.type
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-900 font-bold ring-2 ring-emerald-500/20'
                      : 'border-slate-200 text-slate-600 hover:border-slate-300'
                  }`}
                >
                  <div className="text-xl mb-1">{v.emoji}</div>
                  <div className="text-xs font-bold">{v.name}</div>
                  <div className="text-[10px] text-slate-400">{v.seats} Seats Max</div>
                </button>
              ))}
            </div>
          </div>

          {/* Total Fare Slider */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-700">
                Total Fixed Vehicle Hire Fare (₹)
              </label>
              <span className="text-lg font-black text-slate-900 bg-slate-100 px-3 py-0.5 rounded-lg border border-slate-200">
                ₹{totalFare}
              </span>
            </div>
            <input
              type="range"
              min="40"
              max="500"
              step="10"
              value={totalFare}
              onChange={e => setTotalFare(Number(e.target.value))}
              className="w-full accent-emerald-600 h-2 bg-slate-200 rounded-lg cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-medium">
              <span>₹40 (Short Internal Campus)</span>
              <span>₹140 (Standard Station TomTom)</span>
              <span>₹500 (Outstation / Airport Cab)</span>
            </div>
          </div>

          {/* Confirmed Co-Riders Joined Slider */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-700">
                Confirmed Passengers Joined Pool
              </label>
              <span className="text-lg font-black text-emerald-700 bg-emerald-50 px-3 py-0.5 rounded-lg border border-emerald-200">
                {confirmedPassengers} / {capacity} Students
              </span>
            </div>
            <input
              type="range"
              min="1"
              max={capacity}
              step="1"
              value={confirmedPassengers}
              onChange={e => setConfirmedPassengers(Number(e.target.value))}
              className="w-full accent-emerald-600 h-2 bg-slate-200 rounded-lg cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-medium">
              <span>1 Student (Solo)</span>
              <span>{Math.ceil(capacity / 2)} Students (Half Full)</span>
              <span>{capacity} Students (Full Capacity)</span>
            </div>
          </div>

          {/* Midway Drop Stoppage Proportional Breakdown Table */}
          <div className="border border-slate-200 rounded-2xl p-4 bg-slate-50 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-800">
                Midway Drop Checkpoint Pricing (Proportional Algorithm)
              </h3>
              <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded">
                Distance Weighted
              </span>
            </div>

            <div className="divide-y divide-slate-200/80 text-xs">
              {midwayStoppages.map((stop, i) => (
                <div key={i} className="py-2.5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-white text-slate-700 border border-slate-300 text-[10px] font-bold flex items-center justify-center">
                      {i + 1}
                    </span>
                    <span className="font-medium text-slate-800">{stop.name}</span>
                  </div>
                  <div className="text-right">
                    {stop.fare === 0 ? (
                      <span className="text-slate-400 font-semibold text-[11px]">Boarding Point</span>
                    ) : (
                      <span className="font-extrabold text-emerald-700">
                        ₹{stop.fare} <span className="text-[10px] font-normal text-slate-500">/ person</span>
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Col: Live Summary Card & Pocket Savings */}
        <div className="space-y-4">
          <div className="bg-gradient-to-br from-emerald-600 to-teal-700 text-white p-6 rounded-3xl shadow-lg relative overflow-hidden">
            <div className="absolute right-0 bottom-0 opacity-10">
              <Sparkles className="w-36 h-36" />
            </div>

            <span className="text-[10px] font-bold uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded-full">
              Live Fare Calculation
            </span>

            <div className="mt-4 mb-2">
              <span className="text-xs text-emerald-100 block">At Full Capacity ({capacity} Seats):</span>
              <div className="text-4xl font-black tracking-tight">
                ₹{farePerHeadFull}
                <span className="text-sm font-semibold text-emerald-200 ml-1">/ student</span>
              </div>
            </div>

            <div className="bg-white/10 rounded-2xl p-3 backdrop-blur-xs text-xs space-y-1.5 mt-4 border border-white/10">
              <div className="flex justify-between text-emerald-100">
                <span>Total Vehicle Hire:</span>
                <span className="font-bold text-white">₹{totalFare}</span>
              </div>
              <div className="flex justify-between text-emerald-100">
                <span>Currently Confirmed ({confirmedPassengers}):</span>
                <span className="font-bold text-white">₹{farePerHeadCurrent} / student</span>
              </div>
              <div className="flex justify-between text-emerald-100 pt-1 border-t border-white/10">
                <span>Solo Booking Cost:</span>
                <span className="font-bold text-rose-300 line-through">₹{soloBookingCost}</span>
              </div>
            </div>

            {/* Savings Highlight */}
            <div className="mt-4 pt-4 border-t border-white/20">
              <div className="flex items-center gap-1.5 text-amber-300 font-black text-sm">
                <TrendingDown className="w-4 h-4" />
                <span>Save ₹{netSavings} per student ({savingsPercent}%)</span>
              </div>
              <p className="text-[11px] text-emerald-100 mt-1">
                By pooling a ₹{totalFare} TomTom with 7 batchmates, each student saves ₹{netSavings} compared to booking alone!
              </p>
            </div>
          </div>

          {/* Academic Viva Note */}
          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-2 text-xs">
            <h4 className="font-bold text-slate-800 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              Viva Viva Defense Note
            </h4>
            <p className="text-slate-600 leading-relaxed text-[11px]">
              "UniRide eliminates arbitrary price bargaining at campus gates. By locking transparent checkpoint fares and auto-splitting proportionally when co-riders board and drop, drivers receive their full vehicle hiring fee while each student pays local bus-equivalent rates."
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
