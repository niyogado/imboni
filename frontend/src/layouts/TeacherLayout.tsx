
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import {
  CalendarCheck,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Loader2,
  Menu,
  RefreshCw,
  Search,
  Users,
  X,
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';

/* ==========================================================================
   API CLIENT
   Uses the existing backend:
   GET  /api/students
   GET  /api/students/:id
   GET  /api/attendance/class/:classId
   GET  /api/attendance/student/:studentId
   POST /api/attendance
   ========================================================================== */

const configuredApiUrl: string =
  (import.meta as any).env?.VITE_API_URL ?? 'http://localhost:4000';

const normalizedApiUrl = configuredApiUrl.replace(/\/+$/, '');

const API_ROOT = normalizedApiUrl.endsWith('/api')
  ? normalizedApiUrl
  : `${normalizedApiUrl}/api`;

let authToken: string | null = null;

const getToken = (): string | null =>
  authToken ??
  localStorage.getItem('imboni_token') ??
  localStorage.getItem('token') ??
  localStorage.getItem('accessToken') ??
  localStorage.getItem('authToken');

async function api<T>(
  path: string,
  options: {
    method?: 'GET' | 'POST' | 'PUT';
    body?: unknown;
  } = {}
): Promise<T> {
  const token = getToken();

  const response = await fetch(`${API_ROOT}${path}`, {
    method: options.method ?? 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body:
      options.body === undefined
        ? undefined
        : JSON.stringify(options.body),
  });

  let payload: any = null;

  try {
    payload = await response.json();
  } catch {
    // Some server errors may not contain JSON.
  }

  if (!response.ok) {
    throw new Error(
      payload?.error?.message ??
        payload?.message ??
        `Request failed (${response.status})`
    );
  }

  return payload?.data as T;
}

/* ==========================================================================
   TYPES - MATCH EXISTING BACKEND
   ========================================================================== */

type AttStatus = 'PRESENT' | 'LATE' | 'ABSENT' | 'EXCUSED';

interface Person {
  id: number;
  firstName: string;
  lastName: string;
  email?: string;
}

interface StudentClass {
  id: number;
  name: string;
  level?: string;
}

interface Student {
  id: number;
  studentNumber: string;
  firstName: string;
  lastName: string;
  dateOfBirth?: string | null;
  gender?: string | null;
  admissionDate?: string;
  isActive: boolean;
  classId: number;
  class: StudentClass;
}

interface AttendanceRecord {
  id: number;
  studentId: number;
  classId: number;
  date: string;
  status: AttStatus;
  markedById: number;
  remarks: string | null;
  createdAt: string;
  updatedAt: string;
  student: {
    id: number;
    studentNumber: string;
    firstName: string;
    lastName: string;
  };
  class: {
    id: number;
    name: string;
    level: string;
  };
  markedBy: Person;
  excused: boolean;
  approvalInfo?: {
    id: number;
    reason: string | null;
    departureDate: string;
    returnDate: string;
  };
}

interface StudentListResponse {
  students: Student[];
}

interface StudentHistoryResponse {
  attendance: AttendanceRecord[];
  excusedCount: number;
  totalCount: number;
}

interface ClassAttendanceResponse {
  attendance: AttendanceRecord[];
  totalStudents: number;
  presentCount: number;
}

interface ClassSummary {
  id: number;
  name: string;
  level?: string;
  students: Student[];
  attendance: AttendanceRecord[];
}

type ViewKey = 'classes' | 'students' | 'attendance';

/* ==========================================================================
   HELPERS
   ========================================================================== */

const VIEWS: {
  key: ViewKey;
  label: string;
  description: string;
  icon: React.ElementType;
}[] = [
  {
    key: 'classes',
    label: 'Classes',
    description: 'Class overview and today’s register progress',
    icon: ClipboardList,
  },
  {
    key: 'students',
    label: 'Students',
    description: 'Student list and enrollment status',
    icon: Users,
  },
  {
    key: 'attendance',
    label: 'Attendance',
    description: 'Take and confirm the class register',
    icon: CalendarCheck,
  },
];

const viewFromHash = (): ViewKey => {
  const hash = window.location.hash.toLowerCase();

  if (hash.includes('/teacher/students')) return 'students';
  if (hash.includes('/teacher/attendance')) return 'attendance';

  return 'classes';
};

const errText = (error: unknown): string =>
  error instanceof Error ? error.message : 'Something went wrong';

const fullName = (
  person?: { firstName: string; lastName: string } | null
): string =>
  person
    ? `${person.firstName} ${person.lastName}`.trim()
    : '—';

const fmtTime = (iso?: string | null): string =>
  iso
    ? new Date(iso).toLocaleString('en-GB', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '—';

const fmtDay = (key: string): string =>
  new Date(`${key}T00:00:00`).toLocaleDateString('en-GB', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

const schoolToday = (): string => {
  const now = new Date();

  return new Date(
    now.toLocaleString('en-US', {
      timeZone: 'Africa/Kigali',
    })
  )
    .toISOString()
    .slice(0, 10);
};

const shiftDay = (key: string, days: number): string => {
  const date = new Date(`${key}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + days);

  return date.toISOString().slice(0, 10);
};

const getDateRange = (days: number) => {
  const endDate = schoolToday();
  const startDate = shiftDay(endDate, -(days - 1));

  return { startDate, endDate };
};

function groupStudentsByClass(students: Student[]): ClassSummary[] {
  const groups = new Map<number, ClassSummary>();

  for (const student of students) {
    if (!student.class) continue;

    const existing = groups.get(student.class.id);

    if (existing) {
      existing.students.push(student);
    } else {
      groups.set(student.class.id, {
        id: student.class.id,
        name: student.class.name,
        level: student.class.level,
        students: [student],
        attendance: [],
      });
    }
  }

  return Array.from(groups.values()).sort((a, b) =>
    a.name.localeCompare(b.name)
  );
}

function useLoad<T>(
  loader: () => Promise<T>,
  deps: React.DependencyList
) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(() => {
    setLoading(true);
    setError(null);

    loader()
      .then(setData)
      .catch((error) => setError(errText(error)))
      .finally(() => setLoading(false));

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    reload();
  }, [reload]);

  return { data, loading, error, reload };
}

async function loadStudents(): Promise<Student[]> {
  const result = await api<Student[]>('/students');
  return Array.isArray(result) ? result : [];
}

async function loadClassAttendance(
  classId: number,
  date: string
): Promise<AttendanceRecord[]> {
  const result = await api<ClassAttendanceResponse>(
    `/attendance/class/${classId}?date=${encodeURIComponent(date)}`
  );

  return result?.attendance ?? [];
}

const ToastContext = createContext<
  (message: string, kind?: 'ok' | 'error') => void
>(() => undefined);

const useToast = () => useContext(ToastContext);

/* ==========================================================================
   UI PRIMITIVES
   ========================================================================== */

const inputClass =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20 disabled:bg-slate-50';

const Button: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: 'primary' | 'secondary';
    busy?: boolean;
  }
> = ({
  variant = 'primary',
  busy,
  children,
  className = '',
  disabled,
  ...rest
}) => (
  <button
    type="button"
    disabled={disabled || busy}
    className={`inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50 ${
      variant === 'primary'
        ? 'bg-orange-500 text-white hover:bg-orange-600'
        : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
    } ${className}`}
    {...rest}
  >
    {busy && <Loader2 size={15} className="animate-spin" />}
    {children}
  </button>
);

const Spinner: React.FC = () => (
  <div className="flex items-center justify-center gap-2 py-16 text-sm text-slate-500">
    <Loader2 size={18} className="animate-spin" />
    Loading…
  </div>
);

const EmptyState: React.FC<{
  title: string;
  hint?: string;
}> = ({ title, hint }) => (
  <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
    <p className="text-sm font-semibold text-slate-700">{title}</p>
    {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
  </div>
);

const ErrorBox: React.FC<{
  message: string;
  onRetry?: () => void;
}> = ({ message, onRetry }) => (
  <div className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
    <span>{message}</span>

    {onRetry && (
      <Button variant="secondary" onClick={onRetry}>
        Try again
      </Button>
    )}
  </div>
);

const Card: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => (
  <div
    className={`rounded-xl border border-slate-200 bg-white p-5 shadow-sm ${className}`}
  >
    {children}
  </div>
);

const StatTile: React.FC<{
  label: string;
  value: number | string;
  tone?: string;
}> = ({ label, value, tone = 'text-slate-900' }) => (
  <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
    <p className={`text-3xl font-extrabold tabular-nums ${tone}`}>
      {value}
    </p>
    <p className="mt-1 text-xs font-semibold text-slate-500">{label}</p>
  </div>
);

const STATUS_META: Record<
  AttStatus,
  { label: string; on: string; badge: string }
> = {
  PRESENT: {
    label: 'Present',
    on: 'bg-emerald-600 text-white border-emerald-600',
    badge: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  },
  LATE: {
    label: 'Late',
    on: 'bg-amber-500 text-white border-amber-500',
    badge: 'bg-amber-50 text-amber-800 ring-amber-200',
  },
  ABSENT: {
    label: 'Absent',
    on: 'bg-rose-600 text-white border-rose-600',
    badge: 'bg-rose-50 text-rose-800 ring-rose-200',
  },
  EXCUSED: {
    label: 'Excused',
    on: 'bg-sky-600 text-white border-sky-600',
    badge: 'bg-sky-50 text-sky-800 ring-sky-200',
  },
};

const StatusPill: React.FC<{ status: AttStatus }> = ({ status }) => (
  <span
    className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${STATUS_META[status].badge}`}
  >
    {STATUS_META[status].label}
  </span>
);

const EnrollmentBadge: React.FC<{ isActive: boolean }> = ({
  isActive,
}) => (
  <span
    className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${
      isActive
        ? 'bg-emerald-50 text-emerald-800 ring-emerald-200'
        : 'bg-slate-100 text-slate-600 ring-slate-200'
    }`}
  >
    {isActive ? 'Active' : 'Inactive'}
  </span>
);

const Dialog: React.FC<{
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}> = ({ title, onClose, children }) => {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };

    window.addEventListener('keydown', onKey);

    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <button
        type="button"
        aria-label="Close dialog"
        onClick={onClose}
        className="absolute inset-0 bg-slate-950/60"
      />

      <div className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="sticky top-0 flex items-center justify-between border-b border-slate-100 bg-white px-5 py-4">
          <h3 className="text-base font-bold text-slate-900">
            {title}
          </h3>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-5">{children}</div>
      </div>
    </div>
  );
};

/* ==========================================================================
   CLASSES VIEW
   ========================================================================== */

const ClassesView: React.FC<{
  refreshKey: number;
  openAttendance: (classId: number) => void;
}> = ({ refreshKey, openAttendance }) => {
  const today = schoolToday();

  const data = useLoad(async () => {
    const students = await loadStudents();
    const classes = groupStudentsByClass(students);

    const results = await Promise.all(
      classes.map(async (classItem) => ({
        ...classItem,
        attendance: await loadClassAttendance(classItem.id, today),
      }))
    );

    return {
      students,
      classes: results,
    };
  }, [refreshKey, today]);

  if (data.loading && !data.data) return <Spinner />;

  if (data.error) {
    return <ErrorBox message={data.error} onRetry={data.reload} />;
  }

  if (!data.data) return null;

  const { students, classes } = data.data;

  const activeStudents = students.filter((student) => student.isActive);
  const inactiveStudents = students.filter((student) => !student.isActive);

  const totalRecorded = classes.reduce(
    (total, item) => total + item.attendance.length,
    0
  );

  const totalPresent = classes.reduce(
    (total, item) =>
      total +
      item.attendance.filter(
        (record) => record.status === 'PRESENT'
      ).length,
    0
  );

  const completedClasses = classes.filter(
    (item) =>
      item.students.length > 0 &&
      item.attendance.length >= item.students.length
  ).length;

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-orange-200 bg-orange-50 px-4 py-3">
        <p className="text-sm leading-6 text-orange-900">
          Class information is generated from registered students. Attendance
          progress is calculated from the attendance records returned by your
          backend. A class without registered students will not appear here.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile label="Classes" value={classes.length} />
        <StatTile label="Students" value={students.length} />
        <StatTile
          label="Active students"
          value={activeStudents.length}
          tone="text-emerald-700"
        />
        <StatTile
          label="Inactive students"
          value={inactiveStudents.length}
          tone="text-slate-500"
        />
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <StatTile
          label="Attendance records today"
          value={totalRecorded}
        />
        <StatTile
          label="Present today"
          value={totalPresent}
          tone="text-emerald-700"
        />
        <StatTile
          label="Classes with full registers"
          value={completedClasses}
          tone="text-orange-700"
        />
      </div>

      <p className="text-sm text-slate-600">
        Register progress for <strong>{fmtDay(today)}</strong>.
      </p>

      {classes.length === 0 ? (
        <EmptyState
          title="No classes found"
          hint="There are no registered students with an assigned class."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {classes.map((classItem) => {
            const records = classItem.attendance;

            const counts = {
              PRESENT: records.filter(
                (record) => record.status === 'PRESENT'
              ).length,
              LATE: records.filter(
                (record) => record.status === 'LATE'
              ).length,
              ABSENT: records.filter(
                (record) => record.status === 'ABSENT'
              ).length,
              EXCUSED: records.filter(
                (record) => record.status === 'EXCUSED'
              ).length,
            };

            const recorded = records.length;
            const total = classItem.students.length;
            const unmarked = Math.max(0, total - recorded);
            const percentage = total
              ? Math.min(100, Math.round((recorded / total) * 100))
              : 0;

            const complete = total > 0 && recorded >= total;

            return (
              <Card key={classItem.id}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="truncate text-base font-bold text-slate-900">
                      {classItem.name}
                    </h3>

                    <p className="text-xs text-slate-500">
                      {classItem.level || 'Class'} · {total} students
                    </p>
                  </div>

                  {complete ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 ring-1 ring-inset ring-emerald-200">
                      <CheckCircle2 size={12} />
                      Register done
                    </span>
                  ) : (
                    <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 ring-1 ring-inset ring-amber-200">
                      {recorded === 0 ? 'Not taken' : 'Incomplete'}
                    </span>
                  )}
                </div>

                <div className="mt-4">
                  <div className="mb-1 flex justify-between text-xs text-slate-500">
                    <span>Today’s register</span>
                    <span className="tabular-nums">
                      {recorded}/{total}
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full bg-orange-500"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-4 gap-2 text-center text-xs">
                  {(
                    [
                      ['Present', counts.PRESENT, 'text-emerald-700'],
                      ['Late', counts.LATE, 'text-amber-700'],
                      ['Absent', counts.ABSENT, 'text-rose-700'],
                      ['Excused', counts.EXCUSED, 'text-sky-700'],
                    ] as const
                  ).map(([label, value, tone]) => (
                    <div
                      key={label}
                      className="rounded-lg bg-slate-50 py-2"
                    >
                      <p
                        className={`text-base font-bold tabular-nums ${tone}`}
                      >
                        {value}
                      </p>
                      <p className="text-[10px] text-slate-500">
                        {label}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
                  <p className="text-xs text-slate-500">
                    <span className="font-semibold text-emerald-700">
                      {recorded} recorded
                    </span>
                    {' · '}
                    {unmarked} unmarked
                  </p>

                  <Button onClick={() => openAttendance(classItem.id)}>
                    <CalendarCheck size={15} />
                    Take attendance
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

/* ==========================================================================
   STUDENTS VIEW
   ========================================================================== */

const StudentsView: React.FC<{
  refreshKey: number;
}> = ({ refreshKey }) => {
  const [search, setSearch] = useState('');
  const [debounced, setDebounced] = useState('');
  const [classId, setClassId] = useState<number | ''>('');
  const [status, setStatus] = useState<'' | 'ACTIVE' | 'INACTIVE'>('');
  const [selectedId, setSelectedId] = useState<number | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(
      () => setDebounced(search.trim()),
      300
    );

    return () => window.clearTimeout(timer);
  }, [search]);

  const data = useLoad(async () => {
    const students = await loadStudents();
    const classes = groupStudentsByClass(students);

    return { students, classes };
  }, [refreshKey]);

  const filteredStudents = useMemo(() => {
    const students = data.data?.students ?? [];
    const query = debounced.toLowerCase();

    return students.filter((student) => {
      const matchesSearch =
        !query ||
        `${student.firstName} ${student.lastName} ${student.studentNumber}`
          .toLowerCase()
          .includes(query);

      const matchesClass =
        !classId || student.classId === classId;

      const matchesStatus =
        !status ||
        (status === 'ACTIVE' ? student.isActive : !student.isActive);

      return matchesSearch && matchesClass && matchesStatus;
    });
  }, [data.data, debounced, classId, status]);

  const totalStudents = data.data?.students.length ?? 0;
  const activeStudents =
    data.data?.students.filter((student) => student.isActive).length ?? 0;

  const inactiveStudents = totalStudents - activeStudents;

  return (
    <div className="space-y-5">
      {data.data && (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
          <StatTile label="Total students" value={totalStudents} />
          <StatTile
            label="Active students"
            value={activeStudents}
            tone="text-emerald-700"
          />
          <StatTile
            label="Inactive students"
            value={inactiveStudents}
            tone="text-slate-500"
          />
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <div className="relative">
          <Search
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            className={`${inputClass} pl-9`}
            placeholder="Search name or student number"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <select
          className={inputClass}
          value={classId}
          onChange={(event) =>
            setClassId(
              event.target.value ? Number(event.target.value) : ''
            )
          }
          aria-label="Filter by class"
        >
          <option value="">All classes</option>

          {(data.data?.classes ?? []).map((classItem) => (
            <option key={classItem.id} value={classItem.id}>
              {classItem.name} ({classItem.students.length})
            </option>
          ))}
        </select>

        <select
          className={inputClass}
          value={status}
          onChange={(event) =>
            setStatus(
              event.target.value as '' | 'ACTIVE' | 'INACTIVE'
            )
          }
          aria-label="Filter by enrollment status"
        >
          <option value="">All statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
        </select>
      </div>

      {data.loading && !data.data ? (
        <Spinner />
      ) : data.error ? (
        <ErrorBox message={data.error} onRetry={data.reload} />
      ) : filteredStudents.length === 0 ? (
        <EmptyState
          title="No students found"
          hint="Change the filters or search term."
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold text-slate-500">
              <tr>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Class</th>
                <th className="px-4 py-3">Enrollment status</th>
                <th className="w-8 px-4 py-3" />
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredStudents.map((student) => (
                <tr
                  key={student.id}
                  onClick={() => setSelectedId(student.id)}
                  className="cursor-pointer transition hover:bg-slate-50"
                >
                  <td className="px-4 py-3 font-medium text-slate-900">
                    {fullName(student)}

                    <span className="block text-xs font-normal text-slate-500">
                      {student.studentNumber}
                    </span>
                  </td>

                  <td className="px-4 py-3 text-slate-600">
                    {student.class?.name ?? '—'}
                  </td>

                  <td className="px-4 py-3">
                    <EnrollmentBadge isActive={student.isActive} />
                  </td>

                  <td className="px-4 py-3 text-slate-400">
                    <ChevronRight size={16} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selectedId !== null && (
        <StudentHistoryDialog
          studentId={selectedId}
          onClose={() => setSelectedId(null)}
        />
      )}
    </div>
  );
};

/* ==========================================================================
   STUDENT ATTENDANCE HISTORY DIALOG
   ========================================================================== */

const StudentHistoryDialog: React.FC<{
  studentId: number;
  onClose: () => void;
}> = ({ studentId, onClose }) => {
  const [days, setDays] = useState(30);

  const history = useLoad(async () => {
    const { startDate, endDate } = getDateRange(days);

    return api<StudentHistoryResponse>(
      `/attendance/student/${studentId}?startDate=${startDate}&endDate=${endDate}`
    );
  }, [studentId, days]);

  const records = history.data?.attendance ?? [];

  const counts = {
    PRESENT: records.filter((r) => r.status === 'PRESENT').length,
    LATE: records.filter((r) => r.status === 'LATE').length,
    ABSENT: records.filter((r) => r.status === 'ABSENT').length,
    EXCUSED: records.filter((r) => r.status === 'EXCUSED').length,
  };

  const attendanceRate =
    records.length > 0
      ? Math.round(
          ((counts.PRESENT + counts.LATE) / records.length) * 100
        )
      : null;

  return (
    <Dialog title="Attendance history" onClose={onClose}>
      {history.loading && !history.data ? (
        <Spinner />
      ) : history.error ? (
        <ErrorBox
          message={history.error}
          onRetry={history.reload}
        />
      ) : history.data ? (
        <div className="space-y-4">
          <div>
            <p className="text-sm font-semibold text-slate-900">
              Student ID: {studentId}
            </p>
            <p className="text-xs text-slate-500">
              Attendance history from the existing attendance API
            </p>
          </div>

          <div className="flex gap-1.5">
            {[14, 30, 90].map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setDays(value)}
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  days === value
                    ? 'bg-slate-900 text-white'
                    : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100'
                }`}
              >
                Last {value} days
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {[
              ['Rate', attendanceRate === null ? '—' : `${attendanceRate}%`],
              ['Present', counts.PRESENT],
              ['Late', counts.LATE],
              ['Absent', counts.ABSENT],
              ['Excused', counts.EXCUSED],
            ].map(([label, value]) => (
              <div
                key={String(label)}
                className="rounded-lg bg-slate-50 px-3 py-2.5"
              >
                <p className="text-lg font-extrabold tabular-nums text-slate-900">
                  {value}
                </p>
                <p className="text-xs text-slate-500">{label}</p>
              </div>
            ))}
          </div>

          {records.length === 0 ? (
            <EmptyState title="No attendance records in this period" />
          ) : (
            <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
              {records.map((record) => (
                <li
                  key={record.id}
                  className="flex items-start justify-between gap-3 px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900">
                      {fmtDay(String(record.date).slice(0, 10))}
                    </p>

                    <p className="text-xs text-slate-500">
                      Marked by {fullName(record.markedBy)} ·{' '}
                      {fmtTime(record.createdAt)}
                    </p>

                    {record.remarks && (
                      <p className="mt-1 text-xs text-slate-600">
                        {record.remarks}
                      </p>
                    )}

                    {record.approvalInfo && (
                      <p className="mt-1 text-xs text-sky-700">
                        Permission: {record.approvalInfo.reason || 'Approved permission'}
                      </p>
                    )}
                  </div>

                  <StatusPill status={record.status} />
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </Dialog>
  );
};

/* ==========================================================================
   ATTENDANCE VIEW
   ========================================================================== */

interface RowState {
  status: AttStatus | null;
  remarks: string;
}

const AttendanceView: React.FC<{
  refreshKey: number;
  initialClassId: number | null;
  dirtyRef: React.MutableRefObject<boolean>;
  isTeacher: boolean;
}> = ({
  refreshKey,
  initialClassId,
  dirtyRef,
  isTeacher,
}) => {
  const toast = useToast();
  const today = schoolToday();

  const [classId, setClassId] = useState<number | ''>(
    initialClassId ?? ''
  );
  const [date, setDate] = useState(today);
  const [rows, setRows] = useState<Record<number, RowState>>({});
  const [original, setOriginal] = useState<Record<number, RowState>>({});
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState('');

  const studentsData = useLoad(async () => {
    const students = await loadStudents();

    return {
      students,
      classes: groupStudentsByClass(students),
    };
  }, [refreshKey]);

  const roster = useLoad(async () => {
    if (!classId) {
      return {
        students: [] as Student[],
        attendance: [] as AttendanceRecord[],
      };
    }

    const [students, attendance] = await Promise.all([
      loadStudents(),
      loadClassAttendance(classId, date),
    ]);

    return {
      students: students.filter(
        (student) => student.classId === classId
      ),
      attendance,
    };
  }, [classId, date, refreshKey]);

  const classes = studentsData.data?.classes ?? [];
  const students = roster.data?.students ?? [];
  const attendance = roster.data?.attendance ?? [];

  const attendanceByStudent = useMemo(() => {
    const map = new Map<number, AttendanceRecord>();

    for (const record of attendance) {
      map.set(record.studentId, record);
    }

    return map;
  }, [attendance]);

  useEffect(() => {
    if (!roster.data) {
      setRows({});
      setOriginal({});
      return;
    }

    const next: Record<number, RowState> = {};

    for (const student of roster.data.students) {
      const existing = attendanceByStudent.get(student.id);

      next[student.id] = {
        status: existing?.status ?? null,
        remarks: existing?.remarks ?? '',
      };
    }

    setRows(next);
    setOriginal(next);
  }, [roster.data, attendanceByStudent]);

  const changed = useMemo(
    () =>
      Object.keys(rows).filter((id) => {
        const current = rows[Number(id)];
        const previous = original[Number(id)];

        return (
          !previous ||
          current.status !== previous.status ||
          current.remarks !== previous.remarks
        );
      }).length,
    [rows, original]
  );

  useEffect(() => {
    dirtyRef.current = changed > 0;

    return () => {
      dirtyRef.current = false;
    };
  }, [changed, dirtyRef]);

  useEffect(() => {
    const handler = (event: BeforeUnloadEvent) => {
      if (dirtyRef.current) {
        event.preventDefault();
        event.returnValue = '';
      }
    };

    window.addEventListener('beforeunload', handler);

    return () =>
      window.removeEventListener('beforeunload', handler);
  }, [dirtyRef]);

  const guard = (): boolean =>
    !dirtyRef.current ||
    window.confirm(
      'You have unsaved attendance changes. Discard them?'
    );

  const visible = students.filter((student) => {
    const query = filter.trim().toLowerCase();

    return (
      !query ||
      `${student.firstName} ${student.lastName} ${student.studentNumber}`
        .toLowerCase()
        .includes(query)
    );
  });

  const counts = useMemo(() => {
    const result = {
      PRESENT: 0,
      LATE: 0,
      ABSENT: 0,
      EXCUSED: 0,
      unmarked: 0,
      alreadyRecorded: 0,
    };

    for (const student of students) {
      const existing = attendanceByStudent.get(student.id);
      const status = rows[student.id]?.status;

      if (existing) {
        result.alreadyRecorded += 1;
      }

      if (status) {
        result[status] += 1;
      } else {
        result.unmarked += 1;
      }
    }

    return result;
  }, [students, rows, attendanceByStudent]);

  const setStatus = (id: number, status: AttStatus) => {
    if (attendanceByStudent.has(id)) return;

    setRows((current) => ({
      ...current,
      [id]: {
        ...current[id],
        status,
      },
    }));
  };

  const setRemarks = (id: number, remarks: string) => {
    if (attendanceByStudent.has(id)) return;

    setRows((current) => ({
      ...current,
      [id]: {
        ...current[id],
        remarks,
      },
    }));
  };

  const markAllPresent = () => {
    setRows((current) => {
      const next = { ...current };

      for (const student of students) {
        if (
          !attendanceByStudent.has(student.id) &&
          !next[student.id]?.status
        ) {
          next[student.id] = {
            ...next[student.id],
            status: 'PRESENT',
          };
        }
      }

      return next;
    });
  };

  const minDate = isTeacher ? shiftDay(today, -7) : undefined;

  const save = async () => {
    if (!classId || saving) return;

    const records = students.filter(
      (student) =>
        !attendanceByStudent.has(student.id) &&
        rows[student.id]?.status
    );

    if (records.length === 0) {
      toast('There are no new attendance records to save.', 'error');
      return;
    }

    setSaving(true);

    let saved = 0;
    const failures: string[] = [];

    try {
      for (const student of records) {
        const row = rows[student.id];

        try {
          await api<AttendanceRecord>('/attendance', {
            method: 'POST',
            body: {
              studentId: student.id,
              classId,
              attendanceDate: date,
              status: row.status,
              remarks: row.remarks.trim() || undefined,
            },
          });

          saved += 1;
        } catch (error) {
          failures.push(
            `${fullName(student)}: ${errText(error)}`
          );
        }
      }

      dirtyRef.current = false;

      if (saved > 0 && failures.length === 0) {
        toast(`${saved} attendance record(s) saved successfully.`);
      } else if (saved > 0) {
        toast(
          `${saved} record(s) saved. ${failures.length} failed.`,
          'error'
        );
      } else {
        toast(
          failures[0] || 'Attendance could not be saved.',
          'error'
        );
      }

      roster.reload();
    } finally {
      setSaving(false);
    }
  };

  const selectedClass = classes.find(
    (item) => item.id === classId
  );

  return (
    <div className="space-y-5">
      {studentsData.error && (
        <ErrorBox
          message={studentsData.error}
          onRetry={studentsData.reload}
        />
      )}

      <Card>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-slate-700">
              Class
            </span>

            <select
              className={inputClass}
              value={classId}
              onChange={(event) => {
                if (!guard()) return;

                setClassId(
                  event.target.value
                    ? Number(event.target.value)
                    : ''
                );
              }}
              disabled={studentsData.loading}
            >
              <option value="">Select a class</option>

              {classes.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} ({item.students.length})
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-slate-700">
              Date
            </span>

            <input
              type="date"
              className={inputClass}
              value={date}
              max={today}
              min={minDate}
              onChange={(event) => {
                if (!event.target.value || !guard()) return;
                setDate(event.target.value);
              }}
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-slate-700">
              Find student
            </span>

            <input
              className={inputClass}
              placeholder="Name or number"
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              disabled={!classId}
            />
          </label>
        </div>
      </Card>

      {!classId ? (
        <EmptyState
          title="Select a class to take attendance"
          hint="The class list is generated from registered students."
        />
      ) : roster.loading && !roster.data ? (
        <Spinner />
      ) : roster.error ? (
        <ErrorBox
          message={roster.error}
          onRetry={roster.reload}
        />
      ) : students.length === 0 ? (
        <EmptyState title="This class has no enrolled students" />
      ) : (
        <>
          <div className="rounded-xl border border-orange-200 bg-orange-50 px-4 py-3">
            <p className="text-sm leading-6 text-orange-900">
              Existing attendance records are read-only because the current
              backend provides a record endpoint but no update endpoint.
              Only students without a record for this date can be marked.
            </p>
          </div>

          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap gap-2 text-xs font-semibold">
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-emerald-800">
                Present {counts.PRESENT}
              </span>

              <span className="rounded-full bg-amber-50 px-3 py-1 text-amber-800">
                Late {counts.LATE}
              </span>

              <span className="rounded-full bg-rose-50 px-3 py-1 text-rose-800">
                Absent {counts.ABSENT}
              </span>

              <span className="rounded-full bg-sky-50 px-3 py-1 text-sky-800">
                Excused {counts.EXCUSED}
              </span>

              <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-600">
                Unmarked {counts.unmarked}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {changed > 0 && (
                <span className="text-xs font-semibold text-amber-700">
                  {changed} unsaved change(s)
                </span>
              )}

              <Button
                variant="secondary"
                onClick={markAllPresent}
                disabled={
                  counts.unmarked === 0 ||
                  counts.alreadyRecorded === students.length
                }
              >
                Mark unmarked as present
              </Button>

              <Button
                busy={saving}
                disabled={
                  saving ||
                  students.every(
                    (student) =>
                      attendanceByStudent.has(student.id) ||
                      !rows[student.id]?.status
                  )
                }
                onClick={save}
              >
                <CheckCircle2 size={16} />
                Save attendance
              </Button>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold text-slate-500">
                <tr>
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">
                    Attendance for {fmtDay(date)}
                  </th>
                  <th className="px-4 py-3">Remarks</th>
                  <th className="px-4 py-3">Record status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {visible.map((student) => {
                  const row = rows[student.id] ?? {
                    status: null,
                    remarks: '',
                  };

                  const existing = attendanceByStudent.get(student.id);

                  return (
                    <tr key={student.id}>
                      <td className="px-4 py-3 font-medium text-slate-900">
                        {fullName(student)}

                        <span className="block text-xs font-normal text-slate-500">
                          {student.studentNumber}
                        </span>

                        {!student.isActive && (
                          <span className="mt-1 block text-[11px] text-slate-500">
                            Inactive student
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-3">
                        {existing ? (
                          <div className="space-y-1">
                            <StatusPill status={existing.status} />

                            <p className="text-[11px] text-slate-500">
                              Already recorded
                            </p>
                          </div>
                        ) : (
                          <div
                            className="inline-flex overflow-hidden rounded-lg border border-slate-300"
                            role="group"
                            aria-label={`Attendance for ${fullName(student)}`}
                          >
                            {(Object.keys(STATUS_META) as AttStatus[]).map(
                              (status) => (
                                <button
                                  key={status}
                                  type="button"
                                  aria-pressed={row.status === status}
                                  onClick={() =>
                                    setStatus(student.id, status)
                                  }
                                  className={`border-r border-slate-300 px-3 py-1.5 text-xs font-semibold transition last:border-r-0 ${
                                    row.status === status
                                      ? STATUS_META[status].on
                                      : 'bg-white text-slate-600 hover:bg-slate-50'
                                  }`}
                                >
                                  {STATUS_META[status].label}
                                </button>
                              )
                            )}
                          </div>
                        )}

                        {existing && (
                          <p className="mt-1 text-[11px] text-slate-500">
                            Marked by {fullName(existing.markedBy)} ·{' '}
                            {fmtTime(existing.createdAt)}
                          </p>
                        )}
                      </td>

                      <td className="px-4 py-3">
                        {existing ? (
                          <span className="text-xs text-slate-600">
                            {existing.remarks || '—'}
                          </span>
                        ) : (
                          <input
                            className={`${inputClass} py-1.5`}
                            maxLength={500}
                            placeholder="Optional"
                            value={row.remarks}
                            onChange={(event) =>
                              setRemarks(student.id, event.target.value)
                            }
                            aria-label={`Remarks for ${fullName(student)}`}
                          />
                        )}
                      </td>

                      <td className="px-4 py-3">
                        {existing ? (
                          <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 ring-1 ring-inset ring-emerald-200">
                            Recorded
                          </span>
                        ) : row.status ? (
                          <span className="inline-flex rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 ring-1 ring-inset ring-amber-200">
                            Ready to save
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400">
                            Not marked
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {selectedClass && (
            <p className="text-xs text-slate-500">
              {selectedClass.name} · {students.length} enrolled student(s) ·{' '}
              {counts.alreadyRecorded} already recorded
            </p>
          )}
        </>
      )}
    </div>
  );
};

/* ==========================================================================
   LAYOUT
   ========================================================================== */

const TeacherLayout: React.FC = () => {
  const { user, token } = useAuth() as any;

  authToken = token ?? null;

  const [view, setView] = useState<ViewKey>(viewFromHash);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [attendanceClassId, setAttendanceClassId] = useState<number | null>(
    null
  );
  const [toastState, setToastState] = useState<{
    message: string;
    kind: 'ok' | 'error';
  } | null>(null);

  const dirtyRef = useRef(false);
  const toastTimer = useRef<number | undefined>(undefined);

  const showToast = useCallback(
    (message: string, kind: 'ok' | 'error' = 'ok') => {
      window.clearTimeout(toastTimer.current);

      setToastState({ message, kind });

      toastTimer.current = window.setTimeout(
        () => setToastState(null),
        4000
      );
    },
    []
  );

  useEffect(() => {
    const onHash = () => setView(viewFromHash());

    window.addEventListener('hashchange', onHash);

    return () => {
      window.removeEventListener('hashchange', onHash);
      window.clearTimeout(toastTimer.current);
    };
  }, []);

  const goTo = (next: ViewKey, classId?: number) => {
    if (dirtyRef.current) {
      const confirmed = window.confirm(
        'You have unsaved attendance changes. Leave without saving?'
      );

      if (!confirmed) return;
    }

    dirtyRef.current = false;

    if (classId !== undefined) {
      setAttendanceClassId(classId);
    }

    window.location.hash = `/teacher/${next}`;
    setView(next);
    setMobileMenuOpen(false);
  };

  const refresh = () => {
    if (dirtyRef.current) {
      const confirmed = window.confirm(
        'Refreshing will discard unsaved attendance changes. Continue?'
      );

      if (!confirmed) return;
    }

    dirtyRef.current = false;
    setRefreshKey((current) => current + 1);
  };

  const firstName = user?.firstName ?? '';
  const lastName = user?.lastName ?? '';

  const displayName =
    `${firstName} ${lastName}`.trim() || 'Teacher';

  const initials =
    `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase() ||
    'T';

  const current = VIEWS.find((item) => item.key === view) ?? VIEWS[0];

  return (
    <ToastContext.Provider value={showToast}>
      <div className="min-h-screen bg-[#f5f6f8] text-slate-900">
        {mobileMenuOpen && (
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 z-40 bg-slate-950/60 lg:hidden"
          />
        )}

        {/* Sidebar */}
        <aside
          className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col bg-[#111827] text-white transition-transform duration-300 ${
            mobileMenuOpen
              ? 'translate-x-0'
              : '-translate-x-full'
          } lg:translate-x-0`}
        >
          <div className="flex items-center gap-3 border-b border-white/10 px-6 py-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-500 text-xl font-black">
              i
            </div>

            <div className="min-w-0">
              <h1 className="text-xl font-bold tracking-wide">iMBONi</h1>
              <p className="text-xs text-slate-400">
                School management
              </p>
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close sidebar"
              className="ml-auto rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden"
            >
              <X size={20} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-6">
            <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
              Workspace
            </p>

            <nav className="space-y-1">
              {VIEWS.map((item) => {
                const Icon = item.icon;
                const active = view === item.key;

                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => goTo(item.key)}
                    aria-current={active ? 'page' : undefined}
                    title={item.description}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium transition ${
                      active
                        ? 'bg-orange-500 text-white shadow-lg shadow-black/20'
                        : 'text-slate-300 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <Icon size={18} className="shrink-0" />
                    <span className="flex-1">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="mt-auto border-t border-white/10 p-5">
            <div className="rounded-xl bg-white/5 p-4">
              <p className="text-sm font-semibold">
                Teacher workspace
              </p>

              <p className="mt-1 text-xs leading-5 text-slate-400">
                Class management and attendance monitoring
              </p>
            </div>
          </div>
        </aside>

        {/* Main */}
        <div className="min-w-0 lg:pl-[260px]">
          <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-5 py-4 backdrop-blur md:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation"
                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
              >
                <Menu size={20} />
              </button>

              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500">
                  iMBONi / Teacher
                </p>

                <h2 className="mt-1 truncate text-xl font-bold">
                  {current.label}
                </h2>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={refresh}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                <RefreshCw size={15} />
                Refresh
              </button>

              <div className="hidden text-right sm:block">
                <p className="text-sm font-semibold text-slate-800">
                  {displayName}
                </p>

                <p className="text-xs text-slate-500">Teacher</p>
              </div>

              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-100 font-bold text-orange-700">
                {initials}
              </div>
            </div>
          </header>

          <main className="mx-auto max-w-[1200px] space-y-6 p-5 md:p-8">
            {view === 'classes' && (
              <ClassesView
                refreshKey={refreshKey}
                openAttendance={(id) => goTo('attendance', id)}
              />
            )}

            {view === 'students' && (
              <StudentsView refreshKey={refreshKey} />
            )}

            {view === 'attendance' && (
              <AttendanceView
                refreshKey={refreshKey}
                initialClassId={attendanceClassId}
                dirtyRef={dirtyRef}
                isTeacher={user?.role === 'TEACHER'}
              />
            )}
          </main>
        </div>

        {toastState && (
          <div
            role="status"
            className={`fixed bottom-5 left-1/2 z-[80] max-w-[90vw] -translate-x-1/2 rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-xl ${
              toastState.kind === 'error'
                ? 'bg-rose-600'
                : 'bg-slate-900'
            }`}
          >
            {toastState.message}
          </div>
        )}
      </div>
    </ToastContext.Provider>
  );
};

export default TeacherLayout;
