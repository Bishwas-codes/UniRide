import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Driver } from '../types';
import {
  Car,
  Phone,
  MessageCircle,
  Shield,
  Star,
  MapPin,
  Search,
  Filter,
  PlusCircle,
  CheckCircle2,
  AlertCircle,
  Clock,
  Sparkles,
  ChevronDown
} from 'lucide-react';
import { generateWhatsAppLink } from '../utils/fareCalculator';

interface DriverDirectoryViewProps {
  onRateDriver: (driver: Driver) => void;
  onRegisterDriver: () => void;
}

export const DriverDirectoryView: React.FC<DriverDirectoryViewProps> = ({
  onRateDriver,
  onRegisterDriver
}) => {
  const { drivers, checkpoints, updateDriverStatus, currentUser } = useApp();
  const [enlargedPhoto, setEnlargedPhoto] = useState<{ src: string; name: string } | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStandby, setSelectedStandby] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [selectedVehicleType, setSelectedVehicleType] = useState('ALL');

  // Filtered drivers
  const filteredDrivers = drivers.filter(driver => {
    // Search
    const searchString = `${driver.name} ${driver.vehicleNumber} ${driver.standbyZone}`.toLowerCase();
    if (searchQuery && !searchString.includes(searchQuery.toLowerCase())) {
      return false;
    }

    // Standby location
    if (selectedStandby !== 'ALL' && !driver.standbyZone.toLowerCase().includes(selectedStandby.toLowerCase())) {
      return false;
    }

    // Status
    if (selectedStatus !== 'ALL' && driver.currentStatus !== selectedStatus) {
      return false;
    }

    // Vehicle
    if (selectedVehicleType !== 'ALL' && driver.vehicleType !== selectedVehicleType) {
      return false;
    }

    return true;
  });

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="bg-emerald-900 rounded-xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1>Campus drivers</h1>
          <p className="text-sm mt-2">Check who’s at the stand, then call or message a driver.</p>
        </div>

        <button
          onClick={onRegisterDriver}
          className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-900 text-xs font-extrabold shadow-md transition-all flex items-center gap-2 shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          Register New Driver
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search driver name, vehicle number (e.g. UP-65-TT-1042), or stand..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="flex items-center gap-2 text-xs">
            <select
              value={selectedStatus}
              onChange={e => setSelectedStatus(e.target.value)}
              className="p-2.5 rounded-xl border border-slate-200 bg-slate-50 font-medium text-slate-700"
            >
              <option value="ALL">All Statuses</option>
              <option value="AVAILABLE">🟢 Available Now</option>
              <option value="BUSY">🟡 Busy on Trip</option>
              <option value="OFFLINE">⚪ Offline</option>
            </select>

            <select
              value={selectedVehicleType}
              onChange={e => setSelectedVehicleType(e.target.value)}
              className="p-2.5 rounded-xl border border-slate-200 bg-slate-50 font-medium text-slate-700"
            >
              <option value="ALL">All Rickshaws</option>
              <option value="tomtom">TomTom E-Rickshaws (7-Seater)</option>
              <option value="auto">Bajaj Auto (4-Seater)</option>
            </select>
          </div>
        </div>

        {/* Quick Standby Location Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pt-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider shrink-0 mr-1">
            Standby Stands:
          </span>
          {[
            { id: 'ALL', label: 'All Stands' },
            ...checkpoints.map(cp => ({ id: cp.name, label: `📍 ${cp.name}` }))
          ].map(stand => (
            <button
              key={stand.id}
              onClick={() => setSelectedStandby(stand.id)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                selectedStandby === stand.id
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {stand.label}
            </button>
          ))}
        </div>
      </div>

      {/* Driver Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredDrivers.map(driver => {
          // Status color
          const statusStyles = {
            AVAILABLE: {
              badge: 'bg-emerald-100 text-emerald-800 border-emerald-300',
              dot: 'bg-emerald-500 animate-pulse',
              label: 'Available on Stand'
            },
            BUSY: {
              badge: 'bg-amber-100 text-amber-800 border-amber-300',
              dot: 'bg-amber-500',
              label: 'Busy / On Trip'
            },
            OFFLINE: {
              badge: 'bg-slate-100 text-slate-600 border-slate-300',
              dot: 'bg-slate-400',
              label: 'Offline'
            }
          }[driver.currentStatus];

          // Direct WhatsApp link
          const waUrl = generateWhatsAppLink(
            driver.phone,
            driver.name.split(' ')[0],
            4,
            driver.standbyZone.split('&')[0].trim(),
            'City Station / Destination'
          );

          return (
            <div
              key={driver.id}
              className="bg-white rounded-xl border border-slate-200/90 shadow-xs hover:shadow-md transition-all p-5 flex flex-col justify-between"
            >
              <div>
                {/* Driver Top Row */}
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={driver.photo}
                      alt={driver.name}
                      onClick={() => setEnlargedPhoto({ src: driver.photo, name: driver.name })}
                      title="Click to enlarge photo"
                      className="w-12 h-12 rounded-xl object-cover ring-2 ring-emerald-500/80 shadow-xs cursor-pointer hover:scale-105 transition-transform"
                    />
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h3 className="font-extrabold text-sm text-slate-900">{driver.name}</h3>
                        {driver.verifiedByProctor && (
                          <span
                            title="Verified by Campus Security & Proctor Office"
                            className="text-emerald-600"
                          >
                            <Shield className="w-4 h-4 fill-emerald-100" />
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                        <span className="font-mono font-bold text-slate-800 bg-slate-100 px-1.5 py-0.2 rounded border border-slate-200">
                          {driver.vehicleNumber}
                        </span>
                        <span>•</span>
                        <span>{driver.maxCapacity ? `${driver.maxCapacity}-Seater ` : ''}{driver.vehicleType.toUpperCase()}</span>
                      </div>
                    </div>
                  </div>

                  {/* Status Indicator */}
                  <span
                    className={`text-[10px] font-bold px-2.5 py-1 rounded-full border flex items-center gap-1.5 ${statusStyles.badge}`}
                  >
                    <span className={`w-2 h-2 rounded-full ${statusStyles.dot}`} />
                    {statusStyles.label}
                  </span>
                </div>

                {/* Details */}
                <div className="space-y-1.5 text-xs text-slate-600 my-3 bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>
                      <strong className="text-slate-800">Standby:</strong> {driver.standbyZone}
                    </span>
                  </div>
                  {driver.currentStatus === "AVAILABLE" && driver.liveLocation && (
                    <div className="flex items-center justify-between gap-2 bg-emerald-50 border border-emerald-200 rounded-xl px-2.5 py-1.5 text-[11px]">
                      <span className="text-emerald-800 font-bold flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                        Live GPS ({driver.liveLocation.updatedAt})
                      </span>
                      <a
                        href={`https://www.google.com/maps?q=${driver.liveLocation.lat},${driver.liveLocation.lng}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-emerald-700 font-extrabold underline"
                      >
                        View Map
                      </a>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <Car className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>
                      <strong>Motif/Color:</strong> {driver.vehicleColor}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-1 border-t border-slate-200/60 text-[11px] text-slate-500">
                    <span>Experience: {driver.reportedExperienceYears == null ? 'Not provided' : driver.reportedExperienceYears + (driver.reportedExperienceYears === 1 ? ' year' : ' years')}</span>
                    <span>Total Campus Trips: {driver.totalTrips}</span>
                  </div>
                </div>

                {/* Ratings & Recent Review */}
                <div className="flex flex-wrap gap-2 items-center justify-between text-xs mb-3">
                  <div className="flex items-center gap-1.5">
                    <div className="flex items-center gap-1 bg-amber-50 text-amber-900 border border-amber-200 px-2 py-0.5 rounded-lg font-bold">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                      <span>{driver.reviews.length ? driver.rating + ' / 5' : 'Not rated yet'}</span>
                    </div>
                    <span className="text-[11px] text-slate-500">
                      {driver.reviews.length > 0 && driver.reviews.length + (driver.reviews.length === 1 ? ' rating' : ' ratings')}
                    </span>
                  </div>

                  <button
                    onClick={() => {
                      if (driver.reviews.some(r => r.studentId === currentUser?.id || (r.studentRollNo && r.studentRollNo === currentUser?.rollNo))) return;
                      onRateDriver(driver);
                    }}
                    disabled={driver.reviews.some(r => r.studentId === currentUser?.id || (r.studentRollNo && r.studentRollNo === currentUser?.rollNo))}
                    className="text-sm font-bold text-white bg-emerald-700 hover:bg-emerald-800 px-3 py-2 rounded-lg"
                  >
                    {driver.reviews.some(r=>r.studentId===currentUser?.id) ? 'Edit rating' : ''}
                  </button>
                </div>

                {/* Sample latest review */}
                {driver.reviews[0]?.comment && (
                  <p className="text-[11px] text-slate-500 italic bg-white p-2 rounded-xl border border-slate-100 line-clamp-1">
                    "{driver.reviews[0].comment}" — {driver.reviews[0].studentName}
                  </p>
                )}
              </div>

              {/* Bottom Direct Triggers */}
              <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                {/* Proctor/Admin status changer */}
                {(currentUser?.role === 'admin' || driver.name.includes(currentUser?.name || "")) ? (
                  <select
                    value={driver.currentStatus}
                    onChange={e => updateDriverStatus(driver.id, e.target.value as any)}
                    className="text-[10px] font-bold p-1.5 rounded-lg border border-slate-300 bg-slate-50"
                  >
                    <option value="AVAILABLE">Set: Available</option>
                    <option value="BUSY">Set: Busy</option>
                    <option value="OFFLINE">Set: Offline</option>
                  </select>
                ) : (
                  <div className="text-[10px] text-slate-400 font-medium">
                    Verified Campus Partner
                  </div>
                )}

                <div className="flex items-center gap-2">
                  {/* Direct Call Button */}
                  <a
                    href={`tel:${driver.phone}`}
                    className="px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs font-bold flex items-center gap-1.5 transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5 text-slate-600" />
                    <span>Call</span>
                  </a>

                  {/* 1-Click WhatsApp Button */}
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs flex items-center gap-1.5 transition-all"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp Bhaiya</span>
                  </a>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {enlargedPhoto && (
        <div
          onClick={() => setEnlargedPhoto(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4"
        >
          <div
            onClick={e => e.stopPropagation()}
            className="bg-white rounded-3xl p-4 max-w-sm w-full shadow-2xl space-y-3 text-center"
          >
            <img
              src={enlargedPhoto.src}
              alt={enlargedPhoto.name}
              className="w-full max-h-80 object-contain rounded-2xl bg-slate-100"
            />
            <div className="flex items-center justify-between px-1">
              <span className="font-bold text-sm text-slate-900">{enlargedPhoto.name}</span>
              <button
                type="button"
                onClick={() => setEnlargedPhoto(null)}
                className="px-3 py-1 bg-slate-900 text-white text-xs font-bold rounded-xl"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};