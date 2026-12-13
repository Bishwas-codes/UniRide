import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import {
  Users,
  Car,
  Mail,
  Lock,
  User,
  Phone,
  Hash,
  Building2,
  MapPin,
  Shield,
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  GraduationCap,
  Upload,
  Clock,
  FileText,
  KeyRound
} from 'lucide-react';
import { InstallAppBanner } from '../components/InstallAppBanner';

interface LoginViewProps {
  onGoToAdmin: () => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ onGoToAdmin }) => {
  const {
    login,
    requestOtp,
    loginWithOtp,
    resetPasswordWithOtp,
    registerAccount,
    allowedDomains,
    universities,
    checkpoints
  } = useApp();

  const [roleOption, setRoleOption] = useState<'student' | 'driver'>('student');
  const [authMode, setAuthMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [loginMethod, setLoginMethod] = useState<'otp' | 'password'>('otp');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [pendingNotice, setPendingNotice] = useState('');
  const [successNotice, setSuccessNotice] = useState('');

  // Selected university
  const [universityId, setUniversityId] = useState<string>('');

  useEffect(() => {
    if (!universityId && universities.length > 0) {
      setUniversityId(universities[0].id);
    }
  }, [universities, universityId]);

  const univCheckpoints = checkpoints.filter(cp => cp.universityId === universityId);

  // Login / OTP / Forgot fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginPhone, setLoginPhone] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [newPassword, setNewPassword] = useState('');

  // Shared register fields
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  // Rider fields
  const [rollNo, setRollNo] = useState('');
  const [department, setDepartment] = useState('Computer Science & Engg');
  const [year, setYear] = useState('2nd Year');
  const [gender, setGender] = useState<'Female' | 'Male' | 'Other'>('Male');
  const [hostel, setHostel] = useState('Campus Hostel');

  // Driver fields
  const [years,setYears] = useState('');
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [vehicleType, setVehicleType] = useState<'tomtom' | 'auto' | 'taxi' | 'bike' | 'car'>('tomtom');
  const [maxCapacity, setMaxCapacity] = useState<string>('4');
  const [vehicleColor, setVehicleColor] = useState('Green & White Eco');
  const [standbyZone, setStandbyZone] = useState('');
  const [licenseData, setLicenseData] = useState('');
  const [licenseFileName, setLicenseFileName] = useState('');

  useEffect(() => {
    if (univCheckpoints.length > 0 && !univCheckpoints.some(c => c.name === standbyZone)) {
      setStandbyZone(univCheckpoints[0].name);
    } else if (univCheckpoints.length === 0) {
      setStandbyZone('');
    }
  }, [universityId, checkpoints.length]);

  const resetOtpState = () => {
    setOtpSent(false);
    setOtpCode('');
    setError('');
    setPendingNotice('');
  };

  const handleLicenseUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError('Driving License file must be under 5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setLicenseData(String(reader.result || ''));
      setLicenseFileName(file.name);
      setError('');
    };
    reader.readAsDataURL(file);
  };

  const handleSendOtp = async (purpose: 'login' | 'reset') => {
    setError('');
    setPendingNotice('');
    setSuccessNotice('');
    if (!universityId) {
      setError('Please select your University / College.');
      return;
    }
    if (!email.trim()) {
      setError('Please enter your registered email.');
      return;
    }
    setLoading(true);
    const res = await requestOtp(email, roleOption, universityId, purpose);
    setLoading(false);
    if (!res.success) {
      if (res.pendingVerification) {
        setPendingNotice(res.error || 'Verification Pending.');
      } else {
        setError(res.error || 'Could not send OTP.');
      }
      return;
    }
    setOtpSent(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setPendingNotice('');
    setSuccessNotice('');

    if (!universityId) {
      setError('Please select your University / College.');
      return;
    }

    if (authMode === 'login') {
      if (loginMethod === 'otp') {
        if (!otpSent) {
          await handleSendOtp('login');
          return;
        }
        setLoading(true);
        const res = await loginWithOtp(email, otpCode, roleOption, universityId);
        setLoading(false);
        if (!res.success) {
          if (res.pendingVerification) {
            setPendingNotice(res.error || 'Verification Pending.');
          } else {
            setError(res.error || 'Invalid OTP.');
          }
        }
        return;
      }

      setLoading(true);
      const res = await login(email, password, roleOption, universityId);
      setLoading(false);
      if (!res.success) {
        if (res.pendingVerification) {
          setPendingNotice(res.error || 'Verification Pending: Awaiting approval from your university Admin.');
        } else {
          setError(res.error || 'Invalid credentials.');
        }
      }
      return;
    }

    if (authMode === 'forgot') {
      if (!otpSent) {
        await handleSendOtp('reset');
        return;
      }
      setLoading(true);
      const res = await resetPasswordWithOtp(email, otpCode, newPassword, roleOption, universityId);
      setLoading(false);
      if (!res.success) {
        setError(res.error || 'Password reset failed.');
        return;
      }
      setSuccessNotice(res.message || 'Password updated! Sign in with your new password.');
      setAuthMode('login');
      setLoginMethod('password');
      resetOtpState();
      setNewPassword('');
      return;
    }

    // Registration
    if (roleOption === 'driver' && !licenseData) {
      setError('Please upload your Driving License (image or PDF) to register.');
      return;
    }

    setLoading(true);
    const res = await registerAccount({
      name,
      email,
      phone,
      password,
      role: roleOption,
      universityId,
      ...(roleOption === 'student'
        ? { rollNo, department, year, gender, hostel }
        : {
            reportedExperienceYears: years === "" ? undefined : Number(years),
            vehicleNumber,
            vehicleType,
            maxCapacity: Math.max(1, Number(maxCapacity) || 4),
            vehicleColor,
            standbyZone: standbyZone || 'Main Gate',
            licenseData,
            licenseFileName,
          }),
    });
    setLoading(false);

    if (!res.success) {
      setError(res.error || 'Registration failed.');
      return;
    }

    if (res.pendingVerification) {
      setPendingNotice(
        res.message || 'Verification Pending: Your Driving License has been submitted to your university Admin.'
      );
      setAuthMode('login');
    }
  };

  return (
    <div className="entry">
      <aside className="poster">
        <div className="wordmark">UniRide</div>
        <div className="scene">
          <p>Share an auto<br/>from campus.</p>
          <img src="/campus.svg" alt="" />
        </div>
        <div className="route">Campus gate <i/> Town <i/> Station</div>
      </aside>
      <main className="access">
        <div className="space-y-5">
          <h1>{authMode === 'login' ? 'Sign in' : authMode === 'forgot' ? 'Reset password' : 'Create account'}</h1>
          <div className="roles">
            {(['student','driver'] as const).map(role => (
              <button key={role} type="button" aria-pressed={roleOption === role}
                onClick={() => { setRoleOption(role); resetOtpState(); }}>
                {role === 'student' ? <Users size={17}/> : <Car size={17}/>}
                {role === 'student' ? 'Rider' : 'Driver'}
              </button>
            ))}
          </div>
          {/* Notices */}
          {successNotice && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl p-3 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
              <span>{successNotice}</span>
            </div>
          )}

          {pendingNotice && (
            <div className="bg-amber-50 border border-amber-300 text-amber-900 text-xs rounded-xl p-3.5 flex items-start gap-2.5">
              <Clock className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <div className="font-bold text-amber-950">Verification Pending</div>
                <p className="mt-0.5 leading-relaxed">{pendingNotice}</p>
              </div>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl p-3 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {/* University or college */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                University or college
              </label>
              <div className="relative">
                <GraduationCap className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <select
                  required
                  value={universityId}
                  onChange={e => setUniversityId(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-200 rounded-xl bg-white focus:ring-2 focus:ring-emerald-500 outline-none"
                >
                  {universities.length === 0 ? (
                    <option value="">No campuses available</option>
                  ) : (
                    universities.map(u => (
                      <option key={u.id} value={u.id}>
                        {u.name}
                      </option>
                    ))
                  )}
                </select>
              </div>
            </div>

            {/* LOGIN MODE */}
            {authMode === 'login' && (
              <>
                <div className="flex items-center justify-center gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => { setLoginMethod('otp'); resetOtpState(); }}
                    className={`px-3 py-1.5 rounded-lg font-semibold transition-colors ${
                      loginMethod === 'otp' ? 'bg-emerald-100 text-emerald-800' : 'text-slate-500 hover:bg-slate-100'
                    }`}
                  >
                    Email + OTP
                  </button>
                  <button
                    type="button"
                    onClick={() => { setLoginMethod('password'); resetOtpState(); }}
                    className={`px-3 py-1.5 rounded-lg font-semibold transition-colors ${
                      loginMethod === 'password' ? 'bg-emerald-100 text-emerald-800' : 'text-slate-500 hover:bg-slate-100'
                    }`}
                  >
                    Email &amp; Password
                  </button>
                </div>

                {loginMethod === 'otp' ? (
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Registered Email</label>
                      <div className="relative">
                        <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={e => setEmail(e.target.value)}
                          placeholder={roleOption === "student" ? `csm25052${allowedDomains[0] || "@tezu.ac.in"}` : "driver@gmail.com"}
                          className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                        />
                      </div>
                    </div>

                    {otpSent && (
                      <div className="space-y-2">
                        <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl p-2.5 text-xs">
                          OTP sent via SMS to your registered phone number.
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">Enter 6-digit OTP</label>
                          <div className="relative">
                            <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                            <input
                              type="text"
                              inputMode="numeric"
                              required
                              maxLength={6}
                              value={otpCode}
                              onChange={e => setOtpCode(e.target.value)}
                              placeholder="123456"
                              className="w-full pl-9 pr-3 py-2.5 text-sm font-mono tracking-widest border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        {roleOption === 'student' ? `College Email (${allowedDomains.join(', ')})` : 'Driver Email'}
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={e => setEmail(e.target.value)}
                          placeholder={roleOption === 'student' ? `csm25052${allowedDomains[0] || '@tezu.ac.in'}` : 'driver@gmail.com'}
                          className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-xs font-semibold text-slate-700">Password</label>
                        <button
                          type="button"
                          onClick={() => { setAuthMode('forgot'); resetOtpState(); }}
                          className="text-[11px] font-semibold text-emerald-700 hover:underline"
                        >
                          Forgot Password?
                        </button>
                      </div>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                        <input
                          type="password"
                          required
                          minLength={6}
                          value={password}
                          onChange={e => setPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* FORGOT PASSWORD MODE */}
            {authMode === 'forgot' && (
              <div className="space-y-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">Reset Password via Email OTP</span>
                  <button
                    type="button"
                    onClick={() => { setAuthMode('login'); resetOtpState(); }}
                    className="text-[11px] font-semibold text-slate-500 hover:text-slate-800"
                  >
                    Back to Sign In
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Registered Email</label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      placeholder={roleOption === "student" ? `csm25052${allowedDomains[0] || "@tezu.ac.in"}` : "driver@gmail.com"}
                      className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-200 rounded-xl bg-white focus:ring-2 focus:ring-emerald-500 outline-none"
                    />
                  </div>
                </div>

                {otpSent && (
                  <>
                    <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl p-2.5 text-xs">
                      Reset OTP sent via SMS to your registered phone number.
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">6-digit OTP</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        required
                        maxLength={6}
                        value={otpCode}
                        onChange={e => setOtpCode(e.target.value)}
                        placeholder="123456"
                        className="w-full px-3 py-2.5 text-sm font-mono tracking-widest border border-slate-200 rounded-xl bg-white focus:ring-2 focus:ring-emerald-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">New Password (min 6 chars)</label>
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={newPassword}
                        onChange={e => setNewPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl bg-white focus:ring-2 focus:ring-emerald-500 outline-none"
                      />
                    </div>
                  </>
                )}
              </div>
            )}

            {/* REGISTER MODE */}
            {authMode === 'register' && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={e => setName(e.target.value)}
                        placeholder={roleOption === 'driver' ? 'Ramu Yadav' : 'Your Name'}
                        className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number</label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={e => setPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {roleOption === 'student' ? `College Email (${allowedDomains.join(', ')})` : 'Driver Email'}
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      placeholder={roleOption === 'student' ? `csm25052${allowedDomains[0] || '@tezu.ac.in'}` : 'driver@gmail.com'}
                      className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                    />
                  </div>
                </div>

                {roleOption === 'student' && (
                  <>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Roll No / ID</label>
                        <div className="relative">
                          <Hash className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                          <input
                            type="text"
                            required
                            value={rollNo}
                            onChange={e => setRollNo(e.target.value)}
                            placeholder="CSM25052"
                            className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Gender</label>
                        <select
                          value={gender}
                          onChange={e => setGender(e.target.value as 'Female' | 'Male' | 'Other')}
                          className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl bg-white focus:ring-2 focus:ring-emerald-500 outline-none"
                        >
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Department</label>
                        <input
                          type="text"
                          value={department}
                          onChange={e => setDepartment(e.target.value)}
                          className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Hostel / Locality</label>
                        <div className="relative">
                          <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                          <input
                            type="text"
                            value={hostel}
                            onChange={e => setHostel(e.target.value)}
                            className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {roleOption === 'driver' && (
                  <>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Vehicle Number</label>
                        <input
                          type="text"
                          required
                          value={vehicleNumber}
                          onChange={e => setVehicleNumber(e.target.value)}
                          placeholder="AS-12-TT-1042"
                          className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 outline-none uppercase"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Vehicle Type</label>
                        <select
                          value={vehicleType}
                          onChange={e => setVehicleType(e.target.value as any)}
                          className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl bg-white focus:ring-2 focus:ring-teal-500 outline-none"
                        >
                          <option value="tomtom">TomTom E-Rickshaw</option>
                          <option value="auto">Auto-Rickshaw</option>
                          <option value="taxi">Taxi</option>
                          <option value="bike">Bike</option>
                          <option value="car">Car</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Driving experience in years (optional)
                        <input type="number" min="0" max="80" step="1" value={years} onChange={e=>setYears(e.target.value)} className="block w-full border p-2 mt-1" />
                      </label>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Max Passenger Capacity of Your Vehicle
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="15"
                        required
                        value={maxCapacity}
                        onChange={e => setMaxCapacity(e.target.value)}
                        className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Standby Stop Point (Set by University Admin)
                      </label>
                      <div className="relative">
                        <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                        {univCheckpoints.length > 0 ? (
                          <select
                            required
                            value={standbyZone}
                            onChange={e => setStandbyZone(e.target.value)}
                            className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-200 rounded-xl bg-white focus:ring-2 focus:ring-teal-500 outline-none"
                          >
                            {univCheckpoints.map(cp => (
                              <option key={cp.id} value={cp.name}>
                                {cp.name} ({cp.category})
                              </option>
                            ))}
                          </select>
                        ) : (
                          <input
                            type="text"
                            required
                            value={standbyZone}
                            onChange={e => setStandbyZone(e.target.value)}
                            placeholder="Enter standby spot"
                            className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 outline-none"
                          />
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Upload Driving License (Required for Admin Verification)
                      </label>
                      <label className="flex items-center justify-center gap-2 w-full px-3 py-2.5 border-2 border-dashed border-slate-300 hover:border-teal-500 rounded-xl cursor-pointer bg-slate-50 hover:bg-teal-50/40 transition-colors text-xs font-semibold text-slate-700">
                        {licenseFileName ? (
                          <>
                            <FileText className="w-4 h-4 text-emerald-600" />
                            <span className="truncate max-w-[240px] text-emerald-700">{licenseFileName}</span>
                          </>
                        ) : (
                          <>
                            <Upload className="w-4 h-4 text-teal-600" />
                            <span>Choose Image or PDF (Max 5MB)</span>
                          </>
                        )}
                        <input
                          type="file"
                          accept="image/*,.pdf"
                          onChange={handleLicenseUpload}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                    />
                  </div>
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={loading || universities.length === 0}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-sm shadow-md shadow-emerald-600/20 transition-all flex items-center justify-center gap-2 disabled:opacity-60"
            >
              <span>
                {loading
                  ? 'Please wait...'
                  : authMode === 'forgot'
                  ? otpSent
                    ? 'Reset Password'
                    : 'Send Reset OTP'
                  : authMode === 'login'
                  ? loginMethod === 'otp'
                    ? otpSent
                      ? 'Verify OTP & Sign In'
                      : 'Send OTP'
                    : `Sign In as ${roleOption === 'student' ? 'Rider' : 'Driver'}`
                  : `Submit ${roleOption === 'student' ? 'Rider' : 'Driver'} Registration`}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {authMode !== "forgot" && <div className="text-sm text-center">
            {authMode === 'login' ? 'New to UniRide? ' : ''}
            <button className="font-bold text-emerald-700" type="button"
              onClick={() => { setAuthMode(authMode === 'login' ? 'register' : 'login'); resetOtpState(); setSuccessNotice(''); }}>
              {authMode === 'login' ? 'Create an account' : 'Back to sign in'}
            </button>
          </div>}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Campus staff</span>
            <button
              type="button"
              onClick={onGoToAdmin}
              className="flex items-center gap-1.5 font-semibold text-slate-700 hover:text-emerald-700 transition-colors"
            >
              <Shield className="w-3.5 h-3.5" />
              Admin sign-in
            </button>
          </div>
        </div>
          <InstallAppBanner />
      </main>
    </div>
  );
};
