import React, { useState, useEffect } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import {
  GraduationCap,
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Users,
  BookOpen,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const AuthPage: React.FC = () => {
  // Ensure `register` is exported from your AuthContext
  const { login, register, user, isLoading } = useAuth();
  const location = useLocation();
  const isRegister = location.pathname === '/register';

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  // Clear errors and passwords when switching between /login and /register
  useEffect(() => {
    setError(null);
    setPassword('');
    setConfirmPassword('');
  }, [isRegister]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (isRegister) {
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }

      try {
        // Adjust arguments to match your AuthContext's register signature
        await register(fullName.trim(), email.trim(), password);
      } catch (err: unknown) {
        const message =
          err instanceof Error
            ? err.message
            : 'Registration failed. Please try again.';
        setError(message);
      }
    } else {
      try {
        await login(email.trim(), password);
      } catch (err: unknown) {
        const message =
          err instanceof Error
            ? err.message
            : 'Login failed. Please check your credentials.';
        setError(message);
      }
    }
  };

  if (user) {
    return <Navigate to="/home" replace />;
  }

  return (
    <main className="min-h-screen bg-slate-50 flex flex-col">
      {/* Navbar */}
      <header className="w-full bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 h-20 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-200">
              <GraduationCap className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                iMBON<span className="text-blue-600">i</span>
              </h1>
              <p className="text-[10px] uppercase tracking-[2px] text-slate-400 font-semibold">
                Smart School Management
              </p>
            </div>
          </Link>

          <Link
            to="/"
            className="text-sm font-semibold text-slate-600 hover:text-blue-600 transition-colors"
          >
            Back to website
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <section className="flex-1 flex items-center justify-center px-5 py-12">
        <div className="w-full max-w-6xl grid lg:grid-cols-2 bg-white rounded-3xl overflow-hidden shadow-xl shadow-slate-200/70 border border-slate-100">
          {/* Left Panel */}
          <div className="hidden lg:flex relative flex-col justify-between p-12 bg-gradient-to-br from-blue-700 via-blue-800 to-slate-950 text-white overflow-hidden">
            <div className="absolute -top-24 -right-24 w-80 h-80 bg-blue-400/20 rounded-full blur-3xl" />
            <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-cyan-400/20 rounded-full blur-3xl" />

            <div className="relative z-10">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/20 text-blue-100 text-xs font-semibold">
                <ShieldCheck className="w-4 h-4" />
                Secure School Platform
              </div>

              <h2 className="text-4xl xl:text-5xl font-extrabold leading-tight mt-10">
                Connecting
                <span className="block text-blue-300">Schools & Parents</span>
                for a Better Future.
              </h2>

              <p className="text-blue-100/80 leading-7 mt-6 max-w-md">
                Access academic performance, attendance, student conduct,
                permissions, and important school updates in one place.
              </p>
            </div>

            <div className="relative z-10 space-y-4 mt-12">
              <div className="flex items-center gap-4 bg-white/10 border border-white/10 rounded-2xl p-4 backdrop-blur-sm">
                <div className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center">
                  <Users className="w-6 h-6 text-blue-200" />
                </div>
                <div>
                  <h3 className="font-semibold">Connected Community</h3>
                  <p className="text-sm text-blue-100/70">
                    Schools and families working together.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 bg-white/10 border border-white/10 rounded-2xl p-4 backdrop-blur-sm">
                <div className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center">
                  <BookOpen className="w-6 h-6 text-blue-200" />
                </div>
                <div>
                  <h3 className="font-semibold">Student Progress</h3>
                  <p className="text-sm text-blue-100/70">
                    Stay informed about every important milestone.
                  </p>
                </div>
              </div>
            </div>

            <p className="relative z-10 text-xs text-blue-200/60 mt-10">
              © {new Date().getFullYear()} iMBONi. All rights reserved.
            </p>
          </div>

          {/* Right Panel - Auth Form */}
          <div className="flex items-center justify-center p-7 sm:p-12 lg:p-14">
            <div className="w-full max-w-md">
              <div className="mb-9">
                <div className="lg:hidden w-14 h-14 rounded-2xl bg-blue-600 flex items-center justify-center mb-7 shadow-lg shadow-blue-200">
                  <GraduationCap className="w-8 h-8 text-white" />
                </div>

                <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-blue-600 mb-4">
                  <span className="w-7 h-[2px] bg-blue-600" />
                  {isRegister ? 'Get Started' : 'Welcome Back'}
                </span>

                <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                  {isRegister ? 'Create an account' : 'Sign in to iMBONi'}
                </h2>

                <p className="text-slate-500 mt-3 leading-6">
                  {isRegister
                    ? 'Register your details to connect with your school.'
                    : 'Enter your account details to access your school dashboard.'}
                </p>
              </div>

              {error && (
                <div
                  role="alert"
                  className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Full Name (Register only) */}
                {isRegister && (
                  <div>
                    <label
                      htmlFor="fullName"
                      className="block text-sm font-semibold text-slate-700 mb-2"
                    >
                      Full Name
                    </label>

                    <div className="relative">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                      <input
                        type="text"
                        id="fullName"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Enter your full name"
                        autoComplete="name"
                        required
                        className="w-full h-14 pl-12 pr-4 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 placeholder:text-slate-400 outline-none transition-all focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
                      />
                    </div>
                  </div>
                )}

                {/* Email */}
                <div>
                  <label
                    htmlFor="email"
                    className="block text-sm font-semibold text-slate-700 mb-2"
                  >
                    Email Address
                  </label>

                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <input
                      type="email"
                      id="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your email address"
                      autoComplete="email"
                      required
                      className="w-full h-14 pl-12 pr-4 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 placeholder:text-slate-400 outline-none transition-all focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label
                      htmlFor="password"
                      className="text-sm font-semibold text-slate-700"
                    >
                      Password
                    </label>
                  </div>

                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />

                    <input
                      type={showPassword ? 'text' : 'password'}
                      id="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={
                        isRegister
                          ? 'Create a strong password'
                          : 'Enter your password'
                      }
                      autoComplete={
                        isRegister ? 'new-password' : 'current-password'
                      }
                      required
                      className="w-full h-14 pl-12 pr-12 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 placeholder:text-slate-400 outline-none transition-all focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={
                        showPassword ? 'Hide password' : 'Show password'
                      }
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-600 transition-colors"
                    >
                      {showPassword ? (
                        <EyeOff className="w-5 h-5" />
                      ) : (
                        <Eye className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Confirm Password (Register only) */}
                {isRegister && (
                  <div>
                    <label
                      htmlFor="confirmPassword"
                      className="block text-sm font-semibold text-slate-700 mb-2"
                    >
                      Confirm Password
                    </label>

                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        id="confirmPassword"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter your password"
                        autoComplete="new-password"
                        required
                        className="w-full h-14 pl-12 pr-4 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 placeholder:text-slate-400 outline-none transition-all focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
                      />
                    </div>
                  </div>
                )}

                {/* Submit */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full h-14 flex items-center justify-center gap-3 rounded-xl bg-blue-600 text-white font-bold shadow-lg shadow-blue-200 hover:bg-blue-700 hover:shadow-blue-300 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {isLoading
                    ? isRegister
                      ? 'Creating account...'
                      : 'Signing in...'
                    : isRegister
                    ? 'Create Account'
                    : 'Sign In'}
                  {!isLoading && <ArrowRight className="w-5 h-5" />}
                </button>
              </form>

              {/* Toggle Link between /login and /register */}
              <p className="text-center text-sm text-slate-600 mt-6">
                {isRegister ? (
                  <>
                    Already have an account?{' '}
                    <Link
                      to="/login"
                      className="font-semibold text-blue-600 hover:text-blue-700 transition-colors"
                    >
                      Sign in
                    </Link>
                  </>
                ) : (
                  <>
                    Don&apos;t have an account?{' '}
                    <Link
                      to="/register"
                      className="font-semibold text-blue-600 hover:text-blue-700 transition-colors"
                    >
                      Create an account
                    </Link>
                  </>
                )}
              </p>

              <div className="flex items-center gap-3 my-8">
                <div className="flex-1 h-px bg-slate-100" />
                <span className="text-xs text-slate-400 font-medium">
                  SECURE ACCESS
                </span>
                <div className="flex-1 h-px bg-slate-100" />
              </div>

              <div className="flex items-center justify-center gap-2 text-sm text-slate-500">
                <ShieldCheck className="w-4 h-4 text-emerald-500" />
                Your school information is protected.
              </div>

              <p className="text-center text-xs text-slate-400 mt-10">
                © {new Date().getFullYear()} iMBONi Smart School Management
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};

export default AuthPage;