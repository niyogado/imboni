
import React, { useEffect, useState } from 'react';
import {
  NavLink,
  Outlet,
  useLocation,
} from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

import {
  GraduationCap,
  LayoutDashboard,
  ClipboardList,
  CalendarCheck,
  ShieldCheck,
  FileText,
  ChartNoAxesCombined,
  Menu,
  X,
  ChevronRight,
  RefreshCw,
  LogOut,
  Clock,
} from 'lucide-react';

interface NavigationItem {
  label: string;
  path: string;
  icon: React.ElementType;
}

interface NavigationSection {
  title: string;
  items: NavigationItem[];
}

const navigationSections: NavigationSection[] = [
  {
    title: 'MAIN WORKSPACE',
    items: [
      {
        label: 'Overview',
        path: '/headmaster/overview',
        icon: LayoutDashboard,
      },
      {
        label: 'Students',
        path: '/headmaster/students',
        icon: GraduationCap,
      },
    ],
  },
  {
    title: 'SCHOOL OPERATIONS',
    items: [
      {
        label: 'General Permissions',
        path: '/headmaster/permissions',
        icon: ClipboardList,
      },
      {
        label: 'Attendance',
        path: '/headmaster/attendance',
        icon: CalendarCheck,
      },
      {
        label: 'Discipline Supervision',
        path: '/headmaster/discipline',
        icon: ShieldCheck,
      },
    ],
  },
  {
    title: 'ACADEMIC SUPERVISION',
    items: [
      {
        label: 'Reports',
        path: '/headmaster/reports',
        icon: ChartNoAxesCombined,
      },
    ],
  },
  {
    title: 'COMMUNICATION',
    items: [
      {
        label: 'Documents & Letters',
        path: '/headmaster/documents',
        icon: FileText,
      },
    ],
  },
];

const getPageTitle = (pathname: string): string => {
  const items = navigationSections.flatMap(
    (section) => section.items
  );

  const match = [...items]
    .sort((a, b) => b.path.length - a.path.length)
    .find(
      (item) =>
        pathname === item.path ||
        pathname.startsWith(`${item.path}/`)
    );

  return match?.label ?? 'Headmaster Workspace';
};

const HeadmasterLayout: React.FC = () => {
  const {
    user,
    isLoading,
    isInitializing,
    logout,
  } = useAuth();

  const location = useLocation();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const pageTitle = getPageTitle(location.pathname);

  const fullName =
    [user?.firstName, user?.lastName]
      .filter(Boolean)
      .join(' ') || 'Headmaster';

  const initials = fullName
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part.charAt(0))
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  };

  // Close mobile navigation after route changes.
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  // Release the refresh loading state after navigation/reload.
  useEffect(() => {
    setRefreshing(false);
  }, [location.key]);

  const handleRefresh = () => {
    if (refreshing) return;

    setRefreshing(true);

    // Refresh the current page using React Router.
    window.location.reload();
  };

  if (isInitializing || isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-orange-100 border-t-orange-600" />
          <p className="mt-4 text-sm font-medium text-slate-600">
            Loading Headmaster workspace...
          </p>
        </div>
      </div>
    );
  }

  if (user?.isPending) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-orange-100 text-orange-600">
            <Clock size={28} />
          </div>

          <h2 className="mt-5 text-xl font-bold text-slate-900">
            Account awaiting approval
          </h2>

          <p className="mt-3 text-sm leading-6 text-slate-500">
            Your account is awaiting Administrator approval.
            You will be able to access the Headmaster workspace
            once your account has been approved.
          </p>

          <button
            type="button"
            onClick={logout}
            className="mt-6 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Sign out
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f5f6f8] text-slate-900">

      {/* Mobile backdrop */}
      {mobileMenuOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={closeMobileMenu}
          className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-50 flex w-[260px]
          flex-col bg-[#111827] text-white shadow-xl
          transition-transform duration-300
          ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:translate-x-0
        `}
      >

        {/* Brand */}
        <div className="flex h-20 shrink-0 items-center gap-3 border-b border-white/10 px-6">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-500 text-2xl font-black">
            i
          </div>

          <div>
            <h1 className="text-xl font-bold tracking-wide">
              iMBONi
            </h1>
            <p className="text-xs text-slate-400">
              School Management System
            </p>
          </div>

          <button
            type="button"
            onClick={closeMobileMenu}
            aria-label="Close sidebar"
            className="ml-auto rounded-lg p-2 text-slate-400 hover:bg-white/10 lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        {/* Headmaster identity */}
        <div className="mx-4 mt-5 rounded-xl border border-white/10 bg-white/5 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-orange-500 font-bold text-white">
              {initials}
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">
                {fullName}
              </p>

              <p className="mt-1 text-xs text-slate-400">
                Headmaster
              </p>
            </div>
          </div>

          <div className="mt-3 flex items-center gap-2 text-xs text-emerald-400">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            School leadership
          </div>
        </div>

        {/* Navigation */}
        <nav
          aria-label="Headmaster navigation"
          className="mt-6 flex-1 space-y-6 overflow-y-auto px-4 pb-6"
        >
          {navigationSections.map((section) => (
            <div key={section.title}>
              <p className="mb-2 px-3 text-[10px] font-bold tracking-[0.18em] text-slate-500">
                {section.title}
              </p>

              <div className="space-y-1">
                {section.items.map((item) => {
                  const Icon = item.icon;

                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      end
                      onClick={closeMobileMenu}
                      className={({ isActive }) =>
                        `group flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                          isActive
                            ? 'bg-orange-500 text-white shadow-lg shadow-orange-950/20'
                            : 'text-slate-400 hover:bg-white/10 hover:text-white'
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <Icon
                            size={18}
                            strokeWidth={1.8}
                          />

                          <span className="flex-1">
                            {item.label}
                          </span>

                          <ChevronRight
                            size={15}
                            className={`transition ${
                              isActive
                                ? 'opacity-100'
                                : 'opacity-0 group-hover:opacity-70'
                            }`}
                          />
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Sidebar footer */}
        <div className="shrink-0 border-t border-white/10 p-4">
          <div className="rounded-xl bg-white/5 p-4">
            <div className="flex items-center gap-2">
              <ShieldCheck
                size={17}
                className="text-orange-400"
              />

              <p className="text-sm font-semibold">
                Headmaster Workspace
              </p>
            </div>

            <p className="mt-2 text-xs leading-5 text-slate-400">
              School operations, student welfare and academic
              supervision.
            </p>
          </div>

          <button
            type="button"
            onClick={logout}
            className="mt-3 flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-slate-400 transition hover:bg-red-500/10 hover:text-red-400"
          >
            <LogOut size={18} />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main workspace */}
      <div className="min-h-screen lg:pl-[260px]">

        {/* Header */}
        <header className="sticky top-0 z-30 flex min-h-20 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 py-4 shadow-sm backdrop-blur sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation"
              aria-expanded={mobileMenuOpen}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              <Menu size={21} />
            </button>

            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-slate-500">
                iMBONi / Headmaster
              </p>

              <h2 className="mt-1 truncate text-lg font-bold text-slate-900 sm:text-xl">
                {pageTitle}
              </h2>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <button
              type="button"
              onClick={handleRefresh}
              disabled={refreshing}
              title="Refresh workspace"
              className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={refreshing ? 'animate-spin' : ''}
              />

              <span className="hidden sm:inline">
                Refresh
              </span>
            </button>

            <div
              className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-100 font-bold text-orange-700"
              title={fullName}
            >
              {initials}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="mx-auto min-h-[calc(100vh-160px)] w-full max-w-[1600px] p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>

        {/* Footer */}
        <footer className="border-t border-slate-200 bg-white px-6 py-4">
          <p className="text-center text-xs text-slate-400">
            © {new Date().getFullYear()} iMBONi School Management System.
            All rights reserved.
          </p>
        </footer>
      </div>
    </div>
  );
};

export default HeadmasterLayout;
