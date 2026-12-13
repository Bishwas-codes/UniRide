import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Checkpoint, Driver } from '../types';
import {
  Shield,
  Users,
  Car,
  Trash2,
  CheckCircle2,
  BarChart3,
  MapPin,
  GraduationCap,
  FileText,
  X,
  Plus,
  Leaf,
  Clock
} from 'lucide-react';
import { formatDatePretty, formatTimeAmPm } from '../utils/fareCalculator';

export const AdminDashboardView: React.FC = () => {
  const {
    currentUser,
    universities,
    checkpoints,
    ridePools,
    drivers,
    allUsers,
    deleteRidePool,
    toggleDriverProctorVerification,
    toggleStudentVerification,
    deleteUser,
    deleteDriver,
    claimUniversity,
    addCheckpoint,
    deleteCheckpoint,
    addAdmin,
    allowedDomains,
    addAllowedDomain,
    removeAllowedDomain
  } = useApp();

  const [activeAdminTab, setActiveAdminTab] = useState<
    'analytics' | 'drivers' | 'students' | 'stoppoints' | 'moderation' | 'admins'
  >('drivers');

  // University claim state
  const myUniversity = universities.find(u => u.adminId === currentUser?.id) || null;
  const [univName, setUnivName] = useState('');
  const [univMsg, setUnivMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Stop point state
  const [cpName, setCpName] = useState('');
  const [cpCategory, setCpCategory] = useState<Checkpoint['category']>('Campus Gate');
  const [cpDesc, setCpDesc] = useState('');
  const [cpMsg, setCpMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // License preview modal
  const [previewDriver, setPreviewDriver] = useState<Driver | null>(null);

  // Add Admin state
  const [adminName, setAdminName] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPhone, setAdminPhone] = useState('');
  const [adminPass, setAdminPass] = useState('');
  const [adminMsg, setAdminMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Domain state
  const [newDomain, setNewDomain] = useState('');
  const [domainMsg, setDomainMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const adminUsers = allUsers.filter(u => u.role === 'admin');
  const hostUsers = allUsers.filter(u => u.role === 'student');

  const totalRidesHosted = ridePools.length;
  const activePools = ridePools.filter(p => p.status === 'LOOKING').length;
  const totalConfirmedSeats = ridePools.reduce((sum, p) => sum + p.currentConfirmed, 0);
  const estimatedCarbonSavedKg = Math.round(totalConfirmedSeats * 1.8);
  const pendingDriversCount = drivers.filter(d => !d.verifiedByProctor).length;

  const destinationCounts: Record<string, number> = {};
  ridePools.forEach(p => {
    destinationCounts[p.destination] = (destinationCounts[p.destination] || 0) + 1;
  });

  const handleClaimUniversity = async (e: React.FormEvent) => {
    e.preventDefault();
    setUnivMsg(null);
    const res = await claimUniversity(univName);
    if (res.success) {
      setUnivMsg({ type: 'ok', text: 'University registered! You are now the sole admin for this campus.' });
      setUnivName('');
    } else {
      setUnivMsg({ type: 'err', text: res.error || 'Failed to register university.' });
    }
  };

  const handleAddCheckpoint = async (e: React.FormEvent) => {
    e.preventDefault();
    setCpMsg(null);
    const res = await addCheckpoint(cpName, cpCategory, cpDesc);
    if (res.success) {
      setCpMsg({ type: 'ok', text: `Stop point "${cpName}" added!` });
      setCpName('');
      setCpDesc('');
    } else {
      setCpMsg({ type: 'err', text: res.error || 'Failed to add stop point.' });
    }
  };

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminMsg(null);
    const res = await addAdmin({ name: adminName, email: adminEmail, password: adminPass, phone: adminPhone });
    if (res.success) {
      setAdminMsg({ type: 'ok', text: `Admin ${adminEmail} added successfully!` });
      setAdminName('');
      setAdminEmail('');
      setAdminPhone('');
      setAdminPass('');
    } else {
      setAdminMsg({ type: 'err', text: res.error || 'Failed to add admin.' });
    }
  };

  const handleAddDomain = async (e: React.FormEvent) => {
    e.preventDefault();
    setDomainMsg(null);
    const res = await addAllowedDomain(newDomain);
    if (res.success) {
      setDomainMsg({ type: 'ok', text: 'Allowed college domain added!' });
      setNewDomain('');
    } else {
      setDomainMsg({ type: 'err', text: res.error || 'Failed to add domain.' });
    }
  };

  const handleRemoveDomain = async (domain: string) => {
    setDomainMsg(null);
    const res = await removeAllowedDomain(domain);
    if (!res.success) {
      setDomainMsg({ type: 'err', text: res.error || 'Cannot remove domain.' });
    }
  };

  return (
    <div className="space-y-6">
      {/* Admin Header Banner */}
      <div className="bg-emerald-900 rounded-xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 bg-purple-400/20 text-purple-200 border border-purple-400/30 px-3 py-1 rounded-full text-xs font-bold mb-2">
            <Shield className="w-3.5 h-3.5 text-purple-300" />
            UniRide Admin Website
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold">
            {myUniversity ? myUniversity.name : 'University Admin Control Center'}
          </h1>
          <p className="text-xs sm:text-sm text-purple-100/90 mt-1 max-w-xl">
            Signed in as <strong>{currentUser?.name}</strong> ({currentUser?.email}). Manage your university&apos;s stop points, verify Driving Licenses, and moderate hosts &amp; drivers.
          </p>
        </div>

        {myUniversity && (
          <div className="bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2">
            <GraduationCap className="w-4 h-4 text-emerald-300" />
            <span>Sole Admin: {myUniversity.name}</span>
          </div>
        )}
      </div>

      {/* University Setup Card (if Admin has not claimed a university yet) */}
      {!myUniversity && (
        <div className="bg-amber-50 border-2 border-amber-300 rounded-xl p-6 space-y-4">
          <div className="flex items-start gap-3">
            <GraduationCap className="w-7 h-7 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-lg font-extrabold text-amber-950">
                Set Your University / College Name (Required)
              </h2>
              <p className="text-xs text-amber-800 mt-0.5">
                Each Admin manages <strong>one</strong> unique university/college. Once registered, no other admin can claim the same university name, and only you can verify or remove hosts and drivers of your university.
              </p>
            </div>
          </div>

          {univMsg && (
            <div
              className={`p-3 rounded-xl text-xs font-semibold ${
                univMsg.type === 'ok'
                  ? 'bg-emerald-100 text-emerald-900'
                  : 'bg-red-100 text-red-800'
              }`}
            >
              {univMsg.text}
            </div>
          )}

          <form onSubmit={handleClaimUniversity} className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              required
              value={univName}
              onChange={e => setUnivName(e.target.value)}
              placeholder="e.g., Tezpur University"
              className="flex-1 px-4 py-2.5 text-sm border border-amber-300 rounded-xl bg-white focus:ring-2 focus:ring-purple-600 outline-none"
            />
            <button
              type="submit"
              className="px-6 py-2.5 bg-purple-700 hover:bg-purple-800 text-white font-bold text-xs rounded-xl transition-colors"
            >
              Register University
            </button>
          </form>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">
            Pending Driver Licenses
          </span>
          <div className="text-2xl font-bold text-amber-600 mt-1">{pendingDriversCount}</div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">
            University Drivers
          </span>
          <div className="text-2xl font-bold text-slate-900 mt-1">{drivers.length}</div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">
            Hosts / Pillions
          </span>
          <div className="text-2xl font-bold text-slate-900 mt-1">{hostUsers.length}</div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">
            Stop Points
          </span>
          <div className="text-2xl font-bold text-slate-900 mt-1">{checkpoints.length}</div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 col-span-2 lg:col-span-1">
          <span className="text-[10px] text-emerald-700 uppercase font-bold tracking-wider flex items-center gap-1">
            <Leaf className="w-3 h-3 text-emerald-600" /> CO2 Cut
          </span>
          <div className="text-2xl font-bold text-emerald-600 mt-1">~{estimatedCarbonSavedKg} kg</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap border-b border-slate-200 bg-white p-1 rounded-xl gap-1">
        {[
          { id: 'drivers', label: `🛺 Drivers & Licenses (${drivers.length})` },
          { id: 'students', label: `🎓 Hosts / Pillions (${hostUsers.length})` },
          { id: 'stoppoints', label: `📍 Stop Points (${checkpoints.length})` },
          { id: 'moderation', label: `🛡️ Pools (${ridePools.length})` },
          { id: 'analytics', label: '📊 Analytics' },
          { id: 'admins', label: `🔑 Admins & Domains (${adminUsers.length})` }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveAdminTab(tab.id as any)}
            className={`flex-1 min-w-[130px] py-2.5 px-3 rounded-xl text-xs font-bold transition-all ${
              activeAdminTab === tab.id
                ? 'bg-purple-700 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB: Drivers & Driving License Verification */}
      {activeAdminTab === 'drivers' && (
        <div className="bg-white rounded-xl p-6 border border-slate-200 space-y-4">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
            <Car className="w-4 h-4 text-purple-600" />
            Driver Driving License Verification &amp; Management
          </h3>
          {drivers.length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center">
              {myUniversity
                ? `No drivers have registered under ${myUniversity.name} yet.`
                : 'Register your university above to manage drivers.'}
            </p>
          ) : (
            <div className="space-y-3">
              {drivers.map(drv => (
                <div
                  key={drv.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-sm text-slate-900">{drv.name}</span>
                      <span className="text-xs font-mono bg-slate-200 px-2 py-0.5 rounded text-slate-800">
                        {drv.vehicleNumber}
                      </span>
                      {drv.verifiedByProctor ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
                          <CheckCircle2 className="w-3 h-3" /> Verified (Can Sign In)
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800">
                          <Clock className="w-3 h-3" /> Verification Pending
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-600">
                      Phone: {drv.phone} • Standby: <strong>{drv.standbyZone}</strong>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {drv.licenseData && (
                      <button
                        type="button"
                        onClick={() => setPreviewDriver(drv)}
                        className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        View License
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => toggleDriverProctorVerification(drv.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                        drv.verifiedByProctor
                          ? 'bg-amber-100 hover:bg-amber-200 text-amber-900'
                          : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                      }`}
                    >
                      {drv.verifiedByProctor ? 'Revoke Verification' : 'Verify & Approve Driver'}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (confirm(`Delete driver ${drv.name} (${drv.vehicleNumber})?`)) {
                          deleteDriver(drv.id);
                        }
                      }}
                      className="px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-bold flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB: Hosts / Pillions */}
      {activeAdminTab === 'students' && (
        <div className="bg-white rounded-xl p-6 border border-slate-200 space-y-4">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
            <Users className="w-4 h-4 text-purple-600" />
            Hosts &amp; Pillions ({myUniversity?.name || 'Your University'})
          </h3>
          {hostUsers.length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center">
              No hosts or pillions registered under your university yet.
            </p>
          ) : (
            <div className="space-y-3">
              {hostUsers.map(u => (
                <div
                  key={u.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-900">{u.name}</span>
                      <span className="text-xs text-slate-500">({u.rollNo})</span>
                      {u.isVerifiedStudent ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                          Verified
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                          Unverified
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {u.email} • {u.phone} • {u.department}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleStudentVerification(u.id)}
                      className="px-3 py-1.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold"
                    >
                      {u.isVerifiedStudent ? 'Unverify' : 'Verify'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm(`Delete host/pillion ${u.name}?`)) {
                          deleteUser(u.id);
                        }
                      }}
                      className="px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-bold flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB: Stop Points (Checkpoints) */}
      {activeAdminTab === 'stoppoints' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl p-6 border border-slate-200 space-y-4">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <MapPin className="w-4 h-4 text-emerald-600" />
              Add Stop Point for {myUniversity?.name || 'Your University'}
            </h3>
            <p className="text-xs text-slate-500">
              Drivers and Hosts of your university will choose their standby zone and pickup/drop points from this list.
            </p>
            {cpMsg && (
              <div
                className={`p-3 rounded-xl text-xs font-medium ${
                  cpMsg.type === 'ok'
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-red-50 text-red-700 border border-red-200'
                }`}
              >
                {cpMsg.text}
              </div>
            )}
            <form onSubmit={handleAddCheckpoint} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Stop Point Name</label>
                <input
                  type="text"
                  required
                  disabled={!myUniversity}
                  value={cpName}
                  onChange={e => setCpName(e.target.value)}
                  placeholder="e.g., Main Gate (Napaam)"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none disabled:bg-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
                <select
                  disabled={!myUniversity}
                  value={cpCategory}
                  onChange={e => setCpCategory(e.target.value as Checkpoint['category'])}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:ring-2 focus:ring-emerald-500 outline-none"
                >
                  <option value="Campus Gate">Campus Gate</option>
                  <option value="Hostel">Hostel</option>
                  <option value="Academic">Academic</option>
                  <option value="Transit Hub">Transit Hub</option>
                  <option value="Market/City">Market/City</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Description (optional)</label>
                <input
                  type="text"
                  disabled={!myUniversity}
                  value={cpDesc}
                  onChange={e => setCpDesc(e.target.value)}
                  placeholder="e.g., TomTom standby near security post"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none disabled:bg-slate-100"
                />
              </div>
              <button
                type="submit"
                disabled={!myUniversity}
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                <Plus className="w-4 h-4" />
                Add Stop Point
              </button>
            </form>
          </div>

          <div className="bg-white rounded-xl p-6 border border-slate-200 space-y-4">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              Configured Stop Points ({checkpoints.length})
            </h3>
            {checkpoints.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">
                No stop points added yet. Add your campus gates, hostels, and city transit stops on the left.
              </p>
            ) : (
              <div className="space-y-2.5">
                {checkpoints.map(cp => (
                  <div
                    key={cp.id}
                    className="p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="font-bold text-sm text-slate-900">{cp.name}</div>
                      <div className="text-[11px] text-slate-500">
                        {cp.category}
                        {cp.description ? ` • ${cp.description}` : ''}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteCheckpoint(cp.id)}
                      className="p-2 rounded-xl text-red-600 hover:bg-red-50 transition-colors"
                      title="Delete stop point"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB: Pool Moderation */}
      {activeAdminTab === 'moderation' && (
        <div className="bg-white rounded-xl p-6 border border-slate-200 space-y-4">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
            Ride Pool History & Security Log ({ridePools.length})
          </h3>
          {ridePools.length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center">No active ride pools in your university.</p>
          ) : (
            <div className="space-y-3">
              {ridePools.map(pool => (
                <div
                  key={pool.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-sm text-slate-900">
                        {pool.origin} → {pool.destination}
                      </span>
                      {pool.isDeleted && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-200">
                          Deleted{pool.deletedBy ? ` by ${pool.deletedBy}` : ""}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-600">
                      Host: <strong>{pool.hostName}</strong> • Phone: <strong>{pool.hostPhone}</strong> • Email: <strong>{pool.hostEmail || allUsers.find(u => u.id === pool.hostId)?.email || "N/A"}</strong>
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {formatDatePretty(pool.departureDate)} {formatTimeAmPm(pool.departureTime)} • Status: {pool.status}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteRidePool(pool.id)}
                    className="px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-bold flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Remove Pool
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB: Analytics */}
      {activeAdminTab === 'analytics' && (
        <div className="bg-white rounded-xl p-6 border border-slate-200 space-y-4">
          <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
            <BarChart3 className="w-4 h-4 text-purple-600" />
            Top Pooling Destinations ({totalRidesHosted} total pools, {activePools} active)
          </h3>
          {Object.keys(destinationCounts).length === 0 ? (
            <p className="text-xs text-slate-400">No ride pool data yet.</p>
          ) : (
            <div className="space-y-3">
              {Object.entries(destinationCounts).map(([dest, count]) => {
                const pct = Math.round((count / (totalRidesHosted || 1)) * 100);
                return (
                  <div key={dest} className="space-y-1">
                    <div className="flex justify-between text-xs font-bold text-slate-700">
                      <span>{dest}</span>
                      <span>
                        {count} pools ({pct}%)
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-purple-600 rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB: Admins & Domains */}
      {activeAdminTab === 'admins' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl p-6 border border-slate-200 space-y-4">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <Shield className="w-4 h-4 text-purple-600" />
              Add New Admin
            </h3>
            <p className="text-xs text-slate-500">
              Each new admin can log in at /admin and register their own unique university/college.
            </p>
            {adminMsg && (
              <div
                className={`p-3 rounded-xl text-xs font-medium ${
                  adminMsg.type === 'ok'
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-red-50 text-red-700 border border-red-200'
                }`}
              >
                {adminMsg.text}
              </div>
            )}
            <form onSubmit={handleAddAdmin} className="space-y-3">
              <input
                type="text"
                required
                value={adminName}
                onChange={e => setAdminName(e.target.value)}
                placeholder="Full Name"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none"
              />
              <input
                type="email"
                required
                value={adminEmail}
                onChange={e => setAdminEmail(e.target.value)}
                placeholder="Admin Email"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none"
              />
              <input
                type="tel"
                value={adminPhone}
                onChange={e => setAdminPhone(e.target.value)}
                placeholder="Phone (optional)"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none"
              />
              <input
                type="password"
                required
                minLength={6}
                value={adminPass}
                onChange={e => setAdminPass(e.target.value)}
                placeholder="Password (min 6 chars)"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none"
              />
              <button
                type="submit"
                className="w-full py-2.5 bg-purple-700 hover:bg-purple-800 text-white font-bold text-xs rounded-xl transition-colors"
              >
                Create Admin Account
              </button>
            </form>
          </div>

          <div className="bg-white rounded-xl p-6 border border-slate-200 space-y-4">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              Active Admin Accounts ({adminUsers.length})
            </h3>
            <div className="space-y-2.5">
              {adminUsers.map(adm => (
                <div
                  key={adm.id}
                  className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="font-bold text-sm text-slate-900">{adm.name}</div>
                    <div className="text-xs text-slate-500">
                      {adm.email} {adm.universityName ? `• ${adm.universityName}` : '• No university set'}
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-purple-100 text-purple-800">
                    Admin
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Allowed College Email Domains */}
          <div className="bg-white rounded-xl p-6 border border-slate-200 space-y-4 lg:col-span-2">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <Shield className="w-4 h-4 text-emerald-600" />
              Allowed College Email Domains (Host / Pillion Access)
            </h3>
            {domainMsg && (
              <div
                className={`p-3 rounded-xl text-xs font-medium ${
                  domainMsg.type === 'ok'
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-red-50 text-red-700 border border-red-200'
                }`}
              >
                {domainMsg.text}
              </div>
            )}
            <form onSubmit={handleAddDomain} className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                required
                value={newDomain}
                onChange={e => setNewDomain(e.target.value)}
                placeholder="@tezu.ac.in"
                className="flex-1 px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
              />
              <button
                type="submit"
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl"
              >
                + Allow Email Domain
              </button>
            </form>
            <div className="flex flex-wrap gap-2">
              {allowedDomains.map(dom => (
                <div
                  key={dom}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold"
                >
                  <span>{dom}</span>
                  {allowedDomains.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveDomain(dom)}
                      className="text-emerald-600 hover:text-red-600 font-bold"
                    >
                      ×
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Driving License Preview Modal */}
      {previewDriver && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200">
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm">Driving License — {previewDriver.name}</h3>
                <p className="text-[11px] text-slate-300">
                  {previewDriver.vehicleNumber} • {previewDriver.licenseFileName}
                </p>
              </div>
              <button
                onClick={() => setPreviewDriver(null)}
                className="p-1.5 rounded-lg hover:bg-white/15"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              {previewDriver.licenseData?.startsWith('data:image/') ? (
                <img
                  src={previewDriver.licenseData}
                  alt="Driving License"
                  className="w-full max-h-96 object-contain rounded-xl border border-slate-200 bg-slate-50"
                />
              ) : (
                <div className="p-6 bg-slate-50 rounded-xl border border-slate-200 text-center space-y-3">
                  <FileText className="w-10 h-10 text-slate-500 mx-auto" />
                  <p className="text-xs text-slate-600">{previewDriver.licenseFileName}</p>
                  {previewDriver.licenseData && (
                    <a
                      href={previewDriver.licenseData}
                      download={previewDriver.licenseFileName || 'driving-license.pdf'}
                      className="inline-block px-4 py-2 bg-slate-900 text-white text-xs font-bold rounded-xl"
                    >
                      Download / Open Document
                    </a>
                  )}
                </div>
              )}

              <div className="flex justify-end gap-2">
                <button
                  onClick={() => {
                    toggleDriverProctorVerification(previewDriver.id);
                    setPreviewDriver(null);
                  }}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl"
                >
                  {previewDriver.verifiedByProctor ? 'Revoke Verification' : 'Verify & Approve Driver'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
