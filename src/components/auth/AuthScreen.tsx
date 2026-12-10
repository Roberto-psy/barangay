import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { BARANGAYS_LIST } from '../../data/initialData';
import { UserRole } from '../../types';
import {
  Shield,
  Building2,
  Lock,
  User,
  Mail,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Briefcase,
  Layers,
  Sparkles,
  Phone,
} from 'lucide-react';

export const AuthScreen: React.FC = () => {
  const { login, signUp, users } = useApp();
  const [mode, setMode] = useState<'login' | 'signup'>('login');

  // Login form state
  const [loginIdentifier, setLoginIdentifier] = useState('MDRRMO LAKEWOOD');
  const [loginPassword, setLoginPassword] = useState('12345');

  // Sign up form state
  const [signUpRole, setSignUpRole] = useState<UserRole>('barangay');
  const [signUpBarangay, setSignUpBarangay] = useState(BARANGAYS_LIST[0]);
  const [customBarangay, setCustomBarangay] = useState('');
  const [isCustomBarangay, setIsCustomBarangay] = useState(false);
  const [signUpUsername, setSignUpUsername] = useState('');
  const [signUpName, setSignUpName] = useState('');
  const [signUpEmail, setSignUpEmail] = useState('');
  const [signUpPosition, setSignUpPosition] = useState('Barangay Secretary');
  const [signUpPassword, setSignUpPassword] = useState('12345');
  const [signUpContact, setSignUpContact] = useState('');

  // Emergency hotline shown on the login form (pulled from the MDRRMO admin profile)
  const adminAccount = users.find((u) => u.id === 'user-admin') || users.find((u) => u.role === 'admin');
  const hotlineNumbers = (adminAccount?.contactNumber || '0917-889-4321 / (062) 925-1020 / 0975-693-2745')
    .split('/')
    .map((n) => n.trim())
    .filter(Boolean);

  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    if (!loginIdentifier.trim()) {
      setErrorMessage('Please enter your Username or Email.');
      return;
    }
    const res = login(loginIdentifier, loginPassword);
    if (!res.success) {
      setErrorMessage(res.message || 'Login failed. Please verify credentials.');
    }
  };

  const handleSignUpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!signUpUsername.trim() || !signUpName.trim() || !signUpEmail.trim()) {
      setErrorMessage('Please fill in Username, Full Name, and Email address.');
      return;
    }

    const finalBarangay = isCustomBarangay ? customBarangay.trim() : signUpBarangay;
    if (signUpRole === 'barangay' && !finalBarangay) {
      setErrorMessage('Please select or specify your Barangay.');
      return;
    }

    // Call signUp which automatically logs the user in directly!
    const res = signUp({
      username: signUpUsername.trim(),
      password: signUpPassword.trim() || '12345',
      name: signUpName.trim(),
      email: signUpEmail.trim(),
      role: signUpRole,
      barangay: finalBarangay || 'Barangay Poblacion',
      position: signUpPosition.trim() || (signUpRole === 'admin' ? 'MDRRMO Officer' : 'Barangay Staff'),
      contactNumber: signUpContact.trim(),
    });

    if (!res.success) {
      setErrorMessage(res.message || 'Sign up failed.');
    } else {
      setSuccessMessage('Registration successful! Logging you directly into the dashboard...');
    }
  };

  const handleQuickLogin = (user: string, pass: string) => {
    setLoginIdentifier(user);
    setLoginPassword(pass);
    login(user, pass);
  };

  return (
    <div className="min-h-screen relative flex flex-col justify-center items-center p-4 overflow-hidden font-sans">
      {/* Vivid, Clear Lake Lakewood Landscape Background */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <img
          src="/assets/aistudio/image_9b65d8f0.png"
          alt="Lake Lakewood Landscape"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-slate-950/30 backdrop-blur-[0.5px]" />
      </div>

      <div className="relative z-10 w-full max-w-md my-auto">
        
        {/* Brand Lockup with ONLY the MDRRMO Shield Logo */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center mb-3">
            <img
              src="/assets/aistudio/image_9cbb8123.png"
              alt="MDRRMO Lakewood Badge"
              className="w-20 h-20 object-contain filter drop-shadow-2xl hover:scale-105 transition-transform"
            />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight drop-shadow-lg">
            Barangay<span className="text-emerald-400">Connect</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-100 font-semibold mt-1 drop-shadow-md">
            MDRRMO LAKEWOOD · Official Barangay Portal
          </p>
        </div>

        {/* Floating Glassmorphism Card Container */}
        <div className="bg-slate-950/60 border border-white/20 rounded-2xl shadow-2xl backdrop-blur-xl overflow-hidden">
          
          {/* Tabs */}
          <div className="grid grid-cols-2 p-1.5 bg-slate-950/80 border-b border-slate-800">
            <button
              onClick={() => {
                setMode('login');
                setErrorMessage('');
              }}
              className={`py-2 text-xs font-semibold rounded-lg transition-all ${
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
              className={`py-2 text-xs font-semibold rounded-lg transition-all ${
                mode === 'signup'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Register (Sign Up)
            </button>
          </div>

          <div className="p-6">
            {errorMessage && (
              <div className="mb-4 p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-medium flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {successMessage && (
              <div className="mb-4 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-medium flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{successMessage}</span>
              </div>
            )}

            {mode === 'login' ? (
              /* LOGIN FORM */
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Username or Email
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 absolute left-3 top-3 text-slate-500" />
                    <input
                      type="text"
                      value={loginIdentifier}
                      onChange={(e) => setLoginIdentifier(e.target.value)}
                      placeholder="e.g. MDRRMO LAKEWOOD or brgy_poblacion"
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-9 pr-3 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                      required
                    />
                  </div>
                  <p className="text-[10px] text-slate-500 mt-1">
                    Default Admin Username: <strong className="text-slate-400 font-mono">MDRRMO LAKEWOOD</strong>
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 absolute left-3 top-3 text-slate-500" />
                    <input
                      type="password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="•••••"
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-9 pr-3 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                      required
                    />
                  </div>
                  <p className="text-[10px] text-slate-500 mt-1">
                    Default Admin Password: <strong className="text-slate-400 font-mono">12345</strong>
                  </p>
                </div>

                <button
                  type="submit"
                  className="w-full mt-2 py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold shadow-md transition-colors flex items-center justify-center gap-2"
                >
                  <span>Sign In to Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                {/* MDRRMO Emergency Hotline */}
                <div className="p-3 rounded-lg bg-rose-950/30 border border-rose-800/50 flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-rose-600/20 border border-rose-500/40 flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4 text-rose-300" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-rose-300">
                      MDRRMO Lakewood Emergency Hotline
                    </p>
                    <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-0.5">
                      {hotlineNumbers.map((num) => (
                        <a
                          key={num}
                          href={`tel:${num.replace(/[^\d+]/g, '')}`}
                          className="text-sm font-bold font-mono text-white hover:text-rose-200 transition-colors"
                        >
                          {num}
                        </a>
                      ))}
                    </div>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      Need help signing in or reporting an emergency? Call us 24/7.
                    </p>
                  </div>
                </div>
              </form>
            ) : (
              /* SIGN UP FORM (Once finished, direct log in!) */
              <form onSubmit={handleSignUpSubmit} className="space-y-3.5">
                {/* Account Type */}
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Account Type
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setSignUpRole('barangay')}
                      className={`p-2.5 rounded-lg border text-left text-xs font-medium transition-colors flex items-center gap-2 ${
                        signUpRole === 'barangay'
                          ? 'border-emerald-500 bg-emerald-950/40 text-emerald-300'
                          : 'border-slate-800 bg-slate-950 text-slate-400'
                      }`}
                    >
                      <Building2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      <div>
                        <p className="font-semibold leading-tight">Barangay Staff</p>
                        <p className="text-[10px] text-slate-400">Barangay level</p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSignUpRole('admin')}
                      className={`p-2.5 rounded-lg border text-left text-xs font-medium transition-colors flex items-center gap-2 ${
                        signUpRole === 'admin'
                          ? 'border-amber-500 bg-amber-950/40 text-amber-300'
                          : 'border-slate-800 bg-slate-950 text-slate-400'
                      }`}
                    >
                      <Shield className="w-4 h-4 text-amber-400 shrink-0" />
                      <div>
                        <p className="font-semibold leading-tight">MDRRMO Admin</p>
                        <p className="text-[10px] text-slate-400">Lakewood LGU</p>
                      </div>
                    </button>
                  </div>
                </div>

                {/* Barangay Selection */}
                {signUpRole === 'barangay' && (
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Select Your Barangay
                    </label>
                    {!isCustomBarangay ? (
                      <div className="space-y-1">
                        <select
                          value={signUpBarangay}
                          onChange={(e) => setSignUpBarangay(e.target.value)}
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
                          className="text-[10px] text-emerald-400 hover:underline"
                        >
                          + Other barangay / type custom name
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-1">
                        <input
                          type="text"
                          value={customBarangay}
                          onChange={(e) => setCustomBarangay(e.target.value)}
                          placeholder="e.g. Barangay San Jose"
                          className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        />
                        <button
                          type="button"
                          onClick={() => setIsCustomBarangay(false)}
                          className="text-[10px] text-slate-400 hover:underline"
                        >
                          ← Select from standard list
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Username & Password */}
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Login Username <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="text"
                      value={signUpUsername}
                      onChange={(e) => setSignUpUsername(e.target.value)}
                      placeholder="e.g. brgy_sec"
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Password <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="password"
                      value={signUpPassword}
                      onChange={(e) => setSignUpPassword(e.target.value)}
                      placeholder="•••••"
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                      required
                    />
                  </div>
                </div>

                {/* Full Name & Designation */}
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Full Name <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="text"
                      value={signUpName}
                      onChange={(e) => setSignUpName(e.target.value)}
                      placeholder="e.g. Juan Santos"
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Position / Title
                    </label>
                    <input
                      type="text"
                      value={signUpPosition}
                      onChange={(e) => setSignUpPosition(e.target.value)}
                      placeholder="e.g. Brgy. Secretary"
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    />
                  </div>
                </div>

                {/* Email & Contact */}
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Email Address <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="email"
                      value={signUpEmail}
                      onChange={(e) => setSignUpEmail(e.target.value)}
                      placeholder="user@lakewood.gov.ph"
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Mobile Number
                    </label>
                    <input
                      type="text"
                      value={signUpContact}
                      onChange={(e) => setSignUpContact(e.target.value)}
                      placeholder="0917-000-0000"
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full mt-2 py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold shadow-md transition-colors flex items-center justify-center gap-2"
                >
                  <span>Complete Sign Up & Enter Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}

            {/* Quick 1-Click Login Helper */}
            <div className="mt-5 pt-4 border-t border-slate-800">
              <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium mb-2.5">
                <Layers className="w-3.5 h-3.5 text-amber-400" />
                <span>Quick 1-Click Access:</span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleQuickLogin('MDRRMO LAKEWOOD', '12345')}
                  className="p-2 rounded-lg bg-amber-950/30 hover:bg-amber-900/50 border border-amber-800/60 text-left transition-colors"
                >
                  <p className="text-[11px] font-bold text-amber-300">
                    MDRRMO LAKEWOOD
                  </p>
                  <p className="text-[10px] text-slate-400">Password: 12345</p>
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickLogin('brgy_poblacion', '12345')}
                  className="p-2 rounded-lg bg-emerald-950/30 hover:bg-emerald-900/50 border border-emerald-800/60 text-left transition-colors"
                >
                  <p className="text-[11px] font-bold text-emerald-300">
                    Barangay Poblacion
                  </p>
                  <p className="text-[10px] text-slate-400">Password: 12345</p>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-[11px] text-slate-500 mt-4">
          Republic of the Philippines · Local Government Unit of Lakewood
        </p>
      </div>
    </div>
  );
};
