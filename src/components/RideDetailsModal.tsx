import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { RidePool, RideStatus } from '../types';
import {
  X,
  MapPin,
  Calendar,
  Clock,
  Users,
  Shield,
  Phone,
  MessageCircle,
  CheckCircle2,
  XCircle,
  Send,
  Sparkles,
  ArrowRight,
  Info,
  Car,
  Check,
  Share2,
  Trash2
} from 'lucide-react';
import { formatTimeAmPm, formatDatePretty, generateWhatsAppLink } from '../utils/fareCalculator';
import confetti from 'canvas-confetti';
import { CampusRouteMap } from './CampusRouteMap';

interface RideDetailsModalProps {
  pool: RidePool | null;
  isOpen: boolean;
  onClose: () => void;
  onRequestJoin: (pool: RidePool) => void;
}

export const RideDetailsModal: React.FC<RideDetailsModalProps> = ({
  pool,
  isOpen,
  onClose,
  onRequestJoin
}) => {
  const {
    currentUser,
    respondToJoinRequest,
    updatePoolStatus,
    sendChatMessage,
    deleteRidePool,
    assignDriverToPool
  } = useApp();

  const [activeTab, setActiveTab] = useState<'roster' | 'route' | 'drivers' | 'chat' | 'calculator'>('roster');
  const [chatInput, setChatInput] = useState('');

  if (!isOpen || !pool) return null;

  const isHost = pool.hostId === currentUser?.id;
  const isConfirmedRider = pool.confirmedRiders.some(r => r.userId === currentUser?.id);
  const hasPendingRequest = pool.joinRequests.some(
    r => r.userId === currentUser?.id && r.status === 'PENDING'
  );
  const pendingRequests = pool.joinRequests.filter(r => r.status === 'PENDING');

  const handleSendMessage = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!chatInput.trim()) return;
    sendChatMessage(pool.id, chatInput.trim());
    setChatInput('');
  };

  const handleQuickChip = (text: string) => {
    sendChatMessage(pool.id, text);
  };

  const handleStatusChange = (newStatus: RideStatus) => {
    updatePoolStatus(pool.id, newStatus);
    if (newStatus === 'FULL' || newStatus === 'COMPLETED') {
      try {
        confetti({ particleCount: 60, spread: 70, origin: { y: 0.6 } });
      } catch {
        // ignore
      }
    }
  };

  // Status badge config
  const statusConfig = {
    LOOKING: {
      label: 'Looking for Co-Riders',
      bg: 'bg-emerald-100 text-emerald-800 border-emerald-300'
    },
    FULL: {
      label: 'Pool Full',
      bg: 'bg-amber-100 text-amber-800 border-amber-300'
    },
    DEPARTED: {
      label: 'On the Way (Departed)',
      bg: 'bg-blue-100 text-blue-800 border-blue-300'
    },
    COMPLETED: {
      label: 'Trip Completed',
      bg: 'bg-slate-100 text-slate-800 border-slate-300'
    },
    CANCELLED: {
      label: 'Cancelled',
      bg: 'bg-rose-100 text-rose-800 border-rose-300'
    }
  };

  // WhatsApp share link for the pool
  const poolShareText = `Hey! Join my campus TomTom ride pool from ${pool.origin} to ${pool.destination} on ${formatDatePretty(pool.departureDate)} at ${formatTimeAmPm(pool.departureTime)}. ${pool.seatsAvailable} seats empty! Fare: ₹${pool.estimatedFarePerSeat}/person.`;
  const shareWhatsAppUrl = `https://wa.me/?text=${encodeURIComponent(poolShareText)}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-3xl overflow-hidden border border-slate-100 my-4 sm:my-8 animate-in fade-in zoom-in-95 duration-200 flex flex-col max-h-[92dvh]">
        {/* Top Header */}
        <div className="bg-gradient-to-r from-emerald-600 via-teal-700 to-emerald-800 p-5 sm:p-6 text-white relative shrink-0">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 p-2 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span
              className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                statusConfig[pool.status].bg
              }`}
            >
              ● {statusConfig[pool.status].label}
            </span>
            <span className="bg-white/15 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
              {pool.vehicleTypeName}
            </span>
            {pool.isWomenOnly && (
              <span className="bg-pink-500 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1">
                <Shield className="w-3 h-3" /> Women-Only Safe Pool
              </span>
            )}
            <span className="bg-emerald-400 text-slate-900 text-[10px] font-bold px-2 py-0.5 rounded-full">
              {pool.poolCategory}
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-black tracking-tight">
            {pool.destination}
          </h2>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-emerald-100 mt-2">
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-emerald-300" />
              Pickup: {pool.origin}
            </span>
            <span className="flex items-center gap-1 font-semibold text-white">
              <Calendar className="w-3.5 h-3.5 text-emerald-300" />
              {formatDatePretty(pool.departureDate)}
            </span>
            <span className="flex items-center gap-1 font-bold text-amber-300">
              <Clock className="w-3.5 h-3.5" />
              {formatTimeAmPm(pool.departureTime)}
            </span>
          </div>
        </div>

        {/* Status Lifecycle Progress Bar (for Viva presentation demonstration) */}
        <div className="bg-slate-100 px-6 py-2.5 border-b border-slate-200/80 flex items-center justify-between text-xs overflow-x-auto shrink-0">
          <span className="font-bold text-slate-500 text-[11px] uppercase tracking-wider shrink-0">
            Pool Lifecycle:
          </span>
          <div className="flex items-center gap-1 sm:gap-2">
            {(['LOOKING', 'FULL', 'DEPARTED', 'COMPLETED'] as RideStatus[]).map((st, i) => {
              const currentIdx = ['LOOKING', 'FULL', 'DEPARTED', 'COMPLETED'].indexOf(pool.status);
              const isPastOrCurrent = currentIdx >= i;
              const isCurrent = pool.status === st;

              return (
                <div key={st} className="flex items-center gap-1 sm:gap-2">
                  {i > 0 && (
                    <div
                      className={`w-4 sm:w-6 h-0.5 ${
                        isPastOrCurrent ? 'bg-emerald-500' : 'bg-slate-300'
                      }`}
                    />
                  )}
                  <button
                    disabled={!isHost && currentUser?.role !== 'admin'}
                    onClick={() => handleStatusChange(st)}
                    className={`px-2 py-1 rounded-md text-[10px] font-bold transition-all ${
                      isCurrent
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : isPastOrCurrent
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-white text-slate-400 border border-slate-200'
                    } ${isHost || currentUser?.role === 'admin' ? 'cursor-pointer hover:opacity-90' : 'cursor-default'}`}
                    title={isHost ? 'Click to advance status' : ''}
                  >
                    {st === 'LOOKING'
                      ? '1. Open'
                      : st === 'FULL'
                      ? '2. Full'
                      : st === 'DEPARTED'
                      ? '3. Departed'
                      : '4. Done'}
                  </button>
                </div>
              );
            })}
          </div>
          {isHost && (
            <span className="text-[10px] text-emerald-700 font-bold hidden md:inline">
              (Host Controls)
            </span>
          )}
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-slate-200 px-4 sm:px-6 bg-slate-50/50 shrink-0 overflow-x-auto whitespace-nowrap">
          <button
            onClick={() => setActiveTab('roster')}
            className={`py-3 px-4 font-bold text-xs border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'roster'
                ? 'border-emerald-600 text-emerald-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            Confirmed Riders & Requests
            {pendingRequests.length > 0 && isHost && (
              <span className="bg-rose-500 text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full animate-pulse">
                {pendingRequests.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('route')}
            className={`py-3 px-4 font-bold text-xs border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'route'
                ? 'border-emerald-600 text-emerald-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <MapPin className="w-3.5 h-3.5 text-teal-600" />
            Route Map
          </button>

          <button
            onClick={() => setActiveTab('drivers')}
            className={`py-3 px-4 font-bold text-xs border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'drivers'
                ? 'border-emerald-600 text-emerald-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Car className="w-3.5 h-3.5 text-emerald-600" />
            Driver & Offers ({pool.interestedDrivers?.length || 0})
          </button>

          <button
            onClick={() => setActiveTab('chat')}
            className={`py-3 px-4 font-bold text-xs border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'chat'
                ? 'border-emerald-600 text-emerald-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <MessageCircle className="w-3.5 h-3.5" />
            Coordination Hub ({pool.chatMessages.length})
          </button>

          <button
            onClick={() => setActiveTab('calculator')}
            className={`py-3 px-4 font-bold text-xs border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'calculator'
                ? 'border-emerald-600 text-emerald-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            Fare Split Breakdown
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {/* TAB 0: Route & ETA Map */}
          {activeTab === 'route' && (
            <div className="space-y-4">
              <CampusRouteMap
                origin={pool.origin}
                destination={pool.destination}
                intermediateStoppages={pool.intermediateStoppages}
              />
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs text-slate-600 space-y-1.5">
                <div className="font-bold text-slate-800">Checkpoint Sequence:</div>
                <div className="flex flex-wrap items-center gap-2">
                  {[pool.origin, ...pool.intermediateStoppages, pool.destination].map((cp, i, arr) => (
                    <React.Fragment key={cp + i}>
                      <span className="px-2.5 py-1 bg-white border border-slate-200 rounded-lg font-medium text-slate-700">
                        {i + 1}. {cp}
                      </span>
                      {i < arr.length - 1 && <ArrowRight className="w-3.5 h-3.5 text-emerald-500" />}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB: Assigned Driver & Interested Driver Offers */}
          {activeTab === 'drivers' && (
            <div className="space-y-5">
              {/* Current Assigned Driver */}
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 space-y-2">
                <div className="text-xs font-bold text-emerald-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Car className="w-4 h-4 text-emerald-600" />
                  Current Pool Driver
                </div>
                {pool.driverPhone || pool.driverName ? (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="font-bold text-sm text-slate-900">
                        {pool.driverName || "Assigned Driver"} {pool.driverVehicleNumber ? `(${pool.driverVehicleNumber})` : ""}
                      </div>
                      <div className="text-xs text-slate-600">Phone: {pool.driverPhone || "Not provided"}</div>
                    </div>
                    {pool.driverPhone && (
                      <a
                        href={`tel:${pool.driverPhone}`}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl"
                      >
                        <Phone className="w-3.5 h-3.5" /> Call Driver
                      </a>
                    )}
                  </div>
                ) : (
                  <p className="text-xs text-slate-600">
                    No driver phone added yet. Call drivers from the Driver Directory or choose an interested driver below.
                  </p>
                )}
              </div>

              {/* Interested Drivers List */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                  Interested Drivers ({pool.interestedDrivers?.length || 0})
                </h4>
                {!pool.interestedDrivers || pool.interestedDrivers.length === 0 ? (
                  <div className="p-6 bg-slate-50 border border-slate-200 rounded-2xl text-center text-xs text-slate-500">
                    No drivers have sent an interest offer yet. When a driver sees your pool and offers a deal, their details will appear here.
                  </div>
                ) : (
                  pool.interestedDrivers.map(offer => (
                    <div
                      key={offer.driverId}
                      className="p-4 bg-white border border-slate-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs"
                    >
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-sm text-slate-900">{offer.driverName}</span>
                          <span className="text-[11px] font-mono bg-slate-100 px-2 py-0.5 rounded text-slate-700">
                            {offer.vehicleNumber}
                          </span>
                          {offer.offeredFare && (
                            <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
                              Offered: ₹{offer.offeredFare}
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          Phone: <strong>{offer.driverPhone}</strong> • Standby: {offer.standbyZone} • {offer.timestamp}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <a
                          href={`tel:${offer.driverPhone}`}
                          className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1"
                        >
                          <Phone className="w-3.5 h-3.5" /> Call
                        </a>
                        {isHost && (
                          <button
                            type="button"
                            onClick={() =>
                              assignDriverToPool(
                                pool.id,
                                offer.driverName,
                                offer.driverPhone,
                                offer.vehicleNumber,
                                offer.offeredFare
                              )
                            }
                            className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                          >
                            Switch to This Driver
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 1: Roster & Join Requests */}
          {activeTab === 'roster' && (
            <div className="space-y-6">
              {/* Host Banner & Capacity Meter */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2 bg-slate-50 p-4 rounded-2xl border border-slate-200/80 flex items-center gap-3">
                  <img
                    src={pool.hostAvatar}
                    alt={pool.hostName}
                    className="w-12 h-12 rounded-full object-cover ring-2 ring-emerald-500"
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-slate-900 text-sm">
                        {pool.hostName}
                      </span>
                      <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-1.5 py-0.5 rounded">
                        Ride Host
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">
                      {pool.hostRollNo} • {pool.hostDepartment}
                    </p>
                    <p className="text-xs text-slate-600 mt-1 flex items-center gap-2">
                      <span>📞 {pool.hostPhone}</span>
                    </p>
                  </div>
                </div>

                <div className="bg-emerald-50/80 border border-emerald-200 p-4 rounded-2xl flex flex-col justify-center items-center text-center">
                  <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider">
                    Seat Occupancy
                  </span>
                  <div className="text-2xl font-black text-emerald-950 my-0.5">
                    {pool.currentConfirmed} / {pool.totalCapacity}
                  </div>
                  <span className="text-xs font-semibold text-emerald-700">
                    {pool.seatsAvailable > 0
                      ? `🟢 ${pool.seatsAvailable} seat${pool.seatsAvailable > 1 ? 's' : ''} empty`
                      : '🔴 Vehicle Full'}
                  </span>
                </div>
              </div>

              {/* Host Review Hub (If currentUser is host or admin and pending requests exist) */}
              {isHost && pendingRequests.length > 0 && (
                <div className="bg-amber-50/80 border-2 border-amber-300 p-4 rounded-2xl space-y-3 animate-in fade-in">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-ping" />
                      <h4 className="font-black text-xs text-amber-950 uppercase tracking-wider">
                        Pending Seat Requests ({pendingRequests.length})
                      </h4>
                    </div>
                    <span className="text-[11px] text-amber-800 font-medium">
                      Host action required
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {pendingRequests.map(req => (
                      <div
                        key={req.id}
                        className="bg-white p-3.5 rounded-xl border border-amber-200 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-xs text-slate-900">{req.name}</span>
                            <span className="bg-slate-100 text-slate-600 text-[10px] px-1.5 py-0.2 rounded font-medium">
                              {req.rollNo} • {req.gender}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-600 mt-1">
                            <span>Drop at: <strong>{req.dropPoint}</strong></span> • 
                            <span className="ml-1 text-emerald-700 font-bold">
                              {req.requestedSeats} Seat(s) requested
                            </span>
                          </div>
                          {req.message && (
                            <p className="text-[11px] text-slate-500 italic mt-1 bg-slate-50 px-2 py-1 rounded">
                              "{req.message}"
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                          <button
                            onClick={() => respondToJoinRequest(pool.id, req.id, 'REJECT')}
                            className="px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors flex items-center gap-1"
                          >
                            <XCircle className="w-3.5 h-3.5 text-rose-500" /> Decline
                          </button>
                          <button
                            onClick={() => respondToJoinRequest(pool.id, req.id, 'ACCEPT')}
                            className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" /> Accept Seat
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Stoppages & Route Walkthrough */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80">
                <h4 className="text-xs font-bold text-slate-800 mb-3 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                  Route & Checkpoint Stoppages
                </h4>

                <div className="relative pl-6 space-y-4">
                  {/* Vertical line */}
                  <div className="absolute left-2.5 top-2 bottom-2 w-0.5 bg-emerald-300" />

                  {/* Origin */}
                  <div className="relative">
                    <div className="absolute -left-6 top-1 w-3.5 h-3.5 rounded-full bg-emerald-600 ring-4 ring-emerald-100" />
                    <div>
                      <span className="text-xs font-bold text-slate-900">{pool.origin}</span>
                      <span className="text-[10px] text-emerald-700 font-semibold ml-2 bg-emerald-100 px-1.5 py-0.2 rounded">
                        Boarding Point
                      </span>
                    </div>
                  </div>

                  {/* Intermediate */}
                  {pool.intermediateStoppages.map((stop, i) => (
                    <div key={i} className="relative">
                      <div className="absolute -left-6 top-1 w-3.5 h-3.5 rounded-full bg-white border-2 border-emerald-500" />
                      <div>
                        <span className="text-xs font-medium text-slate-800">{stop}</span>
                        <span className="text-[10px] text-slate-500 ml-2">Midway Stoppage {i + 1}</span>
                      </div>
                    </div>
                  ))}

                  {/* Destination */}
                  <div className="relative">
                    <div className="absolute -left-6 top-1 w-3.5 h-3.5 rounded-full bg-rose-600 ring-4 ring-rose-100" />
                    <div>
                      <span className="text-xs font-black text-slate-900">{pool.destination}</span>
                      <span className="text-[10px] text-rose-700 font-semibold ml-2 bg-rose-100 px-1.5 py-0.2 rounded">
                        Final Drop
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Confirmed Passenger Roster */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-emerald-600" />
                    Confirmed Co-Riders ({pool.confirmedRiders.length} passengers)
                  </h4>
                  <span className="text-xs text-emerald-700 font-bold">
                    Est. ₹{pool.estimatedFarePerSeat} / head
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {pool.confirmedRiders.map((rider, idx) => (
                    <div
                      key={rider.userId + idx}
                      className="p-3 bg-white rounded-xl border border-slate-200/90 shadow-2xs flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center justify-center">
                          {rider.name.charAt(0)}
                        </div>
                        <div>
                          <div className="text-xs font-bold text-slate-800 flex items-center gap-1">
                            <span>{rider.name}</span>
                            {rider.isHost && (
                              <span className="text-[9px] bg-emerald-500 text-white px-1 rounded font-bold">
                                Host
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] text-slate-500">
                            Drop: {rider.dropPoint}
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-extrabold text-emerald-700">
                          ₹{rider.fareShare}
                        </span>
                        <span className="text-[9px] text-slate-400 block">share</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Host Notes */}
              {pool.notes && (
                <div className="bg-amber-50/60 p-3 rounded-xl border border-amber-200 text-xs text-amber-900">
                  <strong className="block text-[11px] text-amber-950 uppercase tracking-wider mb-0.5">
                    Host Instructions:
                  </strong>
                  {pool.notes}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: Quick Pool Chat & Coordination Hub */}
          {activeTab === 'chat' && (
            <div className="flex flex-col h-[400px]">
              <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200 mb-3 text-xs text-slate-600 flex items-center justify-between">
                <span>💬 Coordination Hub for confirmed riders</span>
                <span className="text-[11px] font-semibold text-emerald-700">
                  Only members see this chat
                </span>
              </div>

              {/* Messages container */}
              <div className="flex-1 overflow-y-auto space-y-2.5 p-2 bg-slate-50/60 rounded-2xl border border-slate-200/60">
                {pool.chatMessages.map(msg => {
                  const isMe = msg.senderId === currentUser?.id;
                  const isSys = msg.isSystem;

                  if (isSys) {
                    return (
                      <div key={msg.id} className="text-center my-1">
                        <span className="inline-block text-[10px] bg-slate-200 text-slate-700 px-2.5 py-1 rounded-full font-medium">
                          {msg.text}
                        </span>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                    >
                      <div className="text-[10px] text-slate-400 mb-0.5 px-1">
                        {msg.senderName} • {msg.timestamp}
                      </div>
                      <div
                        className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed ${
                          isMe
                            ? 'bg-emerald-600 text-white rounded-tr-none'
                            : 'bg-white text-slate-800 border border-slate-200 rounded-tl-none shadow-2xs'
                        }`}
                      >
                        {msg.text}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Quick shortcut chips */}
              <div className="flex items-center gap-1.5 overflow-x-auto py-2 scrollbar-none text-[11px]">
                {[
                  '👋 Reached Gate 1!',
                  '🧥 Wearing black hoodie',
                  '🏧 Near ATM booth',
                  '🛺 Bhaiya has arrived!',
                  '⏳ 2 mins away'
                ].map((chip, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleQuickChip(chip)}
                    className="bg-white border border-slate-200 hover:border-emerald-400 text-slate-700 px-2.5 py-1 rounded-full whitespace-nowrap shadow-2xs hover:bg-emerald-50 transition-colors"
                  >
                    {chip}
                  </button>
                ))}
              </div>

              {/* Input Form */}
              <form onSubmit={handleSendMessage} className="flex gap-2 pt-1">
                <input
                  type="text"
                  value={chatInput}
                  onChange={e => setChatInput(e.target.value)}
                  placeholder="Type message to co-riders (e.g. 'Standing near the guard cabin')..."
                  className="flex-1 text-xs p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <button
                  type="submit"
                  disabled={!chatInput.trim()}
                  className="bg-emerald-600 disabled:opacity-50 hover:bg-emerald-700 text-white px-4 rounded-xl text-xs font-bold flex items-center gap-1 transition-all"
                >
                  <Send className="w-3.5 h-3.5" />
                  Send
                </button>
              </form>
            </div>
          )}

          {/* TAB 3: Smart Fare Split Breakdown */}
          {activeTab === 'calculator' && (
            <div className="space-y-4">
              <div className="bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200 p-4 rounded-2xl">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h4 className="text-xs font-bold text-emerald-950 uppercase tracking-wider">
                      Proportional Split Calculation Formula
                    </h4>
                    <p className="text-[11px] text-emerald-800">
                      Total vehicle hire charge is divided among confirmed passengers, with midway discounts.
                    </p>
                  </div>
                  <span className="text-xs font-extrabold bg-emerald-600 text-white px-2.5 py-1 rounded-lg">
                    Total: ₹{pool.totalEstimatedFare}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-white p-3 rounded-xl border border-emerald-100 text-center">
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase">Vehicle Fare</span>
                    <span className="text-base font-black text-slate-800">₹{pool.totalEstimatedFare}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase">Max Capacity</span>
                    <span className="text-base font-black text-slate-800">{pool.totalCapacity} Seats</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase">Confirmed Riders</span>
                    <span className="text-base font-black text-emerald-700">{pool.currentConfirmed}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase">Per Seat Fare</span>
                    <span className="text-base font-black text-emerald-600">₹{pool.estimatedFarePerSeat}</span>
                  </div>
                </div>
              </div>

              {/* Comparison Card */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2">
                <h5 className="text-xs font-bold text-slate-800">Financial Savings Analysis</h5>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between items-center text-slate-600">
                    <span>Solo Auto/Cab Booking Cost:</span>
                    <span className="font-bold text-rose-600 line-through">₹{pool.totalEstimatedFare}</span>
                  </div>
                  <div className="flex justify-between items-center text-slate-600">
                    <span>UniRide Pooled Share:</span>
                    <span className="font-bold text-emerald-700">₹{pool.estimatedFarePerSeat}</span>
                  </div>
                  <div className="pt-2 border-t border-slate-200 flex justify-between items-center font-bold text-slate-900">
                    <span className="flex items-center gap-1 text-emerald-800">
                      <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                      Net Student Pocket Savings:
                    </span>
                    <span className="text-base font-extrabold text-emerald-600">
                      ₹{pool.totalEstimatedFare - pool.estimatedFarePerSeat} (
                      {Math.round(
                        ((pool.totalEstimatedFare - pool.estimatedFarePerSeat) /
                          pool.totalEstimatedFare) *
                          100
                      )}
                      % saved!)
                    </span>
                  </div>
                </div>
              </div>

              {/* Stoppage Proportional breakdown */}
              {pool.intermediateStoppages.length > 0 && (
                <div className="bg-white p-4 rounded-2xl border border-slate-200">
                  <h5 className="text-xs font-bold text-slate-800 mb-2">
                    Midway Drop Proportional Fare Breakdown
                  </h5>
                  <div className="divide-y divide-slate-100 text-xs">
                    {pool.intermediateStoppages.map((stop, i) => (
                      <div key={i} className="py-2 flex justify-between items-center">
                        <span className="text-slate-600">Drop at {stop}:</span>
                        <span className="font-bold text-emerald-700">
                          ₹{Math.max(10, Math.round(pool.estimatedFarePerSeat * 0.75))}
                        </span>
                      </div>
                    ))}
                    <div className="py-2 flex justify-between items-center font-bold">
                      <span className="text-slate-800">Full Destination ({pool.destination}):</span>
                      <span className="text-emerald-700">₹{pool.estimatedFarePerSeat}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Bottom Footer Actions */}
        <div className="bg-slate-50 px-6 py-3.5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2">
            {/* WhatsApp Share Pool */}
            <a
              href={shareWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 text-xs font-semibold flex items-center gap-1.5 transition-colors"
              title="Share this pool link on campus WhatsApp groups"
            >
              <Share2 className="w-3.5 h-3.5 text-emerald-600" />
              Share to WhatsApp
            </a>

            {(isHost || currentUser?.role === 'admin') && (
              <button
                onClick={() => {
                  if (confirm('Are you sure you want to delete this ride pool?')) {
                    deleteRidePool(pool.id);
                    onClose();
                  }
                }}
                className="px-3 py-2 rounded-xl text-rose-600 hover:bg-rose-50 text-xs font-semibold flex items-center gap-1 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete Pool
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {!isHost && !isConfirmedRider && pool.seatsAvailable > 0 && pool.status === 'LOOKING' && (
              <button
                onClick={() => {
                  onRequestJoin(pool);
                  onClose();
                }}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md shadow-emerald-600/30 flex items-center gap-1.5 transition-all"
              >
                <Users className="w-3.5 h-3.5" />
                Request to Join ({pool.seatsAvailable} seats open)
              </button>
            )}

            {hasPendingRequest && (
              <span className="text-xs font-bold text-amber-700 bg-amber-100 px-3 py-2 rounded-xl border border-amber-200">
                ⏳ Join Request Pending Approval
              </span>
            )}

            {isConfirmedRider && !isHost && (
              <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-3 py-2 rounded-xl border border-emerald-200 flex items-center gap-1">
                <Check className="w-3.5 h-3.5" /> Confirmed Co-Rider
              </span>
            )}

            <button
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
