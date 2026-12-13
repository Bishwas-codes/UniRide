import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import {
  Car,
  MapPin,
  Shield,
  Star,
  Clock,
  Users,
  CheckCircle2,
  Radio,
  HandHeart,
  Navigation
} from 'lucide-react';
import { formatTimeAmPm, formatDatePretty } from '../utils/fareCalculator';

export const DriverDashboardView: React.FC = () => {
  const [years,setYears] = useState('');
  const [notice,setNotice] = useState('');
  const { saveExperience,currentUser, drivers, ridePools, checkpoints, updateDriverStatus, updateDriverLocation, expressInterestInPool } = useApp();

  const myDriver =
    drivers.find(d => d.id === currentUser?.driverId) ||
    drivers.find(d => d.phone === currentUser?.phone) ||
    null;

  const [standbyInput, setStandbyInput] = useState(myDriver?.standbyZone || currentUser?.hostel || '');
  const [savedZoneToast, setSavedZoneToast] = useState(false);
  const [offerFares, setOfferFares] = useState<Record<string, string>>({});
  const [interestToast, setInterestToast] = useState<Record<string, string>>({});
  const [sharingLocation, setSharingLocation] = useState(false);
  const [locError, setLocError] = useState("");
  const watchIdRef = useRef<number | null>(null);

  const stopLocationWatch = () => {
    if (watchIdRef.current !== null && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setSharingLocation(false);
  };

  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (myDriver && myDriver.currentStatus !== "AVAILABLE" && sharingLocation) {
      stopLocationWatch();
    }
  }, [myDriver?.currentStatus]);

  const toggleLiveLocation = () => {
    if (!myDriver) return;
    setLocError("");
    if (myDriver.currentStatus !== "AVAILABLE") {
      setLocError("Set your status to AVAILABLE to share live location.");
      return;
    }
    if (sharingLocation) {
      stopLocationWatch();
      updateDriverLocation(myDriver.id, null);
      return;
    }
    if (!navigator.geolocation) {
      setLocError("GPS geolocation is not supported on this browser.");
      return;
    }
    setSharingLocation(true);
    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        updateDriverLocation(myDriver.id, {
          lat: Number(pos.coords.latitude.toFixed(5)),
          lng: Number(pos.coords.longitude.toFixed(5)),
        });
      },
      (err) => {
        setLocError(err.message || "Unable to get GPS location. Allow location permission.");
        stopLocationWatch();
      },
      { enableHighAccuracy: true, maximumAge: 10000 }
    );
  };

  const activePools = ridePools.filter(p => p.status === 'LOOKING' || p.status === 'FULL');

  const handleStatusChange = (status: 'AVAILABLE' | 'BUSY' | 'OFFLINE') => {
    if (!myDriver) return;
    if (status !== "AVAILABLE") stopLocationWatch();
    updateDriverStatus(myDriver.id, status, standbyInput);
  };

  const handleSaveStandby = (e: React.FormEvent) => {
    e.preventDefault();
    if (!myDriver) return;
    updateDriverStatus(myDriver.id, myDriver.currentStatus, standbyInput);
    setSavedZoneToast(true);
    setTimeout(() => setSavedZoneToast(false), 2000);
  };

  const handleExpressInterest = async (poolId: string) => {
    const fareVal = offerFares[poolId] ? Number(offerFares[poolId]) : undefined;
    const res = await expressInterestInPool(poolId, fareVal);
    if (res.success) {
      setInterestToast(prev => ({ ...prev, [poolId]: 'Interest sent! Host has been notified.' }));
    } else {
      setInterestToast(prev => ({ ...prev, [poolId]: res.error || 'Could not send interest.' }));
    }
  };

  return (
    <div className="space-y-6">
      {/* Driver Status Card */}
      <div className="bg-emerald-900 rounded-xl p-6 text-white shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-xl bg-teal-500/20 border border-teal-400/30 flex items-center justify-center shrink-0">
              <Car className="w-8 h-8 text-teal-300" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl font-extrabold">{currentUser?.name}</h1>
                {myDriver?.verifiedByProctor ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    <Shield className="w-3 h-3" /> Verified Driver
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    Pending Admin Verification
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                {myDriver ? `${myDriver.vehicleNumber} • ${myDriver.vehicleType.toUpperCase()}` : 'Driver Account'}
              </p>
            </div>
          </div>

          {/* 3-State Availability Toggle */}
          {myDriver && (
            <div className="flex items-center gap-2 bg-slate-800/80 p-1.5 rounded-xl border border-slate-700">
              {(['AVAILABLE', 'BUSY', 'OFFLINE'] as const).map(st => {
                const active = myDriver.currentStatus === st;
                const colors =
                  st === 'AVAILABLE'
                    ? active
                      ? 'bg-emerald-500 text-slate-950 font-bold'
                      : 'text-slate-300 hover:text-white'
                    : st === 'BUSY'
                    ? active
                      ? 'bg-amber-400 text-slate-950 font-bold'
                      : 'text-slate-300 hover:text-white'
                    : active
                    ? 'bg-slate-600 text-white font-bold'
                    : 'text-slate-400 hover:text-white';
                return (
                  <button
                    key={st}
                    onClick={() => handleStatusChange(st)}
                    className={`px-3.5 py-2 rounded-xl text-xs transition-all flex items-center gap-1.5 ${colors}`}
                  >
                    <Radio className="w-3.5 h-3.5" />
                    {st}
                  </button>
                );
              })}
            </div>
          )}
        </div>


        {/* Live GPS Location Sharing (ONLY when AVAILABLE) */}
        {myDriver && (
          <div className="mt-4 pt-4 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs">
              <div className="font-bold text-white flex items-center gap-1.5">
                <Navigation className="w-3.5 h-3.5 text-emerald-400" />
                Live GPS Location {myDriver.currentStatus === "AVAILABLE" ? "(Available Only)" : "(Hidden while " + myDriver.currentStatus + ")"}
              </div>
              <p className="text-[11px] text-slate-300 mt-0.5">
                {myDriver.currentStatus !== "AVAILABLE"
                  ? "Switch status to AVAILABLE to share your live location with students."
                  : myDriver.liveLocation
                  ? `Live at ${myDriver.liveLocation.lat}, ${myDriver.liveLocation.lng} (updated ${myDriver.liveLocation.updatedAt})`
                  : "Not sharing live location yet."}
              </p>
              {locError && <p className="text-[11px] text-amber-300 mt-1">{locError}</p>}
            </div>
            {myDriver.currentStatus === "AVAILABLE" && (
              <button
                type="button"
                onClick={toggleLiveLocation}
                className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors shrink-0 ${
                  sharingLocation || myDriver.liveLocation
                    ? "bg-rose-500 hover:bg-rose-600 text-white"
                    : "bg-emerald-500 hover:bg-emerald-400 text-slate-950"
                }`}
              >
                <Navigation className="w-3.5 h-3.5" />
                {sharingLocation || myDriver.liveLocation ? "Stop Sharing Location" : "Share Live Location"}
              </button>
            )}
          </div>
        )}

        {/* Update Standby Zone */}
        {myDriver && (
          <form onSubmit={handleSaveStandby} className="mt-5 pt-4 border-t border-white/10 flex flex-col sm:flex-row gap-3">
            <div className="flex-1 relative">
              <MapPin className="w-4 h-4 text-teal-400 absolute left-3 top-3" />
              {checkpoints.length > 0 ? (
                <select
                  value={standbyInput}
                  onChange={e => setStandbyInput(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 text-sm bg-slate-800/90 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-teal-400 outline-none"
                >
                  {checkpoints.map(cp => (
                    <option key={cp.id} value={cp.name}>
                      {cp.name} ({cp.category})
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  value={standbyInput}
                  onChange={e => setStandbyInput(e.target.value)}
                  placeholder="Current standby location"
                  className="w-full pl-9 pr-3 py-2.5 text-sm bg-slate-800/90 border border-slate-700 rounded-xl text-white placeholder-slate-400 focus:ring-2 focus:ring-teal-400 outline-none"
                />
              )}
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" />
              {savedZoneToast ? 'Standby Updated!' : 'Update Standby Zone'}
            </button>
          </form>
        )}
      </div>

      {/* Live Student Ride Pools (NO Host Contact Info — Interested Button Instead) */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Active Ride Pools</h2>
            <p className="text-xs text-slate-500">
              Got a better fare deal? Press <strong>Interested</strong> to notify the host with your details so they can call and assign you.
            </p>
          </div>
          <span className="px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full text-xs font-bold border border-emerald-200">
            {activePools.length} Active
          </span>
        </div>

        {activePools.length === 0 ? (
          <div className="text-center py-10 text-slate-400 text-sm">
            No active student ride pools right now. When a host posts a ride, it will appear here live!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activePools.map(pool => {
              const alreadyInterested =
                myDriver && pool.interestedDrivers?.some(d => d.driverId === myDriver.id);

              return (
                <div
                  key={pool.id}
                  className="border border-slate-200 rounded-xl p-4 hover:border-teal-300 transition-all bg-slate-50/50 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-teal-100 text-teal-800">
                        {pool.poolCategory}
                      </span>
                      <h3 className="font-bold text-slate-900 text-sm mt-1.5">
                        {pool.origin} → {pool.destination}
                      </h3>
                      {pool.intermediateStoppages.length > 0 && (
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          Via: {pool.intermediateStoppages.join(', ')}
                        </p>
                      )}
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-extrabold text-emerald-700">₹{pool.totalEstimatedFare}</div>
                      <div className="text-[10px] text-slate-500">Current Est.</div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      {formatDatePretty(pool.departureDate)} • {formatTimeAmPm(pool.departureTime)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-slate-400" />
                      {pool.currentConfirmed}/{pool.totalCapacity} passengers
                    </span>
                  </div>

                  {/* Interested / Better Deal Action (No Host Phone/Contact Exposed) */}
                  <div className="pt-3 border-t border-slate-200 space-y-2">
                    {alreadyInterested ? (
                      <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-xl">
                        <CheckCircle2 className="w-4 h-4" />
                        Interest Sent — Host has your details and can call you!
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <div className="relative flex-1">
                          <span className="absolute left-3 top-2 text-xs font-bold text-slate-400">₹</span>
                          <input
                            type="number"
                            min="10"
                            value={offerFares[pool.id] || ''}
                            onChange={e => setOfferFares(prev => ({ ...prev, [pool.id]: e.target.value }))}
                            placeholder={`Offer fare (e.g. ${Math.max(20, pool.totalEstimatedFare - 20)})`}
                            className="w-full pl-6 pr-2 py-1.5 text-xs border border-slate-300 rounded-xl bg-white focus:ring-2 focus:ring-teal-500 outline-none"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => handleExpressInterest(pool.id)}
                          className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors shrink-0"
                        >
                          <HandHeart className="w-3.5 h-3.5" />
                          Interested
                        </button>
                      </div>
                    )}
                    {interestToast[pool.id] && !alreadyInterested && (
                      <p className="text-[11px] text-amber-700 font-medium">{interestToast[pool.id]}</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {myDriver && <form className="p-5 border bg-white rounded-xl text-sm" onSubmit={async e=>{
        e.preventDefault();
        setNotice('Saving…');
        try { await saveExperience(Number(years)); setNotice('Experience saved.'); }
        catch (err) { setNotice(err instanceof Error ? err.message : 'Unable to save.'); }
      }}>
        <label>Driving experience in years · {myDriver.reportedExperienceYears ?? 'Not provided'}
          <input className="border rounded-lg p-2 mx-2 w-24" required type="number" min="0" max="80" step="1" value={years} onChange={e=>{setYears(e.target.value);setNotice('')}} />
        </label>
        <button disabled={notice==='Saving…'} className="bg-emerald-700 text-white rounded-lg px-3 py-2">Save experience</button>
        <p role="status">{notice}</p>
      </form>}
      {/* Driver Ratings & Reviews */}
      {myDriver && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
              Your Student Ratings {myDriver.reviews.length ? myDriver.rating?.toFixed(1) + ' / 5' : '· Not rated yet'}
            </h2>
            <span className="text-xs text-slate-500">{myDriver.reviews.length} reviews</span>
          </div>
          {myDriver.reviews.length === 0 ? (
            <p className="text-xs text-slate-400">No student reviews yet.</p>
          ) : (
            <div className="space-y-2.5">
              {myDriver.reviews.map(rev => (
                <div key={rev.id} className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs">
                  <div className="flex items-center justify-between font-semibold text-slate-800">
                    <span>{rev.studentName}</span>
                    <span className="text-amber-600">★ {rev.rating}/5</span>
                  </div>
                  <p className="text-slate-600 mt-1">{rev.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
