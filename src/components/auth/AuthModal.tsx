import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { BARANGAYS_LIST, INITIAL_USERS } from '../../data/initialData';
import {
  X,
  Building2,
  Shield,
  User,
  Mail,
  Lock,
  ArrowRight,
  CheckCircle2,
  Briefcase,
  Layers,
} from 'lucide-react';
import { UserRole } from '../../types';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const { login, signUp, switchUser } = useApp();
  const [mode, setMode] = useState<'login' | 'signup'>('login');

  // Form states
  const [role, setRole] = useState<UserRole>('barangay');
  const [selectedBarangay, setSelectedBarangay] = useState<string>(BARANGAYS_LIST[0]);
  const [customBarangay, setCustomBarangay] = useState<string>('');
  const [isCustomBarangay, setIsCustomBarangay] = useState(false);
  
  const [name, setName] = useState('');
  const [position, setPosition] = useState('Barangay Secretary');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  if (!isOpen) return null;

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    if (!email) {
      setErrorMessage('Please enter your email address.');
      return;
    }
    const res = login(email, password);
    if (res.success) {
      onClose();
    } else {
      setErrorMessage(res.message || 'User account not found. Please use Quick Demo Logins or create an account.');
    }
  };

  const handleSignUpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!name || !email) {
      setErrorMessage('Please enter your Full Name and Email address.');
      return;
    }

    const finalBarangay = isCustomBarangay ? customBarangay : selectedBarangay;
    if (role === 'barangay' && !finalBarangay) {
      setErrorMessage('Please select or specify your Barangay.');
      return;
    }

    const res = signUp({
      username: email.split('@')[0],
      password: password || '12345',
      name,
      email,
      role,
      barangay: finalBarangay || 'Barangay Poblacion',
      position: position || (role === 'admin' ? 'MDRRMO Admin' : 'Barangay Staff'),
      contactNumber,
    });

    if (res.success) {
      setSuccessMessage('Registration successful! Logging you in...');
      setTimeout(() => {
        onClose();
      }, 700);
    } else {
      setErrorMessage(res.message || 'An account with this email address already exists.');
    }
  };

  const handleQuickDemo = (userId: string) => {
    switchUser(userId);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-lg bg-slate-900 border border-slate-700 rounded-xl shadow-2xl overflow-hidden my-8">
        
        {/* Header with Seal */}
        <div className="relative bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 p-6 border-b border-slate-800">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3">
            <div className="p-1.5 bg-slate-950/70 rounded-xl border border-white/20 shadow-md">
              <img
                src="/assets/aistudio/image_9cbb8123.png"
                alt="MDRRMO Lakewood Badge"
                className="w-10 h-10 object-contain drop-shadow-sm"
              />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-white tracking-tight drop-shadow-xs">
                Barangay<span className="text-emerald-400">Connect</span>
              </h2>
              <p className="text-xs text-slate-200 font-medium">
                MDRRMO LAKEWOOD · Official Portal
              </p>
            </div>
          </div>

          {/* Mode Switcher Tabs */}
          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-950/80 rounded-lg mt-5 border border-slate-800">
            <button
              onClick={() => {
                setMode('login');
                setErrorMessage('');
              }}
              className={`py-2 text-xs font-semibold rounded-md transition-all ${
                mode === 'login'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Sign In (Login)
            </button>
            <button
              onClick={() => {
                setMode('signup');
                setErrorMessage('');
              }}
              className={`py-2 text-xs font-semibold rounded-md transition-all ${
                mode === 'signup'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Register (Sign Up)
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6">
          {errorMessage && (
            <div className="mb-4 p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-medium">
              {errorMessage}
            </div>
          )}

          {successMessage && (
            <div className="mb-4 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-medium flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          {mode === 'login' ? (
            /* Login Form */
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Email Address or Username
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3 top-3 text-slate-500" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. poblacion@lgu.gov.ph or admin@lgu.gov.ph"
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-10 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3 top-3 text-slate-500" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-10 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors flex items-center justify-center gap-2"
              >
                <span>Sign In to Portal</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          ) : (
            /* Sign Up Form */
            <form onSubmit={handleSignUpSubmit} className="space-y-3.5">
              {/* Select Role */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Account Type & Jurisdiction
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRole('barangay')}
                    className={`p-2.5 rounded-lg border text-left text-xs font-medium transition-colors flex items-center gap-2 ${
                      role === 'barangay'
                        ? 'border-emerald-500 bg-emerald-950/40 text-emerald-300'
                        : 'border-slate-700 bg-slate-950 text-slate-400 hover:border-slate-600'
                    }`}
                  >
                    <Building2 className="w-4 h-4 shrink-0 text-emerald-400" />
                    <div>
                      <p className="font-semibold leading-tight">Barangay Official / Staff</p>
                      <p className="text-[10px] text-slate-400">For barangay representatives</p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRole('admin')}
                    className={`p-2.5 rounded-lg border text-left text-xs font-medium transition-colors flex items-center gap-2 ${
                      role === 'admin'
                        ? 'border-amber-500 bg-amber-950/40 text-amber-300'
                        : 'border-slate-700 bg-slate-950 text-slate-400 hover:border-slate-600'
                    }`}
                  >
                    <Shield className="w-4 h-4 shrink-0 text-amber-400" />
                    <div>
                      <p className="font-semibold leading-tight">Municipal Admin</p>
                      <p className="text-[10px] text-slate-400">LGU Central Office</p>
                    </div>
                  </button>
                </div>
              </div>

              {/* Barangay Selection (Only if role === 'barangay') */}
              {role === 'barangay' && (
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Select Your Barangay
                  </label>
                  {!isCustomBarangay ? (
                    <div className="space-y-1.5">
                      <select
                        value={selectedBarangay}
                        onChange={(e) => setSelectedBarangay(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                      >
                        {BARANGAYS_LIST.map((b) => (
                          <option key={b} value={b}>
                            {b}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => setIsCustomBarangay(true)}
                        className="text-[11px] text-emerald-400 hover:underline"
                      >
                        + Not in the list? Enter custom barangay name
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      <input
                        type="text"
                        value={customBarangay}
                        onChange={(e) => setCustomBarangay(e.target.value)}
                        placeholder="e.g. Barangay San Antonio"
                        className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                      />
                      <button
                        type="button"
                        onClick={() => setIsCustomBarangay(false)}
                        className="text-[11px] text-slate-400 hover:underline"
                      >
                        ← Back to standard list
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Full Name & Position */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="w-3.5 h-3.5 absolute left-3 top-3 text-slate-500" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Maria Perez"
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Designation / Position
                  </label>
                  <div className="relative">
                    <Briefcase className="w-3.5 h-3.5 absolute left-3 top-3 text-slate-500" />
                    <input
                      type="text"
                      value={position}
                      onChange={(e) => setPosition(e.target.value)}
                      placeholder="e.g. Barangay Secretary"
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    />
                  </div>
                </div>
              </div>

              {/* Email & Password */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="official@lgu.gov.ph"
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Password
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full mt-2 py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors flex items-center justify-center gap-2"
              >
                <span>Register Account</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          {/* Quick 1-Click Demo Accounts */}
          <div className="mt-6 pt-5 border-t border-slate-800">
            <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium mb-3">
              <Layers className="w-3.5 h-3.5 text-amber-400" />
              <span>Instant Testing (1-Click Demo Accounts):</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-left">
              {INITIAL_USERS.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => handleQuickDemo(u.id)}
                  className="p-2 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 transition-colors text-left group"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-200 group-hover:text-emerald-400">
                      {u.name}
                    </span>
                    <span className={`text-[9px] px-1.5 py-0.2 rounded font-mono ${
                      u.role === 'admin' ? 'bg-amber-900/50 text-amber-300' : 'bg-emerald-900/50 text-emerald-300'
                    }`}>
                      {u.role === 'admin' ? 'ADMIN' : 'BARANGAY'}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400 truncate mt-0.5">
                    {u.barangay}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
