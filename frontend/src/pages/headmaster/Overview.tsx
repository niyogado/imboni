
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertCircle,
  GraduationCap,
  RefreshCw,
  Users,
  UserCheck,
  UserX,
  CalendarDays,
  ArrowUpRight,
  ShieldCheck,
} from 'lucide-react';

import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';

interface Student {
  id: number;
  studentNumber: string;
  firstName: string;
  lastName: string;
  admissionDate?: string;
  isActive?: boolean;
  class?: {
    id: number;
    name: string;
    level?: string;
  } | null;
}

interface StaffUser {
  id: number;
  firstName: string;
  lastName: string;
  email?: string;
  isActive?: boolean;
  role?: {
    id?: number;
    name: string;
  } | null;
}

interface DashboardData {
  students: Student[];
  staff: StaffUser[];
}

const HeadmasterOverview: React.FC = () => {
  const { user } = useAuth();

  const [students, setStudents] = useState<Student[]>([]);
  const [staff, setStaff] = useState<StaffUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const loadData = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setErrors([]);

    try {
      const results = await Promise.allSettled([
        api.get<Student[]>('/students'),
        api.get<StaffUser[]>('/users'),
      ]);

      const failures: string[] = [];

      const studentResult = results[0];
      const staffResult = results[1];

      if (studentResult.status === 'fulfilled') {
        const data = studentResult.value.data;
        setStudents(Array.isArray(data) ? data : []);
      } else {
        console.error('Failed to load students:', studentResult.reason);
        failures.push('Student records could not be loaded.');
      }

      if (staffResult.status === 'fulfilled') {
        const data = staffResult.value.data;
        setStaff(Array.isArray(data) ? data : []);
      } else {
        console.error('Failed to load staff:', staffResult.reason);
        failures.push('Staff records could not be loaded.');
      }

      setErrors(failures);
      setLastUpdated(new Date());
    } catch (error) {
      console.error('Dashboard loading error:', error);
      setErrors(['Unable to load dashboard information. Please try again.']);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const statistics = useMemo(() => {
    const activeStudents = students.filter(
      (student) => student.isActive === true
    ).length;

    const inactiveStudents = students.filter(
      (student) => student.isActive === false
    ).length;

    const activeStaff = staff.filter(
      (member) => member.isActive === true
    ).length;

    const inactiveStaff = staff.filter(
      (member) => member.isActive === false
    ).length;

    return {
      totalStudents: students.length,
      activeStudents,
      inactiveStudents,
      totalStaff: staff.length,
      activeStaff,
      inactiveStaff,
    };
  }, [students, staff]);

  const recentStudents = useMemo(() => {
    return [...students]
      .sort((a, b) => {
        const dateA = a.admissionDate
          ? new Date(a.admissionDate).getTime()
          : 0;

        const dateB = b.admissionDate
          ? new Date(b.admissionDate).getTime()
          : 0;

        return dateB - dateA;
      })
      .slice(0, 5);
  }, [students]);

  const formatDate = (date?: string) => {
    if (!date) return 'Not available';

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return 'Not available';
    }

    return parsedDate.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const firstName = user?.firstName || 'Headmaster';

  if (loading) {
    return (
      <div className="min-h-full bg-slate-50 p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-7xl space-y-6">
          <div className="animate-pulse space-y-3">
            <div className="h-8 w-64 rounded-lg bg-slate-200" />
            <div className="h-4 w-80 max-w-full rounded bg-slate-200" />
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="h-36 animate-pulse rounded-2xl border border-slate-200 bg-white"
              />
            ))}
          </div>

          <div className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-full bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-7">

        {/* Page heading */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-blue-700">
              <ShieldCheck size={16} />
              <span>School Administration</span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Welcome back, {firstName}
            </h1>

            <p className="mt-2 text-sm text-slate-500 sm:text-base">
              Here is an overview of your school's current records and activity.
            </p>
          </div>

          <button
            type="button"
            onClick={() => loadData(true)}
            disabled={refreshing}
            className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60 sm:self-auto"
          >
            <RefreshCw
              size={16}
              className={refreshing ? 'animate-spin' : ''}
            />
            {refreshing ? 'Refreshing...' : 'Refresh data'}
          </button>
        </div>

        {/* Data loading warnings */}
        {errors.length > 0 && (
          <div className="flex gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
            <AlertCircle
              size={20}
              className="mt-0.5 shrink-0 text-amber-600"
            />

            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-amber-900">
                Some dashboard information is unavailable
              </p>

              <ul className="mt-1 list-inside list-disc text-sm text-amber-800">
                {errors.map((message, index) => (
                  <li key={index}>{message}</li>
                ))}
              </ul>

              <button
                type="button"
                onClick={() => loadData(true)}
                className="mt-2 text-sm font-semibold text-amber-900 underline underline-offset-2 hover:text-amber-700"
              >
                Try again
              </button>
            </div>
          </div>
        )}

        {/* Main statistics */}
        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">
              School statistics
            </h2>

            {lastUpdated && (
              <span className="text-xs text-slate-400">
                Updated {lastUpdated.toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

            <StatCard
              title="Total students"
              value={statistics.totalStudents}
              description="Registered student records"
              icon={<GraduationCap size={22} />}
              iconClass="bg-blue-50 text-blue-700"
            />

            <StatCard
              title="Active students"
              value={statistics.activeStudents}
              description="Currently active students"
              icon={<UserCheck size={22} />}
              iconClass="bg-emerald-50 text-emerald-700"
            />

            <StatCard
              title="Inactive students"
              value={statistics.inactiveStudents}
              description="Students marked inactive"
              icon={<UserX size={22} />}
              iconClass="bg-amber-50 text-amber-700"
            />

            <StatCard
              title="Staff members"
              value={statistics.totalStaff}
              description={`${statistics.activeStaff} active · ${statistics.inactiveStaff} inactive`}
              icon={<Users size={22} />}
              iconClass="bg-violet-50 text-violet-700"
            />
          </div>
        </section>

        {/* Main dashboard content */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">

          {/* Recent student registrations */}
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm xl:col-span-2">
            <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-bold text-slate-900">
                  Recently registered students
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  The latest students added to the school records.
                </p>
              </div>

              <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
                <Activity size={16} />
                <span>Student records</span>
              </div>
            </div>

            {recentStudents.length === 0 ? (
              <EmptyState
                title="No student records found"
                description="Student registrations will appear here when they are added."
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[560px] text-left">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50">
                      <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Student
                      </th>
                      <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Student code
                      </th>
                      <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Class
                      </th>
                      <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Status
                      </th>
                      <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Admission date
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {recentStudents.map((student) => (
                      <tr
                        key={student.id}
                        className="transition hover:bg-slate-50"
                      >
                        <td className="px-5 py-4">
                          <div className="font-semibold text-slate-800">
                            {student.firstName} {student.lastName}
                          </div>
                        </td>

                        <td className="px-5 py-4 text-sm text-slate-600">
                          {student.studentNumber}
                        </td>

                        <td className="px-5 py-4 text-sm text-slate-600">
                          {student.class?.name || 'Not assigned'}
                        </td>

                        <td className="px-5 py-4">
                          <StatusBadge active={student.isActive === true} />
                        </td>

                        <td className="px-5 py-4 text-sm text-slate-500">
                          {formatDate(student.admissionDate)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* School summary */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-5">
              <h2 className="font-bold text-slate-900">
                School overview
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Current student and staff status.
              </p>
            </div>

            <div className="space-y-6">
              <SummaryProgress
                title="Active students"
                value={statistics.activeStudents}
                total={statistics.totalStudents}
                color="bg-emerald-500"
              />

              <SummaryProgress
                title="Inactive students"
                value={statistics.inactiveStudents}
                total={statistics.totalStudents}
                color="bg-amber-500"
              />

              <div className="border-t border-slate-100 pt-5">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-600">
                    Active staff
                  </span>
                  <span className="text-sm font-bold text-slate-900">
                    {statistics.activeStaff} / {statistics.totalStaff}
                  </span>
                </div>

                <SummaryProgress
                  title=""
                  value={statistics.activeStaff}
                  total={statistics.totalStaff}
                  color="bg-blue-500"
                  hideCount
                />
              </div>
            </div>

            <div className="mt-7 rounded-xl bg-slate-50 p-4">
              <div className="flex items-start gap-3">
                <div className="rounded-lg bg-blue-100 p-2 text-blue-700">
                  <CalendarDays size={18} />
                </div>

                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    Administration overview
                  </p>
                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    Use the dashboard navigation to manage student records,
                    staff, permissions and other school responsibilities.
                  </p>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="flex flex-col justify-between gap-2 border-t border-slate-200 pt-5 text-xs text-slate-400 sm:flex-row sm:items-center">
          <span>iMBONi School Management System</span>
          <span>Headmaster workspace</span>
        </div>
      </div>
    </div>
  );
};

/* Reusable statistic card */
interface StatCardProps {
  title: string;
  value: number;
  description: string;
  icon: React.ReactNode;
  iconClass: string;
}

const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  description,
  icon,
  iconClass,
}) => (
  <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md">
    <div className="flex items-start justify-between gap-3">
      <div>
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
          {value.toLocaleString()}
        </p>
      </div>

      <div className={`rounded-xl p-3 ${iconClass}`}>
        {icon}
      </div>
    </div>

    <div className="mt-4 flex items-center gap-1.5 text-xs text-slate-500">
      <ArrowUpRight size={14} />
      <span>{description}</span>
    </div>
  </div>
);

/* Student or staff status */
const StatusBadge: React.FC<{ active: boolean }> = ({ active }) => (
  <span
    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
      active
        ? 'bg-emerald-50 text-emerald-700'
        : 'bg-slate-100 text-slate-600'
    }`}
  >
    <span
      className={`h-1.5 w-1.5 rounded-full ${
        active ? 'bg-emerald-500' : 'bg-slate-400'
      }`}
    />
    {active ? 'Active' : 'Inactive'}
  </span>
);

/* Progress summary */
interface SummaryProgressProps {
  title: string;
  value: number;
  total: number;
  color: string;
  hideCount?: boolean;
}

const SummaryProgress: React.FC<SummaryProgressProps> = ({
  title,
  value,
  total,
  color,
  hideCount = false,
}) => {
  const percentage = total > 0
    ? Math.min(100, Math.round((value / total) * 100))
    : 0;

  return (
    <div>
      {!hideCount && (
        <div className="mb-2 flex items-center justify-between gap-3">
          <span className="text-sm font-medium text-slate-600">
            {title}
          </span>
          <span className="text-sm font-semibold text-slate-900">
            {value} / {total}
          </span>
        </div>
      )}

      <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full transition-all duration-500 ${color}`}
          style={{ width: `${percentage}%` }}
        />
      </div>

      {!hideCount && (
        <p className="mt-1.5 text-right text-xs text-slate-400">
          {percentage}% of total
        </p>
      )}
    </div>
  );
};

/* Empty table state */
const EmptyState: React.FC<{
  title: string;
  description: string;
}> = ({ title, description }) => (
  <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
    <div className="mb-4 rounded-2xl bg-slate-100 p-4 text-slate-400">
      <GraduationCap size={28} />
    </div>

    <h3 className="font-semibold text-slate-800">{title}</h3>
    <p className="mt-1 max-w-sm text-sm text-slate-500">
      {description}
    </p>
  </div>
);

export default HeadmasterOverview;
