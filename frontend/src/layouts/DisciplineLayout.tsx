import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  Activity,
  AlertTriangle,
  BookOpen,
  Bell,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  FileText,
  HeartPulse,
  History,
  LayoutDashboard,
  Loader2,
  Menu,
  Plus,
  Printer,
  Search,
  Send,
  Shield,
  ShieldCheck,
  Stethoscope,
  X,
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';

/* ==========================================================================
   API CLIENT
   Every call below maps to a route that exists in the backend:
     /api/discipline/*   (new discipline router)
     /api/permissions    (existing: POST grants a permission)
   ========================================================================== */

const API_BASE: string =
  (import.meta as any).env?.VITE_API_URL ?? 'http://localhost:4000';

let authToken: string | null = null;

const getToken = (): string | null =>
  authToken ??
  localStorage.getItem('token') ??
  localStorage.getItem('accessToken') ??
  localStorage.getItem('authToken');

async function api<T>(
  path: string,
  options: { method?: string; body?: unknown } = {}
): Promise<T> {
  const token = getToken();
  const response = await fetch(`${API_BASE}${path}`, {
    method: options.method ?? 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });

  let payload: any = null;
  try {
    payload = await response.json();
  } catch {
    /* empty body */
  }

  if (!response.ok) {
    throw new Error(
      payload?.error?.message ?? `Request failed (${response.status})`
    );
  }
  return payload?.data as T;
}

/* ==========================================================================
   TYPES
   ========================================================================== */

type ConductStatus = 'GOOD' | 'WARNING' | 'AT_RISK' | 'CRITICAL';
type IncidentStatus = 'RECORDED' | 'REVIEWED' | 'RESOLVED' | 'DISMISSED';

interface Conduct {
  score: number;
  max: number;
  totalDeducted: number;
  deductionCount: number;
  status: ConductStatus;
}

interface StudentRow {
  id: number;
  studentNumber: string;
  firstName: string;
  lastName: string;
  parentPhoneNumber: string | null;
  parentWhatsappNumber: string | null;
  class: { id: number; name: string; level?: string };
  conduct: Conduct;
}

interface Person {
  id: number;
  firstName: string;
  lastName: string;
}

interface Rule {
  id: number;
  title: string;
  description: string | null;
  category: string;
  deductionPoints: number;
  isActive: boolean;
}

interface Deduction {
  id: number;
  studentId: number;
  incidentId: number;
  points: number;
  reason: string | null;
  createdAt: string;
  reversedAt: string | null;
  reversalReason: string | null;
  rule?: { id: number; title: string } | null;
  incident?: { id: number; title: string; date?: string };
  confirmedBy?: Person;
  reversedBy?: Person | null;
}

interface Incident {
  id: number;
  title: string;
  description: string;
  category: string;
  date: string;
  witnesses: string | null;
  status: IncidentStatus;
  decisionReason: string | null;
  ruleId: number | null;
  createdAt: string;
  student: {
    id: number;
    studentNumber: string;
    firstName: string;
    lastName: string;
    class?: { id: number; name: string };
  };
  rule: { id: number; title: string; category: string; deductionPoints: number } | null;
  responsibleStaff: Person;
  reviewedBy: Person | null;
  deduction: Deduction | null;
}

interface Sanction {
  id: number;
  title: string;
  description: string | null;
  durationDays: number | null;
  startDate: string | null;
  endDate: string | null;
  status: 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
  createdAt: string;
  student: { id: number; studentNumber: string; firstName: string; lastName: string; class?: { name: string } } | null;
  incident: { id: number; title: string } | null;
  rule: { id: number; title: string } | null;
  issuedBy: Person;
}

interface Permission {
  id: number;
  permissionType: 'GENERAL' | 'MEDICAL';
  reason: string | null;
  destination: string | null;
  departureDate: string | null;
  returnDate: string | null;
  status: 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
  cancellationReason: string | null;
  createdAt: string;
  student: { id: number; studentNumber: string; firstName: string; lastName: string; class?: { name: string } };
  grantedBy: Person;
}

interface Notice {
  id: number;
  studentId: number;
  channel: 'WHATSAPP' | 'SMS' | 'IN_APP';
  status: 'PENDING' | 'SENT' | 'FAILED' | 'READ';
  message: string;
  createdAt: string;
  sentAt: string | null;
  student: {
    id: number;
    studentNumber: string;
    firstName: string;
    lastName: string;
    parentPhoneNumber: string | null;
    parentWhatsappNumber: string | null;
  };
  sentBy: Person;
}

interface Overview {
  incidents: { recorded: number; reviewed: number; resolved: number; dismissed: number; awaitingAction: number };
  conduct: { studentsAtRisk: number; studentsCritical: number; studentsOnWarning: number; deductionsThisMonth: number; pointsDeductedThisMonth: number };
  activeSanctions: number;
  activeMedicalAndGeneralPermissions: number;
  recentActivity: { type: 'INCIDENT' | 'SANCTION' | 'PERMISSION'; id: number; at: string; text: string; studentName: string; status: string | null }[];
}

interface StudentHistory {
  student: {
    id: number;
    studentNumber: string;
    firstName: string;
    lastName: string;
    parentPhoneNumber: string | null;
    parentWhatsappNumber: string | null;
    class: { id: number; name: string };
  };
  conduct: Conduct;
  incidents: Incident[];
  deductions: Deduction[];
  sanctions: Sanction[];
  permissions: Permission[];
  notices: Notice[];
}

type SectionKey =
  | 'incidents'
  | 'conduct'
  | 'history'
  | 'rules'
  | 'sanctions'
  | 'medical'
  | 'documents'
  | 'notifications';

/* ==========================================================================
   NAVIGATION  (every item opens an overlay; nothing routes away)
   ========================================================================== */

interface NavigationItem {
  key: SectionKey | 'overview';
  label: string;
  description: string;
  icon: React.ElementType;
}

const navigationSections: { title: string; items: NavigationItem[] }[] = [
  {
    title: 'DASHBOARD',
    items: [
      { key: 'overview', label: 'Overview', description: 'Statistics, alerts and recent activity', icon: LayoutDashboard },
    ],
  },
  {
    title: 'STUDENT CONDUCT',
    items: [
      { key: 'incidents', label: 'Incidents', description: 'Record, review and decide on misconduct incidents', icon: AlertTriangle },
      { key: 'conduct', label: 'Conduct Monitoring', description: 'Conduct scores out of 40 and students at risk', icon: Activity },
      { key: 'history', label: 'Student History', description: 'Incidents, deductions and sanctions per student', icon: History },
    ],
  },
  {
    title: 'RULES & ENFORCEMENT',
    items: [
      { key: 'rules', label: 'School Rules', description: 'Administrator-defined rules and deduction values', icon: BookOpen },
      { key: 'sanctions', label: 'Sanctions', description: 'Issue and track disciplinary actions', icon: ShieldCheck },
    ],
  },
  {
    title: 'MEDICAL PERMISSIONS',
    items: [
      { key: 'medical', label: 'Medical Permissions', description: 'Grant and manage medical permissions', icon: Stethoscope },
    ],
  },
  {
    title: 'COMMUNICATION & DOCUMENTS',
    items: [
      { key: 'documents', label: 'Documents & Letters', description: 'Prepare and print disciplinary letters', icon: FileText },
      { key: 'notifications', label: 'Guardian Notifications', description: 'Track communication with guardians', icon: Bell },
    ],
  },
];

const SECTION_TITLES: Record<SectionKey, string> = {
  incidents: 'Incidents',
  conduct: 'Conduct Monitoring',
  history: 'Student History',
  rules: 'School Rules',
  sanctions: 'Sanctions',
  medical: 'Medical Permissions',
  documents: 'Documents & Letters',
  notifications: 'Guardian Notifications',
};

/* ==========================================================================
   SHARED HELPERS + UI PRIMITIVES
   ========================================================================== */

const fmtDate = (value?: string | null): string =>
  value
    ? new Date(value).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
    : '—';

const fmtDateTime = (value?: string | null): string =>
  value
    ? new Date(value).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
    : '—';

const today = (): string => new Date().toISOString().slice(0, 10);

const fullName = (p?: { firstName: string; lastName: string } | null): string =>
  p ? `${p.firstName} ${p.lastName}` : '—';

const errText = (e: unknown): string => (e instanceof Error ? e.message : 'Something went wrong');

const escapeHtml = (value: string): string =>
  value.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string));

const toPhoneDigits = (raw: string): string => {
  const digits = raw.replace(/\D/g, '');
  return digits.startsWith('0') ? `250${digits.slice(1)}` : digits; // Rwanda local format
};

const INCIDENT_STYLE: Record<IncidentStatus, string> = {
  RECORDED: 'bg-amber-50 text-amber-800 ring-amber-200',
  REVIEWED: 'bg-sky-50 text-sky-800 ring-sky-200',
  RESOLVED: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  DISMISSED: 'bg-slate-100 text-slate-600 ring-slate-200',
};

const CONDUCT_STYLE: Record<ConductStatus, { label: string; badge: string; bar: string }> = {
  GOOD: { label: 'Good (36–40)', badge: 'bg-emerald-50 text-emerald-800 ring-emerald-200', bar: 'bg-emerald-500' },
  WARNING: { label: 'Warning (30–35)', badge: 'bg-amber-50 text-amber-800 ring-amber-200', bar: 'bg-amber-500' },
  AT_RISK: { label: 'At risk (20–29)', badge: 'bg-orange-50 text-orange-800 ring-orange-200', bar: 'bg-orange-500' },
  CRITICAL: { label: 'Critical (0–19)', badge: 'bg-rose-100 text-rose-800 ring-rose-300', bar: 'bg-rose-600' },
};

const Badge: React.FC<{ className: string; children: React.ReactNode }> = ({ className, children }) => (
  <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${className}`}>
    {children}
  </span>
);

const GenericStatus: React.FC<{ status: string }> = ({ status }) => {
  const style =
    status === 'ACTIVE' || status === 'SENT'
      ? 'bg-emerald-50 text-emerald-800 ring-emerald-200'
      : status === 'PENDING'
      ? 'bg-amber-50 text-amber-800 ring-amber-200'
      : status === 'FAILED' || status === 'CANCELLED'
      ? 'bg-rose-50 text-rose-800 ring-rose-200'
      : 'bg-slate-100 text-slate-600 ring-slate-200';
  return <Badge className={style}>{status.charAt(0) + status.slice(1).toLowerCase()}</Badge>;
};

const ConductBar: React.FC<{ conduct: Conduct }> = ({ conduct }) => (
  <div className="flex items-center gap-3">
    <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-100">
      <div
        className={`h-full ${CONDUCT_STYLE[conduct.status].bar}`}
        style={{ width: `${(conduct.score / conduct.max) * 100}%` }}
      />
    </div>
    <span className="text-sm font-bold tabular-nums text-slate-800">
      {conduct.score}/{conduct.max}
    </span>
  </div>
);

const inputClass =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 disabled:bg-slate-50';

const Field: React.FC<{ label: string; hint?: string; children: React.ReactNode }> = ({ label, hint, children }) => (
  <label className="block">
    <span className="mb-1 block text-xs font-semibold text-slate-700">{label}</span>
    {children}
    {hint && <span className="mt-1 block text-[11px] text-slate-500">{hint}</span>}
  </label>
);

const Button: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'danger'; busy?: boolean }
> = ({ variant = 'primary', busy, children, className = '', disabled, ...rest }) => {
  const styles = {
    primary: 'bg-emerald-600 text-white hover:bg-emerald-700 focus-visible:ring-emerald-500',
    secondary: 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 focus-visible:ring-slate-400',
    danger: 'bg-rose-600 text-white hover:bg-rose-700 focus-visible:ring-rose-500',
  }[variant];
  return (
    <button
      type="button"
      disabled={disabled || busy}
      className={`inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50 ${styles} ${className}`}
      {...rest}
    >
      {busy && <Loader2 size={15} className="animate-spin" />}
      {children}
    </button>
  );
};

const Spinner: React.FC = () => (
  <div className="flex items-center justify-center gap-2 py-16 text-sm text-slate-500">
    <Loader2 size={18} className="animate-spin" /> Loading…
  </div>
);

const EmptyState: React.FC<{ title: string; hint?: string }> = ({ title, hint }) => (
  <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center">
    <p className="text-sm font-semibold text-slate-700">{title}</p>
    {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
  </div>
);

const ErrorBox: React.FC<{ message: string; onRetry?: () => void }> = ({ message, onRetry }) => (
  <div className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
    <span>{message}</span>
    {onRetry && (
      <Button variant="secondary" onClick={onRetry}>
        Try again
      </Button>
    )}
  </div>
);

/* Toasts */
const ToastContext = createContext<(message: string, kind?: 'ok' | 'error') => void>(() => undefined);
const useToast = () => useContext(ToastContext);

/* Generic loader hook */
function useLoad<T>(loader: () => Promise<T>, deps: React.DependencyList) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(() => {
    setLoading(true);
    setError(null);
    loader()
      .then(setData)
      .catch((e) => setError(errText(e)))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    reload();
  }, [reload]);

  return { data, loading, error, reload, setData };
}

/* Overlay */
const Overlay: React.FC<{ title: string; description?: string; onClose: () => void; children: React.ReactNode }> = ({
  title,
  description,
  onClose,
  children,
}) => {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // A nested dialog handles its own Escape first.
      if (e.key === 'Escape' && !document.querySelector('[data-nested-dialog]')) onClose();
    };
    window.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm sm:p-6"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="presentation"
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="discipline-modal-title"
        className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-slate-50 shadow-2xl"
      >
        <header className="flex shrink-0 items-start justify-between gap-4 border-b border-slate-200 bg-white px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">Discipline workspace</p>
            <h2 id="discipline-modal-title" className="mt-1 text-xl font-bold text-slate-900">{title}</h2>
            {description && <p className="mt-1 text-sm text-slate-500">{description}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close overlay"
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
          >
            <X size={20} />
          </button>
        </header>
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
        <footer className="flex shrink-0 justify-end border-t border-slate-200 bg-white px-5 py-4 sm:px-6">
          <button type="button" onClick={onClose} className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700">
            Close
          </button>
        </footer>
      </section>
    </div>
  );
};

const StudentPicker: React.FC<{
  students: StudentRow[];
  value: number | '';
  onChange: (id: number | '') => void;
  label?: string;
}> = ({ students, value, onChange, label = 'Student' }) => {
  const [query, setQuery] = useState('');
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? students.filter((s) => `${s.firstName} ${s.lastName} ${s.studentNumber} ${s.class?.name ?? ''}`.toLowerCase().includes(q))
      : students;
    return list.slice(0, 200);
  }, [students, query]);

  return (
    <Field label={label}>
      <input
        className={`${inputClass} mb-2`}
        placeholder="Search by name, number or class"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <select
        className={inputClass}
        value={value}
        onChange={(e) => onChange(e.target.value ? Number(e.target.value) : '')}
      >
        <option value="">Select a student</option>
        {filtered.map((s) => (
          <option key={s.id} value={s.id}>
            {s.firstName} {s.lastName} · {s.class?.name} · {s.studentNumber}
          </option>
        ))}
      </select>
    </Field>
  );
};

const SearchBox: React.FC<{ value: string; onChange: (v: string) => void; placeholder: string }> = ({ value, onChange, placeholder }) => (
  <div className="relative">
    <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
    <input className={`${inputClass} pl-9`} placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} />
  </div>
);

const Card: React.FC<{ title?: string; action?: React.ReactNode; children: React.ReactNode; className?: string }> = ({ title, action, children, className = '' }) => (
  <div className={`rounded-xl border border-slate-200 bg-white p-5 shadow-sm ${className}`}>
    {(title || action) && (
      <div className="mb-4 flex items-center justify-between gap-3">
        {title && <h3 className="text-sm font-bold text-slate-900">{title}</h3>}
        {action}
      </div>
    )}
    {children}
  </div>
);

/* Shared data passed to every panel */
interface PanelProps {
  students: StudentRow[];
  refreshStudents: () => void;
  openSection: (section: SectionKey, studentId?: number) => void;
  focusStudentId?: number;
  sanctionPrefill?: { studentId: number; incidentId: number } | null;
  clearSanctionPrefill: () => void;
  isAdmin: boolean;
}

/* ==========================================================================
   INCIDENTS
   ========================================================================== */

const INCIDENT_FILTERS: { value: '' | IncidentStatus; label: string }[] = [
  { value: '', label: 'All' },
  { value: 'RECORDED', label: 'Recorded' },
  { value: 'REVIEWED', label: 'Reviewed' },
  { value: 'RESOLVED', label: 'Resolved' },
  { value: 'DISMISSED', label: 'Dismissed' },
];

const IncidentsPanel: React.FC<PanelProps & { onSanction: (studentId: number, incidentId: number) => void }> = ({
  students,
  refreshStudents,
  onSanction,
}) => {
  const toast = useToast();
  const [filter, setFilter] = useState<'' | IncidentStatus>('');
  const [search, setSearch] = useState('');
  const [recording, setRecording] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const rules = useLoad(() => api<Rule[]>('/api/discipline/rules?active=true'), []);
  const list = useLoad(
    () => api<Incident[]>(`/api/discipline/incidents${filter ? `?status=${filter}` : ''}`),
    [filter]
  );

  const incidents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (list.data ?? []).filter(
      (i) => !q || `${i.title} ${fullName(i.student)} ${i.student.studentNumber} ${i.category}`.toLowerCase().includes(q)
    );
  }, [list.data, search]);

  const selected = (list.data ?? []).find((i) => i.id === selectedId) ?? null;

  const afterChange = () => {
    list.reload();
    refreshStudents();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {INCIDENT_FILTERS.map((f) => (
            <button
              key={f.label}
              type="button"
              onClick={() => setFilter(f.value)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                filter === f.value ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <Button onClick={() => setRecording(true)}>
          <Plus size={16} /> Record incident
        </Button>
      </div>

      <SearchBox value={search} onChange={setSearch} placeholder="Search by student, title or category" />

      {list.loading ? (
        <Spinner />
      ) : list.error ? (
        <ErrorBox message={list.error} onRetry={list.reload} />
      ) : incidents.length === 0 ? (
        <EmptyState title="No incidents found" hint="Record an incident to start the disciplinary workflow." />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <ul className="divide-y divide-slate-100">
            {incidents.map((i) => (
              <li key={i.id}>
                <button
                  type="button"
                  onClick={() => setSelectedId(i.id)}
                  className="flex w-full items-center gap-4 px-4 py-3.5 text-left transition hover:bg-slate-50"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-900">{i.title}</p>
                    <p className="mt-0.5 truncate text-xs text-slate-500">
                      {fullName(i.student)} · {i.student.class?.name} · {fmtDate(i.date)} · {i.rule?.title ?? i.category}
                    </p>
                  </div>
                  {i.deduction && !i.deduction.reversedAt && (
                    <span className="hidden text-xs font-bold text-rose-700 sm:block">−{i.deduction.points}</span>
                  )}
                  <Badge className={INCIDENT_STYLE[i.status]}>{i.status.charAt(0) + i.status.slice(1).toLowerCase()}</Badge>
                  <ChevronRight size={16} className="text-slate-400" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {recording && (
        <RecordIncidentDialog
          students={students}
          rules={rules.data ?? []}
          onClose={() => setRecording(false)}
          onSaved={(created) => {
            setRecording(false);
            toast('Incident recorded');
            afterChange();
            setSelectedId(created.id);
          }}
        />
      )}

      {selected && (
        <IncidentDetailDialog
          incident={selected}
          rules={rules.data ?? []}
          onClose={() => setSelectedId(null)}
          onChanged={afterChange}
          onSanction={onSanction}
        />
      )}
    </div>
  );
};

const Dialog: React.FC<{ title: string; onClose: () => void; children: React.ReactNode; wide?: boolean }> = ({ title, onClose, children, wide }) => {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div data-nested-dialog className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <button type="button" aria-label="Close dialog" onClick={onClose} className="absolute inset-0 bg-slate-950/60" />
      <div role="dialog" aria-modal="true" aria-label={title} className={`relative max-h-[92vh] w-full overflow-y-auto rounded-2xl bg-white shadow-2xl ${wide ? 'max-w-2xl' : 'max-w-lg'}`}>
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-5 py-4">
          <h3 className="text-base font-bold text-slate-900">{title}</h3>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100">
            <X size={18} />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
};

const RecordIncidentDialog: React.FC<{
  students: StudentRow[];
  rules: Rule[];
  onClose: () => void;
  onSaved: (incident: Incident) => void;
}> = ({ students, rules, onClose, onSaved }) => {
  const [studentId, setStudentId] = useState<number | ''>('');
  const [ruleId, setRuleId] = useState<number | ''>('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [witnesses, setWitnesses] = useState('');
  const [category, setCategory] = useState('');
  const [date, setDate] = useState(today());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const rule = rules.find((r) => r.id === ruleId);
  const categories = useMemo(() => Array.from(new Set(rules.map((r) => r.category))), [rules]);

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      const created = await api<Incident>('/api/discipline/incidents', {
        method: 'POST',
        body: {
          studentId,
          ruleId: ruleId || undefined,
          title,
          description,
          witnesses: witnesses.trim() || undefined,
          category: rule ? undefined : category,
          date,
        },
      });
      onSaved(created);
    } catch (e) {
      setError(errText(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog title="Record incident" onClose={onClose} wide>
      <div className="space-y-4">
        <StudentPicker students={students} value={studentId} onChange={setStudentId} />
        <Field label="Related school rule (optional)" hint="You can also attach or change the rule during review.">
          <select className={inputClass} value={ruleId} onChange={(e) => setRuleId(e.target.value ? Number(e.target.value) : '')}>
            <option value="">No rule selected yet</option>
            {rules.map((r) => (
              <option key={r.id} value={r.id}>
                {r.title} ({r.deductionPoints} pts)
              </option>
            ))}
          </select>
        </Field>
        {!rule && (
          <Field label="Category">
            <input className={inputClass} list="incident-categories" value={category} onChange={(e) => setCategory(e.target.value)} placeholder="e.g. Lateness, Property damage" />
            <datalist id="incident-categories">
              {categories.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </Field>
        )}
        <Field label="Title">
          <input className={inputClass} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Short summary of what happened" />
        </Field>
        <Field label="What happened">
          <textarea className={inputClass} rows={4} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Facts only: who, where, when and what was observed." />
        </Field>
        <Field label="Witnesses (optional)" hint="Names of staff or students who saw what happened.">
          <input className={inputClass} value={witnesses} onChange={(e) => setWitnesses(e.target.value)} />
        </Field>
        <Field label="Date of incident">
          <input type="date" className={inputClass} value={date} max={today()} onChange={(e) => setDate(e.target.value)} />
        </Field>
        {error && <ErrorBox message={error} />}
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button busy={busy} disabled={!studentId || !title.trim() || !description.trim() || (!rule && !category.trim())} onClick={submit}>
            Record incident
          </Button>
        </div>
      </div>
    </Dialog>
  );
};

const IncidentDetailDialog: React.FC<{
  incident: Incident;
  rules: Rule[];
  onClose: () => void;
  onChanged: () => void;
  onSanction: (studentId: number, incidentId: number) => void;
}> = ({ incident, rules, onClose, onChanged, onSanction }) => {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<'view' | 'confirm' | 'dismiss'>('view');
  const [ruleId, setRuleId] = useState<number | ''>(incident.ruleId ?? '');
  const [points, setPoints] = useState<string>(incident.rule ? String(incident.rule.deductionPoints) : '');
  const [reason, setReason] = useState('');

  const run = async (action: () => Promise<unknown>, success: string) => {
    setBusy(true);
    setError(null);
    try {
      await action();
      toast(success);
      setMode('view');
      onChanged();
    } catch (e) {
      setError(errText(e));
    } finally {
      setBusy(false);
    }
  };

  const chooseRule = (value: number | '') => {
    setRuleId(value);
    const rule = rules.find((r) => r.id === value);
    if (rule) setPoints(String(rule.deductionPoints));
  };

  const base = `/api/discipline/incidents/${incident.id}`;

  return (
    <Dialog title={incident.title} onClose={onClose} wide>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge className={INCIDENT_STYLE[incident.status]}>{incident.status.charAt(0) + incident.status.slice(1).toLowerCase()}</Badge>
          <span className="text-xs text-slate-500">
            {fullName(incident.student)} · {incident.student.class?.name} · {incident.student.studentNumber}
          </span>
        </div>

        <dl className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <dt className="text-xs font-semibold text-slate-500">Incident date</dt>
            <dd>{fmtDate(incident.date)}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold text-slate-500">Recorded by</dt>
            <dd>{fullName(incident.responsibleStaff)}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold text-slate-500">Rule</dt>
            <dd>{incident.rule ? `${incident.rule.title} (${incident.rule.deductionPoints} pts)` : 'Not yet attached'}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold text-slate-500">Reviewed by</dt>
            <dd>{incident.reviewedBy ? fullName(incident.reviewedBy) : '—'}</dd>
          </div>
        </dl>

        <div>
          <p className="text-xs font-semibold text-slate-500">Description</p>
          <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-slate-800">{incident.description}</p>
        </div>

        {incident.witnesses && (
          <div>
            <p className="text-xs font-semibold text-slate-500">Witnesses</p>
            <p className="mt-1 text-sm text-slate-800">{incident.witnesses}</p>
          </div>
        )}

        {incident.decisionReason && (
          <div className="rounded-lg bg-slate-50 p-3 text-sm">
            <p className="text-xs font-semibold text-slate-500">Decision</p>
            <p className="mt-1 text-slate-800">{incident.decisionReason}</p>
          </div>
        )}

        {incident.deduction && (
          <div className={`rounded-lg p-3 text-sm ${incident.deduction.reversedAt ? 'bg-slate-50 text-slate-600' : 'bg-rose-50 text-rose-900'}`}>
            {incident.deduction.reversedAt
              ? `Deduction of ${incident.deduction.points} points was reversed on ${fmtDate(incident.deduction.reversedAt)}.`
              : `${incident.deduction.points} conduct points deducted on ${fmtDate(incident.deduction.createdAt)}.`}
          </div>
        )}

        {mode === 'confirm' && (
          <div className="space-y-3 rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
            <p className="text-sm font-semibold text-emerald-900">Confirm conduct deduction</p>
            <Field label="School rule that applies">
              <select className={inputClass} value={ruleId} onChange={(e) => chooseRule(e.target.value ? Number(e.target.value) : '')}>
                <option value="">Select a rule</option>
                {rules.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.title} ({r.deductionPoints} pts)
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Points to deduct" hint="Defaults to the value set by the Administrator for this rule.">
              <input type="number" min={1} max={40} className={inputClass} value={points} onChange={(e) => setPoints(e.target.value)} />
            </Field>
            <Field label="Reason for the decision">
              <textarea className={inputClass} rows={3} value={reason} onChange={(e) => setReason(e.target.value)} />
            </Field>
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setMode('view')}>
                Back
              </Button>
              <Button
                busy={busy}
                disabled={!ruleId || !Number(points) || !reason.trim()}
                onClick={() =>
                  run(
                    () => api(`${base}/confirm-deduction`, { method: 'POST', body: { ruleId, points: Number(points), reason } }),
                    'Deduction confirmed. Student score updated.'
                  )
                }
              >
                Confirm deduction
              </Button>
            </div>
          </div>
        )}

        {mode === 'dismiss' && (
          <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-sm font-semibold text-slate-800">Dismiss incident</p>
            <Field label="Why is no deduction being made?">
              <textarea className={inputClass} rows={3} value={reason} onChange={(e) => setReason(e.target.value)} />
            </Field>
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setMode('view')}>
                Back
              </Button>
              <Button
                variant="danger"
                busy={busy}
                disabled={!reason.trim()}
                onClick={() => run(() => api(`${base}/dismiss`, { method: 'POST', body: { decisionReason: reason } }), 'Incident dismissed')}
              >
                Dismiss incident
              </Button>
            </div>
          </div>
        )}

        {error && <ErrorBox message={error} />}

        {mode === 'view' && (
          <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-4">
            {incident.status === 'RECORDED' && (
              <Button busy={busy} onClick={() => run(() => api(`${base}/review`, { method: 'POST' }), 'Incident marked as reviewed')}>
                <CheckCircle2 size={16} /> Mark as reviewed
              </Button>
            )}
            {incident.status === 'REVIEWED' && (
              <Button onClick={() => setMode('confirm')}>Confirm deduction</Button>
            )}
            {(incident.status === 'RECORDED' || incident.status === 'REVIEWED') && (
              <Button variant="secondary" onClick={() => setMode('dismiss')}>
                Dismiss
              </Button>
            )}
            {incident.status !== 'DISMISSED' && (
              <Button variant="secondary" onClick={() => onSanction(incident.student.id, incident.id)}>
                <ShieldCheck size={16} /> Apply sanction
              </Button>
            )}
          </div>
        )}
      </div>
    </Dialog>
  );
};

/* ==========================================================================
   CONDUCT MONITORING
   ========================================================================== */

const ConductPanel: React.FC<PanelProps> = ({ students, refreshStudents, openSection }) => {
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'ALL' | ConductStatus>('ALL');
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students
      .filter((s) => (filter === 'ALL' ? true : s.conduct.status === filter))
      .filter((s) => !q || `${s.firstName} ${s.lastName} ${s.studentNumber} ${s.class?.name}`.toLowerCase().includes(q))
      .sort((a, b) => a.conduct.score - b.conduct.score);
  }, [students, search, filter]);

  const counts = useMemo(
    () => ({
      CRITICAL: students.filter((s) => s.conduct.status === 'CRITICAL').length,
      AT_RISK: students.filter((s) => s.conduct.status === 'AT_RISK').length,
      WARNING: students.filter((s) => s.conduct.status === 'WARNING').length,
      GOOD: students.filter((s) => s.conduct.status === 'GOOD').length,
    }),
    [students]
  );

  const detail = useLoad(
    () => (selectedId ? api<{ student: StudentRow; conduct: Conduct; deductions: Deduction[] }>(`/api/discipline/conduct/students/${selectedId}`) : Promise.resolve(null)),
    [selectedId]
  );

  const [reversingId, setReversingId] = useState<number | null>(null);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);

  const reverse = async (id: number) => {
    setBusy(true);
    try {
      await api(`/api/discipline/deductions/${id}/reverse`, { method: 'POST', body: { reason } });
      toast('Deduction reversed. Score restored.');
      setReversingId(null);
      setReason('');
      detail.reload();
      refreshStudents();
    } catch (e) {
      toast(errText(e), 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
        <p className="text-sm font-semibold text-amber-900">Conduct scoring policy</p>
        <p className="mt-1 text-sm leading-6 text-amber-800">
          Each student starts at 40/40. The score drops only when a deduction is confirmed against an incident and an approved school rule. Recording an incident never deducts marks by itself. The score can never go below 0 or above 40.
        </p>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {(['CRITICAL', 'AT_RISK', 'WARNING', 'GOOD'] as ConductStatus[]).map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setFilter(filter === status ? 'ALL' : status)}
            className={`rounded-xl border p-4 text-left transition ${filter === status ? 'border-slate-900 bg-white shadow' : 'border-slate-200 bg-white hover:border-slate-300'}`}
          >
            <p className="text-2xl font-extrabold tabular-nums text-slate-900">{counts[status]}</p>
            <p className="mt-0.5 text-xs font-semibold text-slate-500">{CONDUCT_STYLE[status].label}</p>
          </button>
        ))}
      </div>

      <SearchBox value={search} onChange={setSearch} placeholder="Search students" />

      {rows.length === 0 ? (
        <EmptyState title="No students match" hint="Change the filter or search term." />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold text-slate-500">
              <tr>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Class</th>
                <th className="px-4 py-3">Conduct</th>
                <th className="px-4 py-3">Deductions</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((s) => (
                <tr key={s.id} onClick={() => setSelectedId(s.id)} className="cursor-pointer transition hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-900">
                    {fullName(s)}
                    <span className="block text-xs font-normal text-slate-500">{s.studentNumber}</span>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{s.class?.name}</td>
                  <td className="px-4 py-3">
                    <ConductBar conduct={s.conduct} />
                  </td>
                  <td className="px-4 py-3 text-slate-600">{s.conduct.deductionCount}</td>
                  <td className="px-4 py-3">
                    <Badge className={CONDUCT_STYLE[s.conduct.status].badge}>{CONDUCT_STYLE[s.conduct.status].label}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selectedId && (
        <Dialog title="Conduct record" onClose={() => setSelectedId(null)} wide>
          {detail.loading || !detail.data ? (
            detail.error ? <ErrorBox message={detail.error} onRetry={detail.reload} /> : <Spinner />
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-bold text-slate-900">{fullName(detail.data.student)}</p>
                  <p className="text-xs text-slate-500">{detail.data.student.class?.name}</p>
                </div>
                <ConductBar conduct={detail.data.conduct} />
              </div>

              {detail.data.deductions.length === 0 ? (
                <EmptyState title="Full marks" hint="No confirmed deductions. Score is 40/40." />
              ) : (
                <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                  {detail.data.deductions.map((d) => (
                    <li key={d.id} className="space-y-2 p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className={`text-sm font-semibold ${d.reversedAt ? 'text-slate-400 line-through' : 'text-slate-900'}`}>
                            {d.incident?.title}
                          </p>
                          <p className="text-xs text-slate-500">
                            {d.rule?.title ?? 'Rule removed'} · confirmed by {fullName(d.confirmedBy)} on {fmtDate(d.createdAt)}
                          </p>
                          {d.reason && <p className="mt-1 text-xs text-slate-600">{d.reason}</p>}
                          {d.reversedAt && (
                            <p className="mt-1 text-xs text-slate-500">
                              Reversed {fmtDate(d.reversedAt)} by {fullName(d.reversedBy)}: {d.reversalReason}
                            </p>
                          )}
                        </div>
                        <span className={`text-sm font-bold tabular-nums ${d.reversedAt ? 'text-slate-400' : 'text-rose-700'}`}>−{d.points}</span>
                      </div>
                      {!d.reversedAt &&
                        (reversingId === d.id ? (
                          <div className="space-y-2">
                            <input className={inputClass} placeholder="Why is this deduction being reversed?" value={reason} onChange={(e) => setReason(e.target.value)} />
                            <div className="flex justify-end gap-2">
                              <Button variant="secondary" onClick={() => setReversingId(null)}>
                                Cancel
                              </Button>
                              <Button variant="danger" busy={busy} disabled={!reason.trim()} onClick={() => reverse(d.id)}>
                                Reverse deduction
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <button type="button" onClick={() => { setReversingId(d.id); setReason(''); }} className="text-xs font-semibold text-slate-500 underline hover:text-slate-800">
                            Reverse this deduction
                          </button>
                        ))}
                    </li>
                  ))}
                </ul>
              )}

              <div className="flex justify-end">
                <Button variant="secondary" onClick={() => { setSelectedId(null); openSection('history', selectedId); }}>
                  <History size={16} /> Full history
                </Button>
              </div>
            </div>
          )}
        </Dialog>
      )}
    </div>
  );
};

/* ==========================================================================
   SCHOOL RULES (read-only for Discipline Staff)
   ========================================================================== */

const RulesPanel: React.FC<PanelProps> = () => {
  const [search, setSearch] = useState('');
  const rules = useLoad(() => api<Rule[]>('/api/discipline/rules?active=true'), []);

  const grouped = useMemo(() => {
    const q = search.trim().toLowerCase();
    const map = new Map<string, Rule[]>();
    for (const r of rules.data ?? []) {
      if (q && !`${r.title} ${r.category} ${r.description ?? ''}`.toLowerCase().includes(q)) continue;
      map.set(r.category, [...(map.get(r.category) ?? []), r]);
    }
    return Array.from(map.entries());
  }, [rules.data, search]);

  if (rules.loading) return <Spinner />;
  if (rules.error) return <ErrorBox message={rules.error} onRetry={rules.reload} />;

  return (
    <div className="space-y-5">
      <p className="max-w-2xl text-sm text-slate-600">
        Rules and deduction values are set by the Administrator. When you confirm a deduction, the points below are applied to the student’s 40-mark conduct score.
      </p>
      <SearchBox value={search} onChange={setSearch} placeholder="Search rules" />
      {grouped.length === 0 ? (
        <EmptyState title="No rules available" hint="Ask the Administrator to define school rules and deduction values." />
      ) : (
        grouped.map(([category, items]) => (
          <section key={category}>
            <h3 className="mb-2 text-sm font-bold text-slate-800">{category}</h3>
            <ul className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200 bg-white">
              {items.map((r) => (
                <li key={r.id} className="flex items-start justify-between gap-4 p-4">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900">{r.title}</p>
                    {r.description && <p className="mt-1 text-xs leading-5 text-slate-600">{r.description}</p>}
                  </div>
                  <span className="shrink-0 rounded-lg bg-rose-50 px-2.5 py-1 text-sm font-bold tabular-nums text-rose-700">−{r.deductionPoints}</span>
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </div>
  );
};

/* ==========================================================================
   SANCTIONS
   ========================================================================== */

const SanctionsPanel: React.FC<PanelProps> = ({ students, sanctionPrefill, clearSanctionPrefill }) => {
  const toast = useToast();
  const [filter, setFilter] = useState<'' | Sanction['status']>('');
  const [creating, setCreating] = useState<boolean>(!!sanctionPrefill);
  const sanctions = useLoad(() => api<Sanction[]>(`/api/discipline/sanctions${filter ? `?status=${filter}` : ''}`), [filter]);

  const setStatus = async (id: number, status: Sanction['status']) => {
    try {
      await api(`/api/discipline/sanctions/${id}/status`, { method: 'PATCH', body: { status } });
      toast('Sanction updated');
      sanctions.reload();
    } catch (e) {
      toast(errText(e), 'error');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-1.5">
          {(['', 'ACTIVE', 'COMPLETED', 'CANCELLED'] as const).map((f) => (
            <button
              key={f || 'ALL'}
              type="button"
              onClick={() => setFilter(f)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${filter === f ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100'}`}
            >
              {f ? f.charAt(0) + f.slice(1).toLowerCase() : 'All'}
            </button>
          ))}
        </div>
        <Button onClick={() => setCreating(true)}>
          <Plus size={16} /> Issue sanction
        </Button>
      </div>

      {sanctions.loading ? (
        <Spinner />
      ) : sanctions.error ? (
        <ErrorBox message={sanctions.error} onRetry={sanctions.reload} />
      ) : (sanctions.data ?? []).length === 0 ? (
        <EmptyState title="No sanctions" hint="Sanctions are issued separately from conduct deductions." />
      ) : (
        <ul className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          {(sanctions.data ?? []).map((s) => (
            <li key={s.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-slate-900">{s.title}</p>
                  <GenericStatus status={s.status} />
                </div>
                <p className="mt-0.5 text-xs text-slate-500">
                  {fullName(s.student)} · {s.student?.class?.name}
                  {s.durationDays ? ` · ${s.durationDays} day(s)` : ''}
                  {s.startDate ? ` · from ${fmtDate(s.startDate)}` : ''}
                  {s.endDate ? ` to ${fmtDate(s.endDate)}` : ''}
                </p>
                {(s.incident || s.rule) && (
                  <p className="text-xs text-slate-500">
                    {s.incident ? `Incident: ${s.incident.title}` : ''}
                    {s.incident && s.rule ? ' · ' : ''}
                    {s.rule ? `Rule: ${s.rule.title}` : ''}
                  </p>
                )}
                <p className="text-xs text-slate-500">Authorized by {fullName(s.issuedBy)} on {fmtDate(s.createdAt)}</p>
                {s.description && <p className="mt-1 text-xs text-slate-600">{s.description}</p>}
              </div>
              {s.status === 'ACTIVE' && (
                <div className="flex shrink-0 gap-2">
                  <Button variant="secondary" onClick={() => setStatus(s.id, 'COMPLETED')}>
                    Mark completed
                  </Button>
                  <Button variant="secondary" onClick={() => setStatus(s.id, 'CANCELLED')}>
                    Cancel
                  </Button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      {creating && (
        <IssueSanctionDialog
          students={students}
          prefill={sanctionPrefill ?? null}
          onClose={() => { setCreating(false); clearSanctionPrefill(); }}
          onSaved={() => {
            setCreating(false);
            clearSanctionPrefill();
            toast('Sanction issued');
            sanctions.reload();
          }}
        />
      )}
    </div>
  );
};

const SANCTION_TYPES = ['Verbal warning', 'Written warning', 'Detention', 'Community service', 'Counselling referral', 'Parent meeting', 'Suspension', 'Other'];

const IssueSanctionDialog: React.FC<{
  students: StudentRow[];
  prefill: { studentId: number; incidentId: number } | null;
  onClose: () => void;
  onSaved: () => void;
}> = ({ students, prefill, onClose, onSaved }) => {
  const [studentId, setStudentId] = useState<number | ''>(prefill?.studentId ?? '');
  const [incidentId, setIncidentId] = useState<number | ''>(prefill?.incidentId ?? '');
  const [sanctionType, setSanctionType] = useState('');
  const [customType, setCustomType] = useState('');
  const [ruleId, setRuleId] = useState<number | ''>('');
  const [description, setDescription] = useState('');
  const [durationDays, setDurationDays] = useState('');
  const [startDate, setStartDate] = useState(today());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const rules = useLoad(() => api<Rule[]>('/api/discipline/rules?active=true'), []);
  const title = sanctionType === 'Other' ? customType.trim() : sanctionType;

  const incidents = useLoad(
    () => (studentId ? api<Incident[]>(`/api/discipline/incidents?studentId=${studentId}`) : Promise.resolve([] as Incident[])),
    [studentId]
  );

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      await api('/api/discipline/sanctions', {
        method: 'POST',
        body: {
          studentId,
          incidentId: incidentId || undefined,
          ruleId: ruleId || undefined,
          title,
          description,
          durationDays: durationDays ? Number(durationDays) : undefined,
          startDate: startDate || undefined,
        },
      });
      onSaved();
    } catch (e) {
      setError(errText(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog title="Issue sanction" onClose={onClose} wide>
      <div className="space-y-4">
        <StudentPicker students={students} value={studentId} onChange={(v) => { setStudentId(v); setIncidentId(''); }} />
        <Field label="Linked incident (optional)">
          <select className={inputClass} value={incidentId} onChange={(e) => setIncidentId(e.target.value ? Number(e.target.value) : '')} disabled={!studentId}>
            <option value="">Not linked to an incident</option>
            {(incidents.data ?? []).map((i) => (
              <option key={i.id} value={i.id}>
                {fmtDate(i.date)} · {i.title}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Applicable rule (optional)">
          <select className={inputClass} value={ruleId} onChange={(e) => setRuleId(e.target.value ? Number(e.target.value) : '')}>
            <option value="">Not linked to a rule</option>
            {(rules.data ?? []).map((r) => (
              <option key={r.id} value={r.id}>
                {r.title}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Sanction type">
          <select className={inputClass} value={sanctionType} onChange={(e) => setSanctionType(e.target.value)}>
            <option value="">Select a sanction type</option>
            {SANCTION_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </Field>
        {sanctionType === 'Other' && (
          <Field label="Describe the sanction type">
            <input className={inputClass} value={customType} onChange={(e) => setCustomType(e.target.value)} />
          </Field>
        )}
        <div className="grid grid-cols-2 gap-3">
          <Field label="Duration (days)">
            <input type="number" min={0} max={365} className={inputClass} value={durationDays} onChange={(e) => setDurationDays(e.target.value)} />
          </Field>
          <Field label="Start date">
            <input type="date" className={inputClass} value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          </Field>
        </div>
        <Field label="Reason for the sanction" hint="You will be recorded as the authorizing staff member.">
          <textarea className={inputClass} rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
        </Field>
        {error && <ErrorBox message={error} />}
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button busy={busy} disabled={!studentId || !title || !description.trim()} onClick={submit}>
            Issue sanction
          </Button>
        </div>
      </div>
    </Dialog>
  );
};

/* ==========================================================================
   MEDICAL PERMISSIONS
   ========================================================================== */

const MedicalPanel: React.FC<PanelProps> = ({ students }) => {
  const toast = useToast();
  const [granting, setGranting] = useState(false);
  const [filter, setFilter] = useState<'' | Permission['status']>('ACTIVE');
  const [actionId, setActionId] = useState<number | null>(null);
  const [reason, setReason] = useState('');

  const permissions = useLoad(
    () => api<Permission[]>(`/api/discipline/permissions?type=MEDICAL${filter ? `&status=${filter}` : ''}`),
    [filter]
  );

  const act = async (id: number, kind: 'cancel' | 'complete') => {
    try {
      await api(`/api/discipline/permissions/${id}/${kind}`, { method: 'PATCH', body: kind === 'cancel' ? { reason } : undefined });
      toast(kind === 'cancel' ? 'Permission cancelled' : 'Permission completed');
      setActionId(null);
      setReason('');
      permissions.reload();
    } catch (e) {
      toast(errText(e), 'error');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-1.5">
          {(['ACTIVE', 'COMPLETED', 'CANCELLED', ''] as const).map((f) => (
            <button
              key={f || 'ALL'}
              type="button"
              onClick={() => setFilter(f)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${filter === f ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100'}`}
            >
              {f ? f.charAt(0) + f.slice(1).toLowerCase() : 'All'}
            </button>
          ))}
        </div>
        <Button onClick={() => setGranting(true)}>
          <Stethoscope size={16} /> Grant medical permission
        </Button>
      </div>

      {permissions.loading ? (
        <Spinner />
      ) : permissions.error ? (
        <ErrorBox message={permissions.error} onRetry={permissions.reload} />
      ) : (permissions.data ?? []).length === 0 ? (
        <EmptyState title="No medical permissions" hint="Granted permissions appear here with their return status." />
      ) : (
        <ul className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          {(permissions.data ?? []).map((p) => (
            <li key={p.id} className="space-y-2 p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-slate-900">{fullName(p.student)}</p>
                    <GenericStatus status={p.status} />
                  </div>
                  <p className="text-xs text-slate-500">
                    {p.student.class?.name} · {p.destination || 'Destination not specified'}
                  </p>
                  <p className="mt-1 text-xs text-slate-600">{p.reason}</p>
                  <p className="mt-1 text-xs text-slate-500">
                    {fmtDateTime(p.departureDate)} → {fmtDateTime(p.returnDate)} · granted by {fullName(p.grantedBy)}
                  </p>
                  {p.cancellationReason && <p className="mt-1 text-xs text-rose-700">Cancelled: {p.cancellationReason}</p>}
                </div>
                {p.status === 'ACTIVE' && actionId !== p.id && (
                  <div className="flex shrink-0 gap-2">
                    <Button variant="secondary" onClick={() => act(p.id, 'complete')}>
                      Student returned
                    </Button>
                    <Button variant="secondary" onClick={() => { setActionId(p.id); setReason(''); }}>
                      Cancel
                    </Button>
                  </div>
                )}
              </div>
              {actionId === p.id && (
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input className={inputClass} placeholder="Reason for cancelling" value={reason} onChange={(e) => setReason(e.target.value)} />
                  <Button variant="danger" disabled={!reason.trim()} onClick={() => act(p.id, 'cancel')}>
                    Cancel permission
                  </Button>
                  <Button variant="secondary" onClick={() => setActionId(null)}>
                    Keep
                  </Button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      {granting && (
        <GrantMedicalDialog
          students={students}
          onClose={() => setGranting(false)}
          onSaved={() => {
            setGranting(false);
            toast('Medical permission granted');
            permissions.reload();
          }}
        />
      )}
    </div>
  );
};

const GrantMedicalDialog: React.FC<{ students: StudentRow[]; onClose: () => void; onSaved: () => void }> = ({ students, onClose, onSaved }) => {
  const nowLocal = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  const [studentId, setStudentId] = useState<number | ''>('');
  const [reason, setReason] = useState('');
  const [destination, setDestination] = useState('');
  const [departure, setDeparture] = useState(nowLocal());
  const [returnAt, setReturnAt] = useState(nowLocal());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      await api('/api/permissions', {
        method: 'POST',
        body: {
          studentId,
          permissionType: 'MEDICAL',
          reason,
          destination: destination || undefined,
          departureDate: new Date(departure).toISOString(),
          returnDate: new Date(returnAt).toISOString(),
        },
      });
      onSaved();
    } catch (e) {
      setError(errText(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog title="Grant medical permission" onClose={onClose} wide>
      <div className="space-y-4">
        <StudentPicker students={students} value={studentId} onChange={setStudentId} />
        <Field label="Medical reason">
          <textarea className={inputClass} rows={3} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Symptoms or reason for treatment" />
        </Field>
        <Field label="Hospital or clinic">
          <input className={inputClass} value={destination} onChange={(e) => setDestination(e.target.value)} placeholder="Where the student is going" />
        </Field>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Leaves school">
            <input type="datetime-local" className={inputClass} value={departure} onChange={(e) => setDeparture(e.target.value)} />
          </Field>
          <Field label="Expected back">
            <input type="datetime-local" className={inputClass} value={returnAt} min={departure} onChange={(e) => setReturnAt(e.target.value)} />
          </Field>
        </div>
        {error && <ErrorBox message={error} />}
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button busy={busy} disabled={!studentId || !reason.trim() || !departure || !returnAt} onClick={submit}>
            Grant permission
          </Button>
        </div>
      </div>
    </Dialog>
  );
};

/* ==========================================================================
   STUDENT HISTORY
   ========================================================================== */

type TimelineEntry = { at: string; kind: string; tone: string; title: string; detail: string };

const buildTimeline = (h: StudentHistory): TimelineEntry[] =>
  [
    ...h.incidents.map((i) => ({
      at: i.date, kind: 'Incident', tone: 'bg-amber-100 text-amber-900', title: i.title,
      detail: `${i.status.charAt(0) + i.status.slice(1).toLowerCase()} · ${i.rule?.title ?? i.category} · recorded by ${fullName(i.responsibleStaff)}${i.reviewedBy ? `, reviewed by ${fullName(i.reviewedBy)}` : ''}`,
    })),
    ...h.deductions.map((d) => ({
      at: d.createdAt, kind: 'Deduction', tone: 'bg-rose-100 text-rose-900',
      title: `−${d.points} points${d.reversedAt ? ' (reversed)' : ''}`,
      detail: `${d.incident?.title ?? ''} · confirmed by ${fullName(d.confirmedBy)}`,
    })),
    ...h.sanctions.map((s) => ({
      at: s.createdAt, kind: 'Sanction', tone: 'bg-violet-100 text-violet-900', title: s.title,
      detail: `${s.status.charAt(0) + s.status.slice(1).toLowerCase()}${s.durationDays ? ` · ${s.durationDays} day(s)` : ''} · issued by ${fullName(s.issuedBy)}`,
    })),
    ...h.permissions.map((p) => ({
      at: p.createdAt, kind: p.permissionType === 'MEDICAL' ? 'Medical' : 'Permission', tone: 'bg-sky-100 text-sky-900',
      title: p.reason ?? 'Permission', detail: `${p.status.charAt(0) + p.status.slice(1).toLowerCase()} · granted by ${fullName(p.grantedBy)}`,
    })),
    ...h.notices.map((n) => ({
      at: n.createdAt, kind: 'Guardian notice', tone: 'bg-slate-200 text-slate-800', title: n.message,
      detail: `${n.channel === 'WHATSAPP' ? 'WhatsApp' : 'SMS'} · ${n.status.charAt(0) + n.status.slice(1).toLowerCase()}`,
    })),
  ].sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime());

const HistoryPanel: React.FC<PanelProps> = ({ students, focusStudentId }) => {
  const [studentId, setStudentId] = useState<number | ''>(focusStudentId ?? '');
  const history = useLoad(
    () => (studentId ? api<StudentHistory>(`/api/discipline/students/${studentId}/history`) : Promise.resolve(null)),
    [studentId]
  );
  const [typeFilter, setTypeFilter] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const timeline = useMemo(() => {
    if (!history.data) return [];
    const start = from ? new Date(`${from}T00:00:00`).getTime() : -Infinity;
    const end = to ? new Date(`${to}T23:59:59`).getTime() : Infinity;
    return buildTimeline(history.data).filter((t) => {
      const at = new Date(t.at).getTime();
      return at >= start && at <= end && (!typeFilter || t.kind === typeFilter);
    });
  }, [history.data, typeFilter, from, to]);

  return (
    <div className="space-y-5">
      <Card>
        <StudentPicker students={students} value={studentId} onChange={setStudentId} />
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Field label="Record type">
            <select className={inputClass} value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
              <option value="">All records</option>
              {['Incident', 'Deduction', 'Sanction', 'Medical', 'Permission', 'Guardian notice'].map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </select>
          </Field>
          <Field label="From">
            <input type="date" className={inputClass} value={from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} />
          </Field>
          <Field label="To">
            <input type="date" className={inputClass} value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} />
          </Field>
        </div>
      </Card>

      {!studentId ? (
        <EmptyState title="Select a student" hint="Their complete incident, deduction, sanction and permission record will appear here." />
      ) : history.loading ? (
        <Spinner />
      ) : history.error ? (
        <ErrorBox message={history.error} onRetry={history.reload} />
      ) : history.data ? (
        <>
          <Card>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-base font-bold text-slate-900">{fullName(history.data.student)}</p>
                <p className="text-xs text-slate-500">{history.data.student.class?.name} · {history.data.student.studentNumber}</p>
              </div>
              <div className="flex items-center gap-4">
                <ConductBar conduct={history.data.conduct} />
                <Badge className={CONDUCT_STYLE[history.data.conduct.status].badge}>{CONDUCT_STYLE[history.data.conduct.status].label}</Badge>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                ['Incidents', history.data.incidents.length],
                ['Deductions', history.data.deductions.filter((d) => !d.reversedAt).length],
                ['Sanctions', history.data.sanctions.length],
                ['Permissions', history.data.permissions.length],
              ].map(([label, count]) => (
                <div key={label as string} className="rounded-lg bg-slate-50 px-3 py-2.5">
                  <p className="text-lg font-extrabold tabular-nums text-slate-900">{count}</p>
                  <p className="text-xs text-slate-500">{label}</p>
                </div>
              ))}
            </div>
          </Card>

          {timeline.length === 0 ? (
            <EmptyState title="No matching records" hint="Nothing has been recorded for this student, or the filters exclude it." />
          ) : (
            <ol className="space-y-3">
              {timeline.map((t, idx) => (
                <li key={idx} className="flex gap-3 rounded-xl border border-slate-200 bg-white p-4">
                  <span className={`h-fit shrink-0 rounded-md px-2 py-1 text-[11px] font-bold ${t.tone}`}>{t.kind}</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-900">{t.title}</p>
                    <p className="text-xs text-slate-500">{t.detail}</p>
                  </div>
                  <span className="shrink-0 text-xs text-slate-500">{fmtDate(t.at)}</span>
                </li>
              ))}
            </ol>
          )}
        </>
      ) : null}
    </div>
  );
};

/* ==========================================================================
   DOCUMENTS & LETTERS
   ========================================================================== */

type TemplateKey = 'warning' | 'deduction' | 'sanction' | 'medical';

const TEMPLATES: { key: TemplateKey; label: string }[] = [
  { key: 'warning', label: 'Warning letter' },
  { key: 'deduction', label: 'Conduct deduction notice' },
  { key: 'sanction', label: 'Sanction notice' },
  { key: 'medical', label: 'Medical permission slip' },
];

const SCHOOL_NAME = 'iMBONi School';

const DocumentsPanel: React.FC<PanelProps & { staffName: string }> = ({ students, focusStudentId, staffName }) => {
  const toast = useToast();
  const [studentId, setStudentId] = useState<number | ''>(focusStudentId ?? '');
  const [template, setTemplate] = useState<TemplateKey>('warning');
  const [recordId, setRecordId] = useState<number | ''>('');
  const [body, setBody] = useState('');

  const history = useLoad(
    () => (studentId ? api<StudentHistory>(`/api/discipline/students/${studentId}/history`) : Promise.resolve(null)),
    [studentId]
  );

  const records = useMemo(() => {
    const h = history.data;
    if (!h) return [] as { id: number; label: string }[];
    if (template === 'warning') return h.incidents.map((i) => ({ id: i.id, label: `${fmtDate(i.date)} · ${i.title}` }));
    if (template === 'deduction') return h.deductions.filter((d) => !d.reversedAt).map((d) => ({ id: d.id, label: `−${d.points} · ${d.incident?.title ?? ''}` }));
    if (template === 'sanction') return h.sanctions.map((s) => ({ id: s.id, label: `${fmtDate(s.createdAt)} · ${s.title}` }));
    return h.permissions.filter((p) => p.permissionType === 'MEDICAL').map((p) => ({ id: p.id, label: `${fmtDate(p.createdAt)} · ${p.reason ?? 'Medical'}` }));
  }, [history.data, template]);

  useEffect(() => setRecordId(''), [template, studentId]);

  useEffect(() => {
    const h = history.data;
    if (!h) {
      setBody('');
      return;
    }
    const name = fullName(h.student);
    const cls = h.student.class?.name ?? '';
    const greeting = `Dear Parent/Guardian of ${name} (${cls}),`;
    const sign = `Yours faithfully,\n${staffName}\nDiscipline Department, ${SCHOOL_NAME}`;
    const date = fmtDate(new Date().toISOString());

    if (template === 'warning') {
      const i = h.incidents.find((x) => x.id === recordId);
      setBody(`${date}\n\n${greeting}\n\nWe are writing to inform you of a disciplinary matter concerning your child${i ? `: "${i.title}", which occurred on ${fmtDate(i.date)}` : ''}.\n\n${i ? i.description + '\n\n' : ''}Please note that repeated breaches of school rules lead to further action. We kindly ask for your support in guiding ${h.student.firstName}.\n\nYou are welcome to meet the Discipline Department to discuss this matter.\n\n${sign}`);
    } else if (template === 'deduction') {
      const d = h.deductions.find((x) => x.id === recordId);
      setBody(`${date}\n\n${greeting}\n\nThis letter confirms that ${d ? d.points : '___'} conduct mark(s) have been deducted following the incident "${d?.incident?.title ?? '___'}"${d?.rule ? ` (rule: ${d.rule.title})` : ''}.\n\nCurrent conduct score: ${h.conduct.score} out of ${h.conduct.max}.\n\n${sign}`);
    } else if (template === 'sanction') {
      const s = h.sanctions.find((x) => x.id === recordId);
      setBody(`${date}\n\n${greeting}\n\nThe school has applied the following sanction to your child: ${s?.title ?? '___'}.\n\n${s?.durationDays ? `Duration: ${s.durationDays} day(s)` : ''}${s?.startDate ? `\nStarting: ${fmtDate(s.startDate)}` : ''}${s?.endDate ? `\nUntil: ${fmtDate(s.endDate)}` : ''}\n\n${s?.description ?? ''}\n\nPlease contact the Discipline Department if you wish to discuss this decision.\n\n${sign}`);
    } else {
      const p = h.permissions.find((x) => x.id === recordId);
      setBody(`${date}\n\nMEDICAL PERMISSION\n\nStudent: ${name} (${cls}, ${h.student.studentNumber})\nReason: ${p?.reason ?? '___'}\nDestination: ${p?.destination ?? '___'}\nLeaves school: ${p ? fmtDateTime(p.departureDate) : '___'}\nExpected back: ${p ? fmtDateTime(p.returnDate) : '___'}\n\nAuthorised by: ${staffName}, Discipline Department, ${SCHOOL_NAME}`);
    }
  }, [history.data, template, recordId, staffName]);

  const print = () => {
    const w = window.open('', '_blank', 'width=800,height=900');
    if (!w) return;
    api('/api/discipline/documents/log', {
      method: 'POST',
      body: { studentId, template, recordId: recordId || undefined },
    }).catch(() => toast('Letter opened, but the print could not be logged', 'error'));
    w.document.write(
      `<!doctype html><html><head><title>${escapeHtml(TEMPLATES.find((t) => t.key === template)?.label ?? 'Letter')}</title>` +
        `<style>body{font-family:Georgia,'Times New Roman',serif;max-width:680px;margin:48px auto;color:#111;line-height:1.6;font-size:14px}` +
        `h1{font-size:20px;margin:0}.head{border-bottom:2px solid #111;padding-bottom:12px;margin-bottom:28px}pre{font-family:inherit;white-space:pre-wrap;margin:0}</style></head>` +
        `<body><div class="head"><h1>${escapeHtml(SCHOOL_NAME)}</h1><div>Discipline Department</div></div><pre>${escapeHtml(body)}</pre>` +
        `<script>window.onload=function(){window.print()}</script></body></html>`
    );
    w.document.close();
  };

  return (
    <div className="space-y-5">
      <Card>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <StudentPicker students={students} value={studentId} onChange={setStudentId} />
          <div className="space-y-4">
            <Field label="Letter type">
              <select className={inputClass} value={template} onChange={(e) => setTemplate(e.target.value as TemplateKey)}>
                {TEMPLATES.map((t) => (
                  <option key={t.key} value={t.key}>
                    {t.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Record to include">
              <select className={inputClass} value={recordId} onChange={(e) => setRecordId(e.target.value ? Number(e.target.value) : '')} disabled={!studentId}>
                <option value="">Choose a record</option>
                {records.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.label}
                  </option>
                ))}
              </select>
            </Field>
          </div>
        </div>
      </Card>

      {!studentId ? (
        <EmptyState title="Select a student to prepare a letter" />
      ) : history.loading ? (
        <Spinner />
      ) : history.error ? (
        <ErrorBox message={history.error} onRetry={history.reload} />
      ) : (
        <Card
          title="Letter preview"
          action={
            <Button onClick={print} disabled={!body.trim()}>
              <Printer size={16} /> Print letter
            </Button>
          }
        >
          <textarea className={`${inputClass} min-h-[380px] font-serif leading-6`} value={body} onChange={(e) => setBody(e.target.value)} />
          <p className="mt-2 text-xs text-slate-500">You can edit the text before printing.</p>
        </Card>
      )}
    </div>
  );
};

/* ==========================================================================
   GUARDIAN NOTIFICATIONS
   ========================================================================== */

const NoticeStatus: React.FC<{ status: Notice['status'] }> = ({ status }) => {
  const map: Record<Notice['status'], { label: string; style: string }> = {
    PENDING: { label: 'Prepared, not confirmed sent', style: 'bg-amber-50 text-amber-800 ring-amber-200' },
    SENT: { label: 'Sent (confirmed by staff)', style: 'bg-emerald-50 text-emerald-800 ring-emerald-200' },
    FAILED: { label: 'Not sent', style: 'bg-rose-50 text-rose-800 ring-rose-200' },
    READ: { label: 'Read', style: 'bg-slate-100 text-slate-600 ring-slate-200' },
  };
  return <Badge className={map[status].style}>{map[status].label}</Badge>;
};

const NotificationsPanel: React.FC<PanelProps> = ({ students }) => {
  const toast = useToast();
  const [filter, setFilter] = useState<'' | 'PENDING' | 'SENT' | 'FAILED'>('');
  const [composing, setComposing] = useState(false);
  const notices = useLoad(() => api<Notice[]>(`/api/discipline/notices${filter ? `?status=${filter}` : ''}`), [filter]);

  const mark = async (id: number, status: 'SENT' | 'FAILED') => {
    try {
      await api(`/api/discipline/notices/${id}/status`, { method: 'PATCH', body: { status } });
      notices.reload();
    } catch (e) {
      toast(errText(e), 'error');
    }
  };

  const openChannel = (n: Notice) => {
    const raw = n.channel === 'WHATSAPP' ? n.student.parentWhatsappNumber ?? n.student.parentPhoneNumber : n.student.parentPhoneNumber;
    if (!raw) {
      toast('No guardian phone number on file', 'error');
      return;
    }
    const phone = toPhoneDigits(raw);
    const text = encodeURIComponent(n.message);
    window.open(n.channel === 'WHATSAPP' ? `https://wa.me/${phone}?text=${text}` : `sms:+${phone}?body=${text}`, '_blank');
  };

  return (
    <div className="space-y-5">
      <p className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600">
        iMBONi does not send these messages automatically. Each one opens in your WhatsApp or SMS app using the guardian number on the student record, and is shown as sent only after you confirm it.
      </p>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-1.5">
          {(['', 'PENDING', 'SENT', 'FAILED'] as const).map((f) => (
            <button
              key={f || 'ALL'}
              type="button"
              onClick={() => setFilter(f)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${filter === f ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100'}`}
            >
              {f ? f.charAt(0) + f.slice(1).toLowerCase() : 'All'}
            </button>
          ))}
        </div>
        <Button onClick={() => setComposing(true)}>
          <Send size={16} /> New guardian message
        </Button>
      </div>

      {notices.loading ? (
        <Spinner />
      ) : notices.error ? (
        <ErrorBox message={notices.error} onRetry={notices.reload} />
      ) : (notices.data ?? []).length === 0 ? (
        <EmptyState title="No guardian messages yet" hint="Messages you prepare here are logged so there is a record of every contact." />
      ) : (
        <ul className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          {(notices.data ?? []).map((n) => (
            <li key={n.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-slate-900">{fullName(n.student)}</p>
                  <NoticeStatus status={n.status} />
                  <span className="text-xs text-slate-500">{n.channel === 'WHATSAPP' ? 'WhatsApp' : 'SMS'}</span>
                </div>
                <p className="mt-1 text-sm text-slate-700">{n.message}</p>
                <p className="mt-1 text-xs text-slate-500">
                  Prepared by {fullName(n.sentBy)} on {fmtDateTime(n.createdAt)}
                  {n.sentAt ? ` · confirmed sent by staff ${fmtDateTime(n.sentAt)}` : ''}
                </p>
              </div>
              {n.status !== 'SENT' && (
                <div className="flex shrink-0 flex-wrap gap-2">
                  <Button variant="secondary" onClick={() => openChannel(n)}>
                    Open {n.channel === 'WHATSAPP' ? 'WhatsApp' : 'SMS'}
                  </Button>
                  <Button onClick={() => mark(n.id, 'SENT')}>I sent this message</Button>
                  {n.status === 'PENDING' && (
                    <Button variant="secondary" onClick={() => mark(n.id, 'FAILED')}>
                      Could not send
                    </Button>
                  )}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      {composing && (
        <ComposeNoticeDialog
          students={students}
          onClose={() => setComposing(false)}
          onSaved={() => {
            setComposing(false);
            toast('Message prepared. Open it in WhatsApp or SMS to send.');
            notices.reload();
          }}
        />
      )}
    </div>
  );
};

const ComposeNoticeDialog: React.FC<{ students: StudentRow[]; onClose: () => void; onSaved: () => void }> = ({ students, onClose, onSaved }) => {
  const [studentId, setStudentId] = useState<number | ''>('');
  const [channel, setChannel] = useState<'WHATSAPP' | 'SMS'>('WHATSAPP');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const student = students.find((s) => s.id === studentId);

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      await api('/api/discipline/notices', { method: 'POST', body: { studentId, channel, message } });
      onSaved();
    } catch (e) {
      setError(errText(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog title="New guardian message" onClose={onClose}>
      <div className="space-y-4">
        <StudentPicker students={students} value={studentId} onChange={setStudentId} />
        <Field label="Channel">
          <select className={inputClass} value={channel} onChange={(e) => setChannel(e.target.value as 'WHATSAPP' | 'SMS')}>
            <option value="WHATSAPP">WhatsApp</option>
            <option value="SMS">SMS</option>
          </select>
        </Field>
        <Field label="Message" hint={`${message.length}/200 · Keep it short. Do not include marks or incident details. Ask the guardian to visit or call the school.`}>
          <textarea
            className={inputClass}
            rows={4}
            maxLength={200}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={student ? `Please contact the Discipline Department about ${student.firstName}.` : 'Please contact the Discipline Department.'}
          />
        </Field>
        {student && !student.parentPhoneNumber && !student.parentWhatsappNumber && (
          <ErrorBox message="This student has no guardian phone number on file." />
        )}
        {error && <ErrorBox message={error} />}
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button busy={busy} disabled={!studentId || !message.trim()} onClick={submit}>
            Save message
          </Button>
        </div>
      </div>
    </Dialog>
  );
};

/* ==========================================================================
   OVERVIEW (main workspace)
   ========================================================================== */

const StatCard: React.FC<{ label: string; value: number | string; tone?: string; onClick?: () => void }> = ({ label, value, tone = 'text-slate-900', onClick }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={!onClick}
    className="rounded-xl border border-slate-200 bg-white p-4 text-left shadow-sm transition enabled:hover:border-slate-300 enabled:hover:shadow disabled:cursor-default"
  >
    <p className={`text-3xl font-extrabold tabular-nums ${tone}`}>{value}</p>
    <p className="mt-1 text-xs font-semibold text-slate-500">{label}</p>
  </button>
);

const OverviewPanel: React.FC<{
  students: StudentRow[];
  openSection: (section: SectionKey, studentId?: number) => void;
  refreshKey: number;
}> = ({ students, openSection, refreshKey }) => {
  const overview = useLoad(() => api<Overview>('/api/discipline/overview'), [refreshKey]);

  if (overview.loading && !overview.data) return <Spinner />;
  if (overview.error) return <ErrorBox message={overview.error} onRetry={overview.reload} />;
  const o = overview.data;
  if (!o) return null;

  const atRisk = students.filter((s) => s.conduct.status === 'AT_RISK' || s.conduct.status === 'CRITICAL').sort((a, b) => a.conduct.score - b.conduct.score).slice(0, 6);

  return (
    <div className="space-y-6">
      {o.incidents.awaitingAction > 0 && (
        <div className="flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <AlertTriangle size={20} className="mt-0.5 shrink-0 text-amber-700" />
            <p className="text-sm text-amber-900">
              <span className="font-bold">{o.incidents.awaitingAction} incident(s)</span> need your decision: {o.incidents.recorded} waiting for review and {o.incidents.reviewed} reviewed but not yet decided.
            </p>
          </div>
          <Button onClick={() => openSection('incidents')}>Open incidents</Button>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Awaiting review" value={o.incidents.recorded} tone="text-amber-700" onClick={() => openSection('incidents')} />
        <StatCard label="Students at risk or critical" value={o.conduct.studentsAtRisk + o.conduct.studentsCritical} tone="text-rose-700" onClick={() => openSection('conduct')} />
        <StatCard label="Active sanctions" value={o.activeSanctions} onClick={() => openSection('sanctions')} />
        <StatCard label="Active permissions" value={o.activeMedicalAndGeneralPermissions} onClick={() => openSection('medical')} />
        <StatCard label="Deductions this month" value={o.conduct.deductionsThisMonth} />
        <StatCard label="Points deducted this month" value={o.conduct.pointsDeductedThisMonth} />
        <StatCard label="Students on warning" value={o.conduct.studentsOnWarning} tone="text-amber-700" onClick={() => openSection('conduct')} />
        <StatCard label="Incidents resolved" value={o.incidents.resolved} tone="text-emerald-700" />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Card title="Lowest conduct scores" action={<button type="button" onClick={() => openSection('conduct')} className="text-xs font-semibold text-emerald-700 hover:underline">View all</button>}>
          {atRisk.length === 0 ? (
            <p className="text-sm text-slate-500">No students are at risk or in a critical state.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {atRisk.map((s) => (
                <li key={s.id}>
                  <button type="button" onClick={() => openSection('history', s.id)} className="flex w-full items-center justify-between gap-3 py-2.5 text-left hover:opacity-80">
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium text-slate-900">{fullName(s)}</span>
                      <span className="text-xs text-slate-500">{s.class?.name}</span>
                    </span>
                    <ConductBar conduct={s.conduct} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Recent activity">
          {o.recentActivity.length === 0 ? (
            <p className="text-sm text-slate-500">Nothing recorded yet.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {o.recentActivity.map((a) => (
                <li key={`${a.type}-${a.id}`} className="flex items-start justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900">{a.text}</p>
                    <p className="text-xs text-slate-500">{a.studentName}</p>
                  </div>
                  <span className="shrink-0 text-xs text-slate-500">{fmtDate(a.at)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <Card title="Disciplinary workflow">
        <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {[
            'Record the incident',
            'Review it against the school rule',
            'Confirm the conduct deduction',
            'Student score updates from 40/40',
            'Apply a sanction separately if needed',
            'Full history is kept for audit',
          ].map((step, i) => (
            <li key={step} className="flex items-center gap-3 rounded-lg bg-slate-50 px-3 py-2.5 text-sm text-slate-700">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white">{i + 1}</span>
              {step}
            </li>
          ))}
        </ol>
      </Card>
    </div>
  );
};

/* ==========================================================================
   LAYOUT
   ========================================================================== */

const DisciplineLayout: React.FC = () => {
  const { user, token } = useAuth() as any;
  authToken = token ?? null;

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [section, setSection] = useState<SectionKey | null>(null);
  const [focusStudentId, setFocusStudentId] = useState<number | undefined>();
  const [sanctionPrefill, setSanctionPrefill] = useState<{ studentId: number; incidentId: number } | null>(null);
  const [overviewKey, setOverviewKey] = useState(0);
  const [toastState, setToastState] = useState<{ message: string; kind: 'ok' | 'error' } | null>(null);

  const students = useLoad(async () => api<StudentRow[]>('/api/discipline/students'), []);

  const showToast = useCallback((message: string, kind: 'ok' | 'error' = 'ok') => {
    setToastState({ message, kind });
    window.setTimeout(() => setToastState(null), 3500);
  }, []);

  const firstName = user?.firstName || '';
  const lastName = user?.lastName || '';
  const displayName = `${firstName} ${lastName}`.trim() || 'Discipline Staff';
  const initials = `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase() || 'DS';

  const openSection = useCallback((key: SectionKey, studentId?: number) => {
    setFocusStudentId(studentId);
    setSection(key);
    setMobileMenuOpen(false);
  }, []);

  const closeSection = () => {
    setSection(null);
    setFocusStudentId(undefined);
    setSanctionPrefill(null);
    setOverviewKey((k) => k + 1);
    students.reload();
  };

  const panelProps: PanelProps = {
    students: students.data ?? [],
    refreshStudents: students.reload,
    openSection,
    focusStudentId,
    sanctionPrefill,
    clearSanctionPrefill: () => setSanctionPrefill(null),
    isAdmin: user?.role === 'ADMINISTRATOR',
  };

  const description = navigationSections.flatMap((s) => s.items).find((i) => i.key === (section ?? 'overview'))?.description ?? '';

  const renderSection = () => {
    switch (section) {
      case 'incidents':
        return <IncidentsPanel {...panelProps} onSanction={(studentId, incidentId) => { setSanctionPrefill({ studentId, incidentId }); setSection('sanctions'); }} />;
      case 'conduct':
        return <ConductPanel {...panelProps} />;
      case 'history':
        return <HistoryPanel {...panelProps} />;
      case 'rules':
        return <RulesPanel {...panelProps} />;
      case 'sanctions':
        return <SanctionsPanel {...panelProps} />;
      case 'medical':
        return <MedicalPanel {...panelProps} />;
      case 'documents':
        return <DocumentsPanel {...panelProps} staffName={displayName} />;
      case 'notifications':
        return <NotificationsPanel {...panelProps} />;
      default:
        return null;
    }
  };

  return (
    <ToastContext.Provider value={showToast}>
      <div className="min-h-screen bg-slate-50 text-slate-800">
        {mobileMenuOpen && (
          <button type="button" aria-label="Close navigation" onClick={() => setMobileMenuOpen(false)} className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm lg:hidden" />
        )}

        {/* Sidebar */}
        <aside
          className={`fixed inset-y-0 left-0 z-50 flex w-[280px] flex-col border-r border-slate-800 bg-slate-950 text-slate-300 shadow-2xl shadow-slate-950/20 transition-transform duration-300 ease-in-out ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}
        >
          <div className="flex h-[76px] shrink-0 items-center gap-3 border-b border-white/10 px-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500 shadow-lg shadow-emerald-950/30">
              <span className="text-2xl font-black text-white">i</span>
            </div>
            <div className="min-w-0">
              <h1 className="text-xl font-extrabold tracking-wide text-white">iMBONi</h1>
              <p className="text-[11px] font-medium text-slate-400">School Management System</p>
            </div>
            <button type="button" onClick={() => setMobileMenuOpen(false)} aria-label="Close sidebar" className="ml-auto rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white lg:hidden">
              <X size={20} />
            </button>
          </div>

          <div className="mx-4 mt-5 rounded-xl border border-white/10 bg-white/[0.04] p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-emerald-400/30 bg-emerald-500/15 text-sm font-bold text-emerald-300">{initials}</div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-white">{displayName}</p>
                <p className="mt-0.5 text-xs text-slate-400">Discipline Staff</p>
              </div>
            </div>
            <div className="mt-4 flex items-center gap-2 border-t border-white/10 pt-3">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              <span className="text-[11px] font-medium text-emerald-400">Department workspace</span>
            </div>
          </div>

          <nav className="mt-6 flex-1 space-y-6 overflow-y-auto px-4 pb-6">
            {navigationSections.map((group) => (
              <div key={group.title}>
                <p className="mb-2 px-3 text-[10px] font-bold tracking-[0.16em] text-slate-500">{group.title}</p>
                <div className="space-y-1">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const active = item.key === 'overview' ? section === null : section === item.key;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        title={item.description}
                        onClick={() => (item.key === 'overview' ? closeSection() : openSection(item.key))}
                        className={`group flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-[13px] font-medium transition-all duration-200 ${
                          active ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-950/30' : 'text-slate-400 hover:bg-white/[0.07] hover:text-white'
                        }`}
                      >
                        <Icon size={18} className="shrink-0" />
                        <span className="flex-1">{item.label}</span>
                        <ChevronRight size={15} className="opacity-0 transition group-hover:opacity-60" />
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>

          <div className="shrink-0 border-t border-white/10 p-4">
            <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/[0.07] p-4">
              <div className="mb-3 flex items-center gap-2 text-emerald-400">
                <Shield size={17} />
                <span className="text-xs font-bold">Department mandate</span>
              </div>
              <p className="text-[11px] leading-5 text-slate-400">
                Maintain student conduct, enforce school regulations, administer disciplinary actions and authorize medical permissions.
              </p>
            </div>
            <p className="mt-4 text-center text-[10px] text-slate-600">iMBONi · Discipline Department</p>
          </div>
        </aside>

        {/* Main workspace */}
        <div className="min-h-screen lg:pl-[280px]">
          <header className="sticky top-0 z-30 flex min-h-[76px] items-center justify-between border-b border-slate-200 bg-white/95 px-4 shadow-sm backdrop-blur sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-4">
              <button type="button" onClick={() => setMobileMenuOpen(true)} aria-label="Open navigation" className="rounded-xl border border-slate-200 p-2.5 text-slate-600 transition hover:bg-slate-100 lg:hidden">
                <Menu size={20} />
              </button>
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
                  <ShieldCheck size={14} />
                  Discipline Department
                </div>
                <h2 className="mt-1 truncate text-lg font-bold text-slate-900">{section ? SECTION_TITLES[section] : 'Overview'}</h2>
                <p className="hidden truncate text-xs text-slate-500 sm:block">{description}</p>
              </div>
            </div>
            <div className="ml-3 flex shrink-0 items-center gap-3">
              <div className="hidden text-right sm:block">
                <p className="text-sm font-semibold text-slate-800">{displayName}</p>
                <p className="text-xs text-slate-500">Discipline Staff</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-800 ring-2 ring-white">{initials}</div>
            </div>
          </header>

          <main className="mx-auto min-h-[calc(100vh-76px)] w-full max-w-[1600px] p-4 sm:p-6 lg:p-8">
            <div className="mb-6 rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
              <div className="flex flex-col gap-4 md:flex-row md:items-start">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                  <ClipboardList size={22} />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-bold text-slate-900">Your responsibilities</h3>
                  <p className="mt-1 max-w-3xl text-sm leading-6 text-slate-600">
                    Record misconduct, confirm conduct deductions under administrator-approved rules, apply sanctions and grant medical permissions.
                  </p>
                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    <ResponsibilityItem icon={<AlertTriangle size={16} />} label="Record incidents" onClick={() => openSection('incidents')} />
                    <ResponsibilityItem icon={<Activity size={16} />} label="Monitor conduct" onClick={() => openSection('conduct')} />
                    <ResponsibilityItem icon={<ShieldCheck size={16} />} label="Apply sanctions" onClick={() => openSection('sanctions')} />
                    <ResponsibilityItem icon={<HeartPulse size={16} />} label="Grant medical permissions" onClick={() => openSection('medical')} />
                  </div>
                </div>
              </div>
            </div>

            {students.error && <div className="mb-6"><ErrorBox message={`Could not load students: ${students.error}`} onRetry={students.reload} /></div>}

            <OverviewPanel students={students.data ?? []} openSection={openSection} refreshKey={overviewKey} />

            <section className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3" aria-label="Workspaces">
              {navigationSections
                .flatMap((group) => group.items)
                .filter((item) => item.key !== 'overview')
                .map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => openSection(item.key as SectionKey)}
                      className="group rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
                    >
                      <div className="flex items-center justify-between">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                          <Icon size={19} />
                        </span>
                        <ChevronRight size={17} className="text-slate-400 transition group-hover:translate-x-1 group-hover:text-emerald-600" />
                      </div>
                      <h3 className="mt-4 text-sm font-bold text-slate-900">{item.label}</h3>
                      <p className="mt-1 text-xs leading-5 text-slate-500">{item.description}</p>
                    </button>
                  );
                })}
            </section>
          </main>

          <footer className="border-t border-slate-200 bg-white px-5 py-4 sm:px-8">
            <div className="flex flex-col items-center justify-between gap-2 text-center sm:flex-row sm:text-left">
              <p className="text-xs text-slate-400">© {new Date().getFullYear()} iMBONi School Management System. All rights reserved.</p>
              <p className="text-xs font-medium text-slate-500">Discipline & Student Welfare</p>
            </div>
          </footer>
        </div>

        {/* Section overlay */}
        {section && (
          <Overlay title={SECTION_TITLES[section]} description={description} onClose={closeSection}>
            {renderSection()}
          </Overlay>
        )}

        {/* Toast */}
        {toastState && (
          <div
            role="status"
            className={`fixed bottom-5 left-1/2 z-[80] -translate-x-1/2 rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-xl ${toastState.kind === 'error' ? 'bg-rose-600' : 'bg-slate-900'}`}
          >
            {toastState.message}
          </div>
        )}
      </div>
    </ToastContext.Provider>
  );
};

const ResponsibilityItem: React.FC<{ icon: React.ReactNode; label: string; onClick: () => void }> = ({ icon, label, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="flex items-center gap-2.5 rounded-lg border border-slate-100 bg-slate-50 px-3 py-3 text-left transition hover:border-emerald-200 hover:bg-emerald-50"
  >
    <span className="text-emerald-700">{icon}</span>
    <span className="text-xs font-semibold text-slate-700">{label}</span>
  </button>
);

export default DisciplineLayout;