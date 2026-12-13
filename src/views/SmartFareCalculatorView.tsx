import React, { useState } from 'react';
import { Calculator, Users, TrendingDown, CheckCircle2 } from 'lucide-react';

export const SmartFareCalculatorView: React.FC = () => {
  const [totalFare, setTotalFare] = useState<string>('140');
  const [maxPassengers, setMaxPassengers] = useState<number>(7);
  const [confirmedPassengers, setConfirmedPassengers] = useState<number>(5);

  const numericFare = Math.max(0, Number(totalFare) || 0);
  const clampedConfirmed = Math.min(confirmedPassengers, maxPassengers);

  const farePerHeadCurrent = Math.round(numericFare / Math.max(1, clampedConfirmed));
  const farePerHeadFull = Math.round(numericFare / Math.max(1, maxPassengers));
  const netSavings = Math.max(0, numericFare - farePerHeadFull);
  const savingsPercent = numericFare > 0 ? Math.round((netSavings / numericFare) * 100) : 0;

  const handleMaxPassengersChange = (val: number) => {
    const nextMax = Math.min(10, Math.max(1, val));
    setMaxPassengers(nextMax);
    if (confirmedPassengers > nextMax) {
      setConfirmedPassengers(nextMax);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-emerald-900 rounded-2xl p-6 sm:p-8 text-white shadow-xl">
        <div className="flex items-center gap-2 text-emerald-300 text-xs font-bold uppercase tracking-wider mb-1">
          <Calculator className="w-4 h-4" />
          Smart Fare Split Tool
        </div>
        <h1 className="text-2xl sm:text-3xl font-black">Split the Fare</h1>
        <p className="text-xs sm:text-sm text-emerald-100 mt-1">
          Set total vehicle fare, max passengers (up to 10), and confirmed passengers to calculate each rider&apos;s share.
        </p>
      </div>

      {/* Main Calculator Card */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6 shadow-xs">
          {/* Total Vehicle Fare */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Total Vehicle Fare (₹)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-3 text-sm font-bold text-slate-500">₹</span>
              <input
                type="number"
                min="10"
                max="5000"
                value={totalFare}
                onChange={e => setTotalFare(e.target.value)}
                placeholder="140"
                className="w-full pl-8 pr-4 py-2.5 text-base font-bold rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>
          </div>

          {/* Max Passengers Bar (1 - 10) */}
          <div>
            <div className="flex items-center justify-between text-xs font-bold text-slate-700 mb-2">
              <span className="flex items-center gap-1.5">
                <Users className="w-4 h-4 text-emerald-600" />
                Max Passengers (Limit: 10)
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-extrabold">
                {maxPassengers} Seats
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={10}
              value={maxPassengers}
              onChange={e => handleMaxPassengersChange(Number(e.target.value))}
              className="w-full accent-emerald-600 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-semibold mt-1">
              <span>1</span>
              <span>5</span>
              <span>10</span>
            </div>
          </div>

          {/* Confirmed Passengers Bar (1 - maxPassengers) */}
          <div>
            <div className="flex items-center justify-between text-xs font-bold text-slate-700 mb-2">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-teal-600" />
                Confirmed Passengers
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-teal-100 text-teal-800 font-extrabold">
                {clampedConfirmed} / {maxPassengers}
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={maxPassengers}
              value={clampedConfirmed}
              onChange={e => setConfirmedPassengers(Number(e.target.value))}
              className="w-full accent-teal-600 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-semibold mt-1">
              <span>1</span>
              <span>{maxPassengers} (Max)</span>
            </div>
          </div>
        </div>

        {/* Results Card */}
        <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-2xl border border-emerald-200 p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="bg-white rounded-2xl p-5 border border-emerald-200 shadow-2xs">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                Current Fare Per Person ({clampedConfirmed} riders)
              </span>
              <div className="text-4xl font-black text-emerald-700 mt-1">
                ₹{farePerHeadCurrent}
                <span className="text-sm font-semibold text-slate-500"> / person</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white rounded-2xl p-4 border border-slate-200">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  If Pool Full ({maxPassengers} riders)
                </span>
                <div className="text-2xl font-black text-slate-900 mt-1">₹{farePerHeadFull}</div>
              </div>

              <div className="bg-white rounded-2xl p-4 border border-slate-200">
                <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider flex items-center gap-1">
                  <TrendingDown className="w-3.5 h-3.5" /> Savings vs Solo
                </span>
                <div className="text-2xl font-black text-emerald-600 mt-1">
                  {savingsPercent}% <span className="text-xs font-bold">(₹{netSavings})</span>
                </div>
              </div>
            </div>
          </div>

          <p className="text-xs text-emerald-900/80">
            Equal split formula: Total Vehicle Fare (₹{numericFare}) ÷ Confirmed Passengers ({clampedConfirmed}).
          </p>
        </div>
      </div>
    </div>
  );
};
