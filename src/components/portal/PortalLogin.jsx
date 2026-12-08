import React, { useState, useRef } from 'react';
import { ArrowLeft, ArrowRight, Eye, EyeOff, Loader2, AlertCircle } from 'lucide-react';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validateIdentifier = (value) => {
  const trimmed = (value || '').trim();
  if (!trimmed) return 'Please enter your Admission Number, Staff ID, or Email.';
  if (trimmed.includes('@') && !EMAIL_REGEX.test(trimmed)) {
    return 'Please enter a valid email address.';
  }
  return '';
};

const validatePassword = (value) => {
  const trimmed = (value || '').trim();
  if (!trimmed) return 'Please enter your password or access PIN.';
  if (trimmed.length < 4) return 'Password / PIN must be at least 4 characters.';
  return '';
};

export default function PortalLogin({
  identifier,
  password,
  onIdentifierChange,
  onPasswordChange,
  onSubmit,
  isLoggingIn,
  loginError,
  onNavigateHome,
}) {
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({ identifier: '', password: '' });
  const [touched, setTouched] = useState({ identifier: false, password: false });
  const identifierRef = useRef(null);
  const passwordRef = useRef(null);

  const handleIdentifierChange = (val) => {
    onIdentifierChange(val);
    if (touched.identifier || fieldErrors.identifier) {
      setFieldErrors((prev) => ({ ...prev, identifier: validateIdentifier(val) }));
    }
  };

  const handlePasswordChange = (val) => {
    onPasswordChange(val);
    if (touched.password || fieldErrors.password) {
      setFieldErrors((prev) => ({ ...prev, password: validatePassword(val) }));
    }
  };

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    if (field === 'identifier') {
      setFieldErrors((prev) => ({ ...prev, identifier: validateIdentifier(identifier) }));
    } else if (field === 'password') {
      setFieldErrors((prev) => ({ ...prev, password: validatePassword(password) }));
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    const idErr = validateIdentifier(identifier);
    const pwdErr = validatePassword(password);

    setTouched({ identifier: true, password: true });
    setFieldErrors({ identifier: idErr, password: pwdErr });

    if (idErr) {
      identifierRef.current?.focus();
      return;
    }
    if (pwdErr) {
      passwordRef.current?.focus();
      return;
    }

    onSubmit(e);
  };

  const hasIdError = Boolean(fieldErrors.identifier);
  const hasPwdError = Boolean(fieldErrors.password);

  return (
    <div className="min-h-screen bg-[#06452C] flex flex-col justify-between relative overflow-hidden font-sans text-white">
      {/* Subtle campus texture */}
      <div
        className="absolute inset-0 bg-cover bg-center opacity-[0.07] mix-blend-luminosity pointer-events-none"
        style={{ backgroundImage: `url('/nigerian-students.jpg')` }}
      />

      {/* Minimal Header */}
      <header className="relative z-10 max-w-6xl w-full mx-auto px-4 sm:px-8 pt-[max(env(safe-area-inset-top),0.875rem)] pb-3 flex justify-between items-center gap-2">
        <button
          type="button"
          onClick={onNavigateHome}
          className="flex items-center gap-2.5 text-left focus:outline-none group cursor-pointer min-w-0"
        >
          <div className="w-8 h-8 sm:w-9 sm:h-9 bg-white rounded-xl p-1.5 flex items-center justify-center flex-shrink-0">
            <img src="/school-logo.png" alt="New State High School" className="w-full h-full object-contain" />
          </div>
          <div className="min-w-0">
            <div className="font-bold text-[14px] sm:text-[15px] tracking-tight text-white leading-tight truncate">
              New State High School
            </div>
            <div className="text-[11px] sm:text-[12px] text-white/65 leading-tight truncate">
              School Management Portal
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={onNavigateHome}
          className="px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-[12px] sm:text-[13px] font-bold text-white/90 bg-white/10 hover:bg-white/15 transition-colors flex items-center gap-1.5 cursor-pointer flex-shrink-0"
        >
          <ArrowLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          <span className="hidden sm:inline">Main Website</span>
          <span className="sm:hidden">Home</span>
        </button>
      </header>

      {/* Single-Page Unified Sign-In Card */}
      <main className="relative z-10 flex-grow flex items-center justify-center px-3.5 sm:px-4 py-4 sm:py-8">
        <div className="w-full max-w-[420px] bg-white rounded-2xl p-5 sm:p-8 text-[#18221D] shadow-xl">
          <div className="mb-5 sm:mb-7">
            <h1 className="text-[20px] sm:text-[22px] font-bold tracking-tight text-[#18221D]">
              Sign in to Portal
            </h1>
            <p className="text-[13px] text-[#5C6963] mt-1">
              Enter your Admission Number, Staff ID, or Email. You will be routed to your workspace automatically.
            </p>
          </div>

          {loginError && (
            <div
              role="alert"
              className="mb-5 px-3.5 py-3 rounded-xl bg-red-50 border border-red-200/80 text-[13px] text-red-700 flex items-start gap-2.5"
            >
              <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleFormSubmit} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="portal-identifier"
                className="block text-[13px] font-bold text-[#18221D] mb-1.5"
              >
                ID or Email
              </label>
              <input
                ref={identifierRef}
                id="portal-identifier"
                type="text"
                autoComplete="username"
                autoFocus
                aria-invalid={hasIdError}
                aria-describedby={hasIdError ? 'portal-identifier-error' : undefined}
                placeholder="e.g. NSHS/2026/001, TCH/PHYS/042, or email"
                value={identifier}
                onChange={(e) => handleIdentifierChange(e.target.value)}
                onBlur={() => handleBlur('identifier')}
                className={`w-full h-11 px-3.5 rounded-xl border text-[14px] text-[#18221D] placeholder:text-[#8A9791] focus:outline-none focus:ring-2 transition-colors ${
                  hasIdError
                    ? 'border-red-400 bg-red-50/40 focus:bg-white focus:border-red-500 focus:ring-red-500/15'
                    : 'border-[#D4DDD8] bg-[#F8FAF9] focus:bg-white focus:border-[#06452C] focus:ring-[#06452C]/15'
                }`}
              />
              {hasIdError && (
                <p
                  id="portal-identifier-error"
                  role="alert"
                  className="mt-1.5 text-[12px] text-red-600 flex items-center gap-1.5"
                >
                  <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                  <span>{fieldErrors.identifier}</span>
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="portal-password"
                className="block text-[13px] font-bold text-[#18221D] mb-1.5"
              >
                Password / Access PIN
              </label>
              <div className="relative">
                <input
                  ref={passwordRef}
                  id="portal-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  aria-invalid={hasPwdError}
                  aria-describedby={hasPwdError ? 'portal-password-error' : undefined}
                  placeholder="Enter your password or PIN"
                  value={password}
                  onChange={(e) => handlePasswordChange(e.target.value)}
                  onBlur={() => handleBlur('password')}
                  className={`w-full h-11 pl-3.5 pr-11 rounded-xl border text-[14px] text-[#18221D] placeholder:text-[#8A9791] focus:outline-none focus:ring-2 transition-colors ${
                    hasPwdError
                      ? 'border-red-400 bg-red-50/40 focus:bg-white focus:border-red-500 focus:ring-red-500/15'
                      : 'border-[#D4DDD8] bg-[#F8FAF9] focus:bg-white focus:border-[#06452C] focus:ring-[#06452C]/15'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-0 px-3.5 flex items-center text-[#5C6963] hover:text-[#06452C] transition-colors cursor-pointer"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {hasPwdError && (
                <p
                  id="portal-password-error"
                  role="alert"
                  className="mt-1.5 text-[12px] text-red-600 flex items-center gap-1.5"
                >
                  <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                  <span>{fieldErrors.password}</span>
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoggingIn}
              className="w-full h-11 mt-2 rounded-xl bg-[#06452C] hover:bg-[#0B5D3B] text-white font-bold text-[14px] transition-colors flex items-center justify-center gap-2 disabled:opacity-65 disabled:cursor-not-allowed cursor-pointer"
            >
              {isLoggingIn ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-[#EDF1EF] flex items-center justify-between text-[13px] text-[#5C6963]">
            <span>Support: 0813 400 0644</span>
            <span>Lagos, Nigeria</span>
          </div>
        </div>
      </main>

      {/* Minimal Footer */}
      <footer className="relative z-10 max-w-6xl w-full mx-auto px-5 sm:px-8 py-4 flex flex-col sm:flex-row justify-between items-center text-[12px] text-white/60 gap-1">
        <span>© 2026 New State High School · Domine Dirige Nos</span>
        <span>Student · Faculty · Bursary · Administration</span>
      </footer>
    </div>
  );
}
