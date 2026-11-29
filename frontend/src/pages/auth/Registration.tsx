
import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { GraduationCap } from 'lucide-react';

type RegistrationRole =
  | 'PARENT'
  | 'TEACHER'
  | 'DISCIPLINE_STAFF'
  | 'HEADMASTER';

interface RegistrationForm {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  role: RegistrationRole;
}

const RegistrationPage: React.FC = () => {
  const navigate = useNavigate();
  const { register, user, isInitializing } = useAuth();

  const [form, setForm] = useState<RegistrationForm>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    role: 'PARENT',
  });

  const [submitting, setSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showError, setShowError] = useState('');

  const updateField = (
    field: keyof RegistrationForm,
    value: string
  ) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setShowError('');

    if (form.password !== form.confirmPassword) {
      setShowError('Passwords do not match.');
      return;
    }

    if (form.password.length < 6) {
      setShowError('Password must contain at least 6 characters.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setShowError('Please enter a valid email address.');
      return;
    }

    if (!form.phone.trim()) {
      setShowError('Phone number is required.');
      return;
    }

    setSubmitting(true);

    try {
      const result = await register({
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
        confirmPassword: form.confirmPassword,
        role: form.role,
      });

      if (result.success) {
        setShowSuccess(true);

        setTimeout(() => {
          navigate('/login', { replace: true });
        }, 2500);
      } else {
        setShowError(
          result.message || 'Registration failed. Please try again.'
        );
      }
    } catch (error: unknown) {
      setShowError(
        error instanceof Error
          ? error.message
          : 'Registration failed. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (isInitializing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  if (user) {
    const dashboardRoutes: Record<string, string> = {
      ADMINISTRATOR: '/admin',
      HEADMASTER: '/headmaster',
      TEACHER: '/teacher',
      DISCIPLINE_STAFF: '/discipline',
      PARENT: '/parent',
    };

    return (
      <Navigate
        to={dashboardRoutes[user.role] || '/'}
        replace
      />
    );
  }

  const roles: { value: RegistrationRole; label: string }[] = [
    { value: 'PARENT', label: 'Parent' },
    { value: 'TEACHER', label: 'Teacher' },
    { value: 'DISCIPLINE_STAFF', label: 'Discipline Staff' },
    { value: 'HEADMASTER', label: 'Headmaster' },
  ];

  const inputClass =
    'w-full rounded-xl border border-slate-200 bg-slate-50 py-3 px-4 text-slate-800 placeholder:text-slate-400 outline-none transition-all focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100 disabled:opacity-60';

  return (
    <main className="min-h-screen bg-slate-50 flex flex-col">

      {/* Navigation */}
      <nav className="border-b border-slate-100 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">

            <Link to="/" className="flex items-center gap-2">
              <div className="w-9 h-9 bg-blue-600 rounded-lg flex items-center justify-center text-white shadow-lg">
                <GraduationCap className="w-6 h-6" />
              </div>
              <span className="text-xl font-bold text-gray-900">
                iMBONi
              </span>
            </Link>

            <div className="hidden md:flex items-center gap-8">
              <Link to="/" className="text-sm text-gray-600 hover:text-blue-600">
                Home
              </Link>
              <Link to="/about" className="text-sm text-gray-600 hover:text-blue-600">
                About
              </Link>
              <Link to="/features" className="text-sm text-gray-600 hover:text-blue-600">
                Features
              </Link>
              <Link to="/contact" className="text-sm text-gray-600 hover:text-blue-600">
                Contact
              </Link>
            </div>

            <Link
              to="/login"
              className="text-sm font-medium text-blue-600 hover:text-blue-700"
            >
              Sign In
            </Link>

          </div>
        </div>
      </nav>

      {/* Registration Form */}
      <div className="flex-1 flex items-center justify-center px-4 py-12">

        <div className="w-full max-w-lg bg-white rounded-3xl shadow-lg border border-slate-100 p-8">

          <div className="text-center mb-8">
            <div className="mx-auto w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-4">
              <GraduationCap size={30} />
            </div>

            <h1 className="text-2xl font-extrabold text-slate-900">
              Create Your Account
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Join the iMBONi community. Complete the form below to request an account.
            </p>
          </div>

          {showSuccess ? (
            <div className="p-5 rounded-xl bg-emerald-50 border border-emerald-200 text-center">
              <div className="text-emerald-700 font-semibold text-lg">
                Registration Successful!
              </div>

              <p className="mt-2 text-sm text-emerald-700">
                Your account has been submitted and is awaiting administrator approval.
                You will be redirected to the login page shortly.
              </p>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="space-y-5">

              {/* Role Selection */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-3">
                  Requested Account Role
                </label>

                <div className="grid grid-cols-2 gap-3">
                  {roles.map((role) => (
                    <button
                      key={role.value}
                      type="button"
                      disabled={submitting}
                      onClick={() => updateField('role', role.value)}
                      aria-pressed={form.role === role.value}
                      className={`rounded-xl border p-3 text-sm font-medium transition-all ${
                        form.role === role.value
                          ? 'border-blue-600 bg-blue-50 text-blue-700 ring-2 ring-blue-100'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-blue-300'
                      }`}
                    >
                      {role.label}
                      {form.role === role.value && (
                        <span className="ml-2 text-blue-600">✓</span>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* First Name */}
              <div>
                <label htmlFor="firstName" className="block text-sm font-medium text-slate-700 mb-1">
                  First Name
                </label>

                <input
                  id="firstName"
                  type="text"
                  value={form.firstName}
                  onChange={(e) => updateField('firstName', e.target.value)}
                  className={inputClass}
                  placeholder="Enter your first name"
                  autoComplete="given-name"
                  required
                  disabled={submitting}
                />
              </div>

              {/* Last Name */}
              <div>
                <label htmlFor="lastName" className="block text-sm font-medium text-slate-700 mb-1">
                  Last Name
                </label>

                <input
                  id="lastName"
                  type="text"
                  value={form.lastName}
                  onChange={(e) => updateField('lastName', e.target.value)}
                  className={inputClass}
                  placeholder="Enter your last name"
                  autoComplete="family-name"
                  required
                  disabled={submitting}
                />
              </div>

              {/* Email */}
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1">
                  Email Address
                </label>

                <input
                  id="email"
                  type="email"
                  value={form.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  className={inputClass}
                  placeholder="Enter your email"
                  autoComplete="email"
                  required
                  disabled={submitting}
                />
              </div>

              {/* Phone */}
              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-slate-700 mb-1">
                  Phone Number
                </label>

                <input
                  id="phone"
                  type="tel"
                  value={form.phone}
                  onChange={(e) => updateField('phone', e.target.value)}
                  className={inputClass}
                  placeholder="Enter your phone number"
                  autoComplete="tel"
                  required
                  disabled={submitting}
                />
              </div>

              {/* Password */}
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-1">
                  Password
                </label>

                <input
                  id="password"
                  type="password"
                  value={form.password}
                  onChange={(e) => updateField('password', e.target.value)}
                  className={inputClass}
                  placeholder="Enter your password"
                  autoComplete="new-password"
                  minLength={6}
                  required
                  disabled={submitting}
                />
              </div>

              {/* Confirm Password */}
              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-slate-700 mb-1">
                  Confirm Password
                </label>

                <input
                  id="confirmPassword"
                  type="password"
                  value={form.confirmPassword}
                  onChange={(e) => updateField('confirmPassword', e.target.value)}
                  className={inputClass}
                  placeholder="Confirm your password"
                  autoComplete="new-password"
                  minLength={6}
                  required
                  disabled={submitting}
                />
              </div>

              {/* Error Message */}
              {showError && (
                <div
                  role="alert"
                  className="p-4 rounded-xl border border-red-200 bg-red-50 text-sm text-red-700"
                >
                  {showError}
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-blue-600 text-white font-semibold py-3 hover:bg-blue-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <>
                    <span className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Creating Account...
                  </>
                ) : (
                  'Create Account'
                )}
              </button>

              <p className="text-xs text-center text-slate-500 leading-relaxed">
                All public registrations require administrator approval.
                Administrator accounts cannot be created through public registration.
              </p>

            </form>
          )}

          <div className="mt-6 text-center text-sm text-slate-500">
            Already have an account?{' '}
            <Link to="/login" className="text-blue-600 font-semibold hover:underline">
              Sign in
            </Link>
          </div>

        </div>
      </div>
    </main>
  );
};

export default RegistrationPage;
