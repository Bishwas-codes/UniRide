import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { RidePool } from '../types';
import {
  Search,
  Filter,
  Users,
  Shield,
  Clock,
  Calendar,
  MapPin,
  Car,
  Sparkles,
  ArrowRight,
  PlusCircle,
  CheckCircle2,
  AlertTriangle,
  ChevronRight,
  TrendingUp,
  Tag
} from 'lucide-react';
import { formatTimeAmPm, formatDatePretty } from '../utils/fareCalculator';

interface BrowsePoolsViewProps {
  onOpenCreate: () => void;
  onOpenDetails: (pool: RidePool) => void;
  onOpenJoin: (pool: RidePool) => void;
}

export const BrowsePoolsView: React.FC<BrowsePoolsViewProps> = ({
  onOpenCreate,
  onOpenDetails,
  onOpenJoin
}) => {
  const { ridePools, currentUser, drivers } = useApp();

  // Filters state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [womenOnlyFilter, setWomenOnlyFilter] = useState<boolean>(false);
  const [selectedVehicle, setSelectedVehicle] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');

  // Stats
  const activePoolsCount = ridePools.filter(p => p.status === 'LOOKING').length;
  const totalOpenSeats = ridePools
    .filter(p => p.status === 'LOOKING')
    .reduce((sum, p) => sum + p.seatsAvailable, 0);
  const availableDriversCount = drivers.filter(d => d.currentStatus === 'AVAILABLE').length;

  // Filtered ride pools
  const filteredPools = useMemo(() => {
    return ridePools.filter(pool => {
      // Search
      const searchTarget = `${pool.destination} ${pool.origin} ${pool.intermediateStoppages.join(' ')} ${pool.hostName}`.toLowerCase();
      if (searchQuery && !searchTarget.includes(searchQuery.toLowerCase())) {
        return false;
      }

      // Category
      if (selectedCategory !== 'ALL' && pool.poolCategory !== selectedCategory) {
        return false;
      }

      // Women only
      if (womenOnlyFilter && !pool.isWomenOnly) {
        return false;
      }

      // Vehicle
      if (selectedVehicle !== 'ALL' && pool.vehicleType !== selectedVehicle) {
        return false;
      }

      // Status
      if (selectedStatus !== 'ALL') {
        if (selectedStatus === 'OPEN' && pool.status !== 'LOOKING') return false;
        if (selectedStatus === 'FULL' && pool.status !== 'FULL') return false;
        if (selectedStatus === 'COMPLETED' && pool.status !== 'COMPLETED') return false;
      }

      return true;
    });
  }, [ridePools, searchQuery, selectedCategory, womenOnlyFilter, selectedVehicle, selectedStatus]);

  const categories = [
    { id: 'ALL', label: 'All Pools' },
    { id: 'Station Pool', label: '🚉 Station Pools' },
    { id: 'Airport Pool', label: '✈️ Airport Pools' },
    { id: 'Exam Pool', label: '📝 Exam Specials' },
    { id: 'Late Night Transit', label: '🌙 Late Night' },
    { id: 'Market Run', label: '🛍️ Market / Mall' }
  ];

  return (
    <div className="space-y-6">
      {/* Hero Banner with Live Campus Stats */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-700 via-teal-800 to-slate-900 text-white p-6 sm:p-8 shadow-xl">
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute right-12 top-6 hidden lg:block opacity-20">
          <svg className="w-44 h-44 fill-current text-emerald-300" viewBox="0 0 24 24">
            <path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.85 7h10.29l1.04 3H5.81l1.04-3zM19 17H5v-4.66l.12-.34h13.77l.11.34V17z" />
            <circle cx="7.5" cy="14.5" r="1.5" />
            <circle cx="16.5" cy="14.5" r="1.5" />
          </svg>
        </div>

        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 bg-emerald-500/20 backdrop-blur-md border border-emerald-400/30 text-emerald-200 text-xs font-bold px-3 py-1 rounded-full mb-3">
            <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
            <span>Campus Rickshaw Pooling & Fare Split</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight">
            Share TomToms, Split Fares, Ride Safe Together.
          </h1>
          <p className="text-xs sm:text-sm text-emerald-100/90 mt-2 leading-relaxed">
            Never travel alone or overpay for auto-rickshaws. Find student co-riders heading to the railway station, airport, exam halls, and city checkpoints.
          </p>

          {/* Quick Metrics Strip */}
          <div className="grid grid-cols-3 gap-3 sm:gap-4 mt-6 pt-6 border-t border-white/10">
            <div>
              <span className="text-[10px] text-emerald-200 uppercase font-bold tracking-wider block">
                Open Pools
              </span>
              <span className="text-xl sm:text-2xl font-black text-white">
                {activePoolsCount}
              </span>
            </div>

            <div>
              <span className="text-[10px] text-emerald-200 uppercase font-bold tracking-wider block">
                Empty Seats
              </span>
              <span className="text-xl sm:text-2xl font-black text-emerald-300">
                {totalOpenSeats} seats
              </span>
            </div>

            <div>
              <span className="text-[10px] text-emerald-200 uppercase font-bold tracking-wider block">
                Verified Drivers
              </span>
              <span className="text-xl sm:text-2xl font-black text-teal-200">
                {availableDriversCount} on stand
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        {/* Search Input & Action */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search destination, checkpoint (e.g. Railway Station, Library, Gate 1)..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-3 text-xs text-slate-400 hover:text-slate-600"
              >
                Clear
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {/* Women-Only Filter Switch */}
            <button
              onClick={() => setWomenOnlyFilter(!womenOnlyFilter)}
              className={`px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 ${
                womenOnlyFilter
                  ? 'bg-pink-600 text-white shadow-sm ring-2 ring-pink-500/30'
                  : 'bg-pink-50 text-pink-700 border border-pink-200 hover:bg-pink-100'
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Women-Only Pools</span>
              {womenOnlyFilter && <span className="text-[10px] bg-white/20 px-1 rounded">ON</span>}
            </button>

            {/* Host Button */}
            <button
              onClick={onOpenCreate}
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md shadow-emerald-600/30 flex items-center gap-1.5 shrink-0 transition-all"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Host Pool</span>
            </button>
          </div>
        </div>

        {/* Category Pills & Subfilters */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none py-1">
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                  selectedCategory === cat.id
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Vehicle & Status dropdowns */}
          <div className="flex items-center gap-2 text-xs">
            <select
              value={selectedVehicle}
              onChange={e => setSelectedVehicle(e.target.value)}
              className="p-1.5 rounded-lg border border-slate-200 bg-slate-50 text-slate-700 text-xs font-medium"
            >
              <option value="ALL">All Vehicles</option>
              <option value="tomtom">TomTom (7-Seater)</option>
              <option value="auto">Auto (4-Seater)</option>
              <option value="cab">Shared Taxi</option>
            </select>

            <select
              value={selectedStatus}
              onChange={e => setSelectedStatus(e.target.value)}
              className="p-1.5 rounded-lg border border-slate-200 bg-slate-50 text-slate-700 text-xs font-medium"
            >
              <option value="ALL">All Statuses</option>
              <option value="OPEN">Open (Seats Available)</option>
              <option value="FULL">Full</option>
              <option value="COMPLETED">Completed</option>
            </select>
          </div>
        </div>
      </div>

      {/* Pools Feed Card Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-extrabold text-slate-900">
              Campus Ride Pools Board
            </h2>
            <span className="bg-slate-200 text-slate-700 text-xs font-bold px-2 py-0.5 rounded-full">
              {filteredPools.length} pools
            </span>
          </div>

          {womenOnlyFilter && (
            <span className="text-xs text-pink-700 font-semibold bg-pink-50 px-2.5 py-1 rounded-lg border border-pink-200">
              Filtered for female-exclusive pools
            </span>
          )}
        </div>

        {filteredPools.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 space-y-3">
            <div className="w-16 h-16 rounded-full bg-slate-100 text-slate-400 mx-auto flex items-center justify-center text-2xl">
              🛺
            </div>
            <h3 className="text-base font-bold text-slate-800">No matching ride pools found</h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              There are no pools matching your current filters. Be the first to host a ride pool to this destination!
            </p>
            <button
              onClick={onOpenCreate}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-md shadow-emerald-600/30"
            >
              <PlusCircle className="w-4 h-4" />
              Create Ride Pool
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredPools.map(pool => {
              const isHost = pool.hostId === currentUser?.id;
              const isConfirmed = pool.confirmedRiders.some(r => r.userId === currentUser?.id);
              const isPending = pool.joinRequests.some(
                r => r.userId === currentUser?.id && r.status === 'PENDING'
              );

              // Solo vs pool savings
              const soloSavings = Math.max(0, pool.totalEstimatedFare - pool.estimatedFarePerSeat);

              return (
                <div
                  key={pool.id}
                  className={`bg-white rounded-3xl border transition-all duration-200 hover:shadow-lg flex flex-col justify-between overflow-hidden ${
                    pool.isWomenOnly
                      ? 'border-pink-200 hover:border-pink-400'
                      : 'border-slate-200/90 hover:border-emerald-300'
                  }`}
                >
                  {/* Top Bar */}
                  <div className="p-5 pb-3">
                    <div className="flex items-start justify-between gap-3 mb-3">
                      {/* Host Profile */}
                      <div className="flex items-center gap-2.5">
                        <img
                          src={pool.hostAvatar}
                          alt={pool.hostName}
                          className="w-10 h-10 rounded-full object-cover ring-2 ring-emerald-500"
                        />
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-xs text-slate-900">{pool.hostName}</span>
                            {isHost && (
                              <span className="bg-emerald-600 text-white text-[9px] font-bold px-1.5 py-0.2 rounded">
                                You (Host)
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] text-slate-400 block font-medium">
                            {pool.hostRollNo} • {pool.hostDepartment}
                          </span>
                        </div>
                      </div>

                      {/* Status & Badges */}
                      <div className="flex flex-col items-end gap-1">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            pool.status === 'LOOKING'
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                              : pool.status === 'FULL'
                              ? 'bg-rose-100 text-rose-800 border border-rose-300'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {pool.status === 'LOOKING'
                            ? `● ${pool.seatsAvailable} seat${pool.seatsAvailable > 1 ? 's' : ''} empty`
                            : `● ${pool.status}`}
                        </span>

                        {pool.isWomenOnly && (
                          <span className="bg-pink-100 text-pink-700 text-[9px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 border border-pink-200">
                            <Shield className="w-2.5 h-2.5 text-pink-600" /> Women Only
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Route Details */}
                    <div className="space-y-1.5 my-3">
                      <div className="flex items-start gap-2">
                        <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span className="text-xs text-slate-600">
                          <strong className="text-slate-800">From:</strong> {pool.origin}
                        </span>
                      </div>

                      {pool.intermediateStoppages.length > 0 && (
                        <div className="flex items-start gap-2 pl-4 text-[11px] text-slate-500">
                          <div className="w-1.5 h-1.5 rounded-full bg-slate-300 mt-1 shrink-0" />
                          <span>
                            Via: {pool.intermediateStoppages.join(' → ')}
                          </span>
                        </div>
                      )}

                      <div className="flex items-start gap-2">
                        <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" />
                        <span className="text-xs font-bold text-slate-900">
                          <strong>To:</strong> {pool.destination}
                        </span>
                      </div>
                    </div>

                    {/* Date, Time & Vehicle specs */}
                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 text-[11px] text-slate-600">
                      <span className="bg-slate-100 text-slate-700 font-semibold px-2 py-0.5 rounded-md flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-slate-400" />
                        {formatDatePretty(pool.departureDate)}
                      </span>
                      <span className="bg-emerald-50 text-emerald-800 font-bold px-2 py-0.5 rounded-md flex items-center gap-1">
                        <Clock className="w-3 h-3 text-emerald-600" />
                        {formatTimeAmPm(pool.departureTime)}
                      </span>
                      <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md font-medium">
                        🛺 {pool.vehicleTypeName}
                      </span>
                    </div>

                    {/* Seat Capacity Visualizer */}
                    <div className="mt-3 bg-slate-50 p-2.5 rounded-xl border border-slate-200/60">
                      <div className="flex items-center justify-between text-[11px] mb-1.5">
                        <span className="font-semibold text-slate-700">Capacity Breakdown</span>
                        <span className="font-bold text-emerald-800">
                          {pool.currentConfirmed}/{pool.totalCapacity} confirmed
                        </span>
                      </div>

                      <div className="flex items-center gap-1">
                        {Array.from({ length: pool.totalCapacity }).map((_, i) => {
                          const isOccupied = i < pool.currentConfirmed;
                          return (
                            <div
                              key={i}
                              className={`flex-1 h-2 rounded-full transition-colors ${
                                isOccupied ? 'bg-emerald-500' : 'bg-slate-200'
                              }`}
                              title={isOccupied ? 'Occupied seat' : 'Available seat'}
                            />
                          );
                        })}
                      </div>
                    </div>

                    {/* Notes preview if any */}
                    {pool.notes && (
                      <p className="text-[11px] text-slate-500 italic mt-2 line-clamp-1">
                        "{pool.notes}"
                      </p>
                    )}
                  </div>

                  {/* Card Bottom: Fare & Action Trigger */}
                  <div className="bg-slate-50 p-4 border-t border-slate-200/70 flex items-center justify-between gap-3">
                    <div>
                      <div className="flex items-baseline gap-1">
                        <span className="text-xl font-black text-emerald-700">
                          ₹{pool.estimatedFarePerSeat}
                        </span>
                        <span className="text-[10px] text-slate-500 font-medium">/ seat</span>
                      </div>
                      <span className="text-[10px] text-emerald-800 font-semibold bg-emerald-100/70 px-1.5 py-0.2 rounded">
                        Saves ₹{soloSavings} vs solo!
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => onOpenDetails(pool)}
                        className="px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-xs font-bold text-slate-700 transition-colors"
                      >
                        Details & Chat
                      </button>

                      {/* Request to Join / Status button */}
                      {isHost ? (
                        <button
                          onClick={() => onOpenDetails(pool)}
                          className="px-3.5 py-2 rounded-xl bg-slate-800 text-white text-xs font-bold hover:bg-slate-900 transition-colors"
                        >
                          Host Hub {pool.joinRequests.filter(r => r.status === 'PENDING').length > 0 && `(${pool.joinRequests.filter(r => r.status === 'PENDING').length})`}
                        </button>
                      ) : isConfirmed ? (
                        <span className="px-3 py-2 rounded-xl bg-emerald-100 text-emerald-800 text-xs font-bold border border-emerald-300 flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Joined
                        </span>
                      ) : isPending ? (
                        <span className="px-3 py-2 rounded-xl bg-amber-100 text-amber-800 text-xs font-bold border border-amber-300">
                          ⏳ Requested
                        </span>
                      ) : pool.seatsAvailable > 0 && pool.status === 'LOOKING' ? (
                        <button
                          onClick={() => onOpenJoin(pool)}
                          className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-all flex items-center gap-1"
                        >
                          <span>Join Pool</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      ) : (
                        <span className="px-3 py-2 rounded-xl bg-slate-200 text-slate-500 text-xs font-bold">
                          Full
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
