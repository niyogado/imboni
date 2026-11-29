
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ClipboardList,
  Clock,
  Edit3,
  Eye,
  FileText,
  Filter,
  Gavel,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  Shield,
  ShieldCheck,
  ToggleLeft,
  ToggleRight,
  Trash2,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { api } from '../../services/api';

/* =========================================================
   TYPES
========================================================= */

type Tab = 'overview' | 'incidents' | 'rules' | 'sanctions';

type IncidentStatus =
  | 'RECORDED'
  | 'REVIEWED'
  | 'APPROVED'
  | 'REJECTED';

interface Student {
  id: number;
  studentNumber?: string;
  firstName?: string;
  lastName?: string;
  name?: string;
  conductScore?: number;
  class?: {
    id?: number;
    name?: string;
    className?: string;
  };
  className?: string;
  isActive?: boolean;
  [key: string]: any;
}

interface Rule {
  id: number;
  title: string;
  description?: string;
  category?: string;
  deductionPoints: number;
  isActive: boolean;
  [key: string]: any;
}

interface Incident {
  id: number;
  studentId: number;
  ruleId?: number | null;
  title: string;
  description?: string;
  category?: string;
  date?: string;
  status: IncidentStatus;
  decisionReason?: string;
  student?: Student;
  rule?: Rule;
  responsibleStaff?: {
    firstName?: string;
    lastName?: string;
  };
  sanctions?: Sanction[];
  [key: string]: any;
}

interface Sanction {
  id: number;
  incidentId: number;
  ruleId: number;
  title: string;
  description?: string;
  penaltyPoints?: number;
  durationDays?: number;
  startDate?: string;
  endDate?: string;
  isActive: boolean;
  incident?: Incident;
  rule?: Rule;
  [key: string]: any;
}

interface ApiError {
  message: string;
  code?: string;
}

/* =========================================================
   HELPERS
========================================================= */

const unwrap = (response: any): any => {
  let result = response;

  // Supports Axios responses and already-unwrapped API responses.
  for (let i = 0; i < 3; i += 1) {
    if (result?.data !== undefined) {
      result = result.data;
    } else {
      break;
    }
  }

  return result;
};

const getArray = <T,>(response: any): T[] => {
  const result = unwrap(response);

  if (Array.isArray(result)) return result;
  if (Array.isArray(result?.items)) return result.items;
  if (Array.isArray(result?.students)) return result.students;
  if (Array.isArray(result?.incidents)) return result.incidents;
  if (Array.isArray(result?.rules)) return result.rules;
  if (Array.isArray(result?.sanctions)) return result.sanctions;

  return [];
};

const getErrorMessage = (error: any): string => {
  return (
    error?.response?.data?.error?.message ||
    error?.response?.data?.message ||
    error?.message ||
    'Something went wrong. Please try again.'
  );
};

const studentName = (student?: Student | null): string => {
  if (!student) return 'Unknown student';

  const fullName = `${student.firstName || ''} ${student.lastName || ''}`.trim();

  return fullName || student.name || 'Unknown student';
};

const studentClass = (student?: Student | null): string => {
  return (
    student?.class?.name ||
    student?.class?.className ||
    student?.className ||
    'Unassigned'
  );
};

const formatDate = (date?: string): string => {
  if (!date) return '—';

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return '—';

  return parsed.toLocaleDateString();
};

const toDateInput = (date?: string): string => {
  if (!date) return '';

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return '';

  return parsed.toISOString().slice(0, 10);
};

const statusLabel = (status?: string): string => {
  if (!status) return 'Unknown';

  return status.charAt(0) + status.slice(1).toLowerCase();
};

const statusClass = (status?: string): string => {
  switch (status) {
    case 'APPROVED':
      return 'bg-green-100 text-green-700';
    case 'REJECTED':
      return 'bg-red-100 text-red-700';
    case 'REVIEWED':
      return 'bg-blue-100 text-blue-700';
    case 'RECORDED':
      return 'bg-amber-100 text-amber-700';
    default:
      return 'bg-gray-100 text-gray-600';
  }
};

const scoreColor = (score: number): string => {
  if (score <= 10) return 'text-red-600';
  if (score <= 20) return 'text-orange-600';
  if (score <= 30) return 'text-amber-600';
  return 'text-green-600';
};

const scoreBarColor = (score: number): string => {
  if (score <= 10) return 'bg-red-500';
  if (score <= 20) return 'bg-orange-500';
  if (score <= 30) return 'bg-amber-500';
  return 'bg-green-500';
};

const initialIncidentForm = {
  studentId: '',
  ruleId: '',
  title: '',
  description: '',
  category: '',
  date: new Date().toISOString().slice(0, 10),
};

const initialRuleForm = {
  title: '',
  description: '',
  category: '',
  deductionPoints: '1',
  isActive: true,
};

const initialSanctionForm = {
  incidentId: '',
  ruleId: '',
  title: '',
  description: '',
  penaltyPoints: '0',
  durationDays: '',
  startDate: new Date().toISOString().slice(0, 10),
  endDate: '',
};

/* =========================================================
   REUSABLE UI
========================================================= */

const StatCard = ({
  title,
  value,
  subtitle,
  icon: Icon,
  iconClass = 'bg-blue-50 text-blue-700',
}: {
  title: string;
  value: string | number;
  subtitle: string;
  icon: React.ElementType;
  iconClass?: string;
}) => (
  <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
    <div className="flex items-start justify-between gap-3">
      <div>
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <p className="mt-2 text-2xl font-bold text-gray-900">{value}</p>
        <p className="mt-1 text-xs text-gray-500">{subtitle}</p>
      </div>
      <div className={`rounded-xl p-3 ${iconClass}`}>
        <Icon size={21} />
      </div>
    </div>
  </div>
);

const StatusBadge = ({ status }: { status: string }) => (
  <span
    className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${statusClass(
      status
    )}`}
  >
    {statusLabel(status)}
  </span>
);

const Modal = ({
  title,
  subtitle,
  onClose,
  children,
  size = 'max-w-2xl',
}: {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
  size?: string;
}) => (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-3 sm:p-6"
    onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}
  >
    <div
      className={`flex max-h-[92vh] w-full ${size} flex-col overflow-hidden rounded-2xl bg-white shadow-2xl`}
    >
      <div className="flex items-start justify-between border-b border-gray-200 px-5 py-4 sm:px-6">
        <div>
          <h2 className="text-lg font-bold text-gray-900">{title}</h2>
          {subtitle && (
            <p className="mt-1 text-sm text-gray-500">{subtitle}</p>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-800"
          aria-label="Close modal"
        >
          <X size={20} />
        </button>
      </div>
      <div className="overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
    </div>
  </div>
);

const Field = ({
  label,
  children,
  required = false,
}: {
  label: string;
  children: React.ReactNode;
  required?: boolean;
}) => (
  <label className="block">
    <span className="mb-1.5 block text-sm font-medium text-gray-700">
      {label} {required && <span className="text-red-500">*</span>}
    </span>
    {children}
  </label>
);

const inputClass =
  'w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-100';

const PrimaryButton = ({
  children,
  onClick,
  type = 'button',
  disabled = false,
  loading = false,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit';
  disabled?: boolean;
  loading?: boolean;
}) => (
  <button
    type={type}
    onClick={onClick}
    disabled={disabled || loading}
    className="inline-flex items-center justify-center gap-2 rounded-lg bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-60"
  >
    {loading && <Loader2 size={16} className="animate-spin" />}
    {children}
  </button>
);

const SecondaryButton = ({
  children,
  onClick,
  disabled = false,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
}) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
  >
    {children}
  </button>
);

/* =========================================================
   MAIN PAGE
========================================================= */

const Discipline: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('overview');

  const [students, setStudents] = useState<Student[]>([]);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [rules, setRules] = useState<Rule[]>([]);
  const [sanctions, setSanctions] = useState<Sanction[]>([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [search, setSearch] = useState('');
  const [incidentStatusFilter, setIncidentStatusFilter] = useState('ALL');
  const [ruleStatusFilter, setRuleStatusFilter] = useState('ALL');
  const [sanctionStatusFilter, setSanctionStatusFilter] = useState('ALL');

  const [modal, setModal] = useState<
    | null
    | 'incident'
    | 'rule'
    | 'sanction'
    | 'incidentDetails'
    | 'studentDetails'
  >(null);

  const [editingRule, setEditingRule] = useState<Rule | null>(null);
  const [editingSanction, setEditingSanction] = useState<Sanction | null>(null);
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);

  const [decisionReason, setDecisionReason] = useState('');

  const [incidentForm, setIncidentForm] = useState(initialIncidentForm);
  const [ruleForm, setRuleForm] = useState(initialRuleForm);
  const [sanctionForm, setSanctionForm] = useState(initialSanctionForm);

  /* ---------------------------------------------------------
     LOAD DATA
  --------------------------------------------------------- */

  const loadData = useCallback(async (showLoader = true) => {
    if (showLoader) setLoading(true);

    setError('');

    try {
      const results = await Promise.allSettled([
        api.get('/students'),
        api.get('/incidents'),
        api.get('/rules'),
        api.get('/sanctions'),
      ]);

      const [studentResult, incidentResult, ruleResult, sanctionResult] =
        results;

      const failures: string[] = [];

      if (studentResult.status === 'fulfilled') {
        setStudents(getArray<Student>(studentResult.value));
      } else {
        failures.push(`Students: ${getErrorMessage(studentResult.reason)}`);
      }

      if (incidentResult.status === 'fulfilled') {
        setIncidents(getArray<Incident>(incidentResult.value));
      } else {
        failures.push(`Incidents: ${getErrorMessage(incidentResult.reason)}`);
      }

      if (ruleResult.status === 'fulfilled') {
        setRules(getArray<Rule>(ruleResult.value));
      } else {
        failures.push(`Rules: ${getErrorMessage(ruleResult.reason)}`);
      }

      if (sanctionResult.status === 'fulfilled') {
        setSanctions(getArray<Sanction>(sanctionResult.value));
      } else {
        failures.push(`Sanctions: ${getErrorMessage(sanctionResult.reason)}`);
      }

      if (failures.length) {
        setError(failures.join(' | '));
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const refresh = () => {
    setRefreshing(true);
    loadData(false);
  };

  const notifySuccess = (message: string) => {
    setSuccess(message);
    window.setTimeout(() => setSuccess(''), 3500);
  };

  /* ---------------------------------------------------------
     DERIVED DATA
  --------------------------------------------------------- */

  const activeRules = useMemo(
    () => rules.filter((rule) => rule.isActive),
    [rules]
  );

  const activeSanctions = useMemo(
    () => sanctions.filter((sanction) => sanction.isActive),
    [sanctions]
  );

  const approvedIncidents = useMemo(
    () => incidents.filter((incident) => incident.status === 'APPROVED'),
    [incidents]
  );

  const pendingIncidents = useMemo(
    () =>
      incidents.filter(
        (incident) =>
          incident.status === 'RECORDED' || incident.status === 'REVIEWED'
      ),
    [incidents]
  );

  const studentsWithScores = useMemo(
    () =>
      students.map((student) => ({
        ...student,
        conductScore:
          typeof student.conductScore === 'number'
            ? Math.max(0, Math.min(40, student.conductScore))
            : 40,
      })),
    [students]
  );

  const averageConduct = useMemo(() => {
    if (!studentsWithScores.length) return 0;

    const total = studentsWithScores.reduce(
      (sum, student) => sum + (student.conductScore ?? 40),
      0
    );

    return Math.round((total / studentsWithScores.length) * 10) / 10;
  }, [studentsWithScores]);

  const studentsNeedingAttention = useMemo(
    () =>
      studentsWithScores
        .filter((student) => (student.conductScore ?? 40) <= 20)
        .sort(
          (a, b) => (a.conductScore ?? 40) - (b.conductScore ?? 40)
        ),
    [studentsWithScores]
  );

  const filteredIncidents = useMemo(() => {
    const query = search.trim().toLowerCase();

    return incidents.filter((incident) => {
      const matchesStatus =
        incidentStatusFilter === 'ALL' ||
        incident.status === incidentStatusFilter;

      const matchesSearch =
        !query ||
        incident.title?.toLowerCase().includes(query) ||
        incident.description?.toLowerCase().includes(query) ||
        studentName(incident.student).toLowerCase().includes(query) ||
        String(incident.studentId).includes(query);

      return matchesStatus && matchesSearch;
    });
  }, [incidents, search, incidentStatusFilter]);

  const filteredRules = useMemo(() => {
    const query = search.trim().toLowerCase();

    return rules.filter((rule) => {
      const matchesStatus =
        ruleStatusFilter === 'ALL' ||
        (ruleStatusFilter === 'ACTIVE' && rule.isActive) ||
        (ruleStatusFilter === 'INACTIVE' && !rule.isActive);

      const matchesSearch =
        !query ||
        rule.title?.toLowerCase().includes(query) ||
        rule.description?.toLowerCase().includes(query) ||
        rule.category?.toLowerCase().includes(query);

      return matchesStatus && matchesSearch;
    });
  }, [rules, search, ruleStatusFilter]);

  const filteredSanctions = useMemo(() => {
    const query = search.trim().toLowerCase();

    return sanctions.filter((sanction) => {
      const matchesStatus =
        sanctionStatusFilter === 'ALL' ||
        (sanctionStatusFilter === 'ACTIVE' && sanction.isActive) ||
        (sanctionStatusFilter === 'INACTIVE' && !sanction.isActive);

      const matchesSearch =
        !query ||
        sanction.title?.toLowerCase().includes(query) ||
        sanction.description?.toLowerCase().includes(query) ||
        String(sanction.incidentId).includes(query);

      return matchesStatus && matchesSearch;
    });
  }, [sanctions, search, sanctionStatusFilter]);

  /* ---------------------------------------------------------
     MODAL HELPERS
  --------------------------------------------------------- */

  const closeModal = () => {
    setModal(null);
    setEditingRule(null);
    setEditingSanction(null);
    setSelectedIncident(null);
    setSelectedStudent(null);
    setDecisionReason('');
  };

  const openCreateIncident = () => {
    setIncidentForm(initialIncidentForm);
    setModal('incident');
  };

  const openCreateRule = () => {
    setEditingRule(null);
    setRuleForm(initialRuleForm);
    setModal('rule');
  };

  const openEditRule = (rule: Rule) => {
    setEditingRule(rule);
    setRuleForm({
      title: rule.title || '',
      description: rule.description || '',
      category: rule.category || '',
      deductionPoints: String(rule.deductionPoints ?? 0),
      isActive: Boolean(rule.isActive),
    });
    setModal('rule');
  };

  const openCreateSanction = () => {
    setEditingSanction(null);
    setSanctionForm(initialSanctionForm);
    setModal('sanction');
  };

  const openEditSanction = (sanction: Sanction) => {
    setEditingSanction(sanction);
    setSanctionForm({
      incidentId: String(sanction.incidentId),
      ruleId: String(sanction.ruleId),
      title: sanction.title || '',
      description: sanction.description || '',
      penaltyPoints: String(sanction.penaltyPoints ?? 0),
      durationDays:
        sanction.durationDays !== undefined
          ? String(sanction.durationDays)
          : '',
      startDate: toDateInput(sanction.startDate),
      endDate: toDateInput(sanction.endDate),
    });
    setModal('sanction');
  };

  /* ---------------------------------------------------------
     INCIDENT ACTIONS
  --------------------------------------------------------- */

  const submitIncident = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!incidentForm.studentId || !incidentForm.title.trim()) {
      setError('Select a student and enter an incident title.');
      return;
    }

    if (!incidentForm.ruleId) {
      setError('Select the school rule related to this incident.');
      return;
    }

    const selectedRule = rules.find(
      (rule) => rule.id === Number(incidentForm.ruleId)
    );

    if (!selectedRule) {
      setError('The selected rule could not be found.');
      return;
    }

    setSaving(true);
    setError('');

    try {
      await api.post('/incidents', {
        studentId: Number(incidentForm.studentId),
        ruleId: Number(incidentForm.ruleId),
        title: incidentForm.title.trim(),
        description: incidentForm.description.trim(),
        category: incidentForm.category || selectedRule.category || 'GENERAL',
        date: incidentForm.date,
        status: 'RECORDED',
      });

      closeModal();
      await loadData(false);
      notifySuccess('Incident recorded successfully.');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const reviewIncident = async (incident: Incident) => {
    if (!window.confirm('Move this incident to reviewed status?')) return;

    setSaving(true);
    setError('');

    try {
      await api.post(`/incidents/${incident.id}/review`, {});
      await loadData(false);
      notifySuccess('Incident reviewed successfully.');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const approveIncident = async (incident: Incident) => {
    const reason = window.prompt(
      'Enter an approval note (optional):',
      'Incident verified and approved.'
    );

    if (reason === null) return;

    setSaving(true);
    setError('');

    try {
      await api.post(`/incidents/${incident.id}/approve`, {
        decisionReason: reason,
      });

      await loadData(false);
      notifySuccess(
        'Incident approved. The linked rule should deduct conduct points.'
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const rejectIncident = async (incident: Incident) => {
    const reason = window.prompt('Enter the reason for rejecting this incident:');

    if (reason === null) return;

    if (!reason.trim()) {
      setError('A rejection reason is required.');
      return;
    }

    setSaving(true);
    setError('');

    try {
      await api.post(`/incidents/${incident.id}/reject`, {
        decisionReason: reason.trim(),
      });

      await loadData(false);
      notifySuccess('Incident rejected.');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  /* ---------------------------------------------------------
     RULE ACTIONS
  --------------------------------------------------------- */

  const submitRule = async (event: React.FormEvent) => {
    event.preventDefault();

    const points = Number(ruleForm.deductionPoints);

    if (!ruleForm.title.trim() || !ruleForm.category.trim()) {
      setError('Rule title and category are required.');
      return;
    }

    if (!Number.isInteger(points) || points < 0 || points > 40) {
      setError('Conduct deduction must be a whole number between 0 and 40.');
      return;
    }

    setSaving(true);
    setError('');

    try {
      const payload = {
        title: ruleForm.title.trim(),
        description: ruleForm.description.trim(),
        category: ruleForm.category.trim(),
        deductionPoints: points,
        isActive: ruleForm.isActive,
      };

      if (editingRule) {
        await api.put(`/rules/${editingRule.id}`, payload);
        notifySuccess('Rule updated successfully.');
      } else {
        await api.post('/rules', payload);
        notifySuccess('Rule created successfully.');
      }

      closeModal();
      await loadData(false);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const toggleRule = async (rule: Rule) => {
    setSaving(true);
    setError('');

    try {
      const action = rule.isActive ? 'deactivate' : 'activate';

      await api.post(`/rules/${rule.id}/${action}`, {});
      await loadData(false);

      notifySuccess(
        rule.isActive ? 'Rule deactivated.' : 'Rule activated.'
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  /* ---------------------------------------------------------
     SANCTION ACTIONS
  --------------------------------------------------------- */

  const submitSanction = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!sanctionForm.incidentId || !sanctionForm.ruleId) {
      setError('Select the incident and related rule.');
      return;
    }

    if (!sanctionForm.title.trim()) {
      setError('Enter a sanction title.');
      return;
    }

    const penaltyPoints = Number(sanctionForm.penaltyPoints || 0);
    const durationDays = sanctionForm.durationDays
      ? Number(sanctionForm.durationDays)
      : undefined;

    if (!Number.isFinite(penaltyPoints) || penaltyPoints < 0) {
      setError('Penalty points must be zero or greater.');
      return;
    }

    if (
      durationDays !== undefined &&
      (!Number.isInteger(durationDays) || durationDays < 0)
    ) {
      setError('Duration must be a valid number of days.');
      return;
    }

    setSaving(true);
    setError('');

    try {
      if (editingSanction) {
        await api.put(`/sanctions/${editingSanction.id}`, {
          title: sanctionForm.title.trim(),
          description: sanctionForm.description.trim(),
          penaltyPoints,
          durationDays,
          startDate: sanctionForm.startDate || undefined,
          endDate: sanctionForm.endDate || undefined,
        });

        notifySuccess('Sanction updated successfully.');
      } else {
        await api.post('/sanctions', {
          incidentId: Number(sanctionForm.incidentId),
          ruleId: Number(sanctionForm.ruleId),
          title: sanctionForm.title.trim(),
          description: sanctionForm.description.trim(),
          penaltyPoints,
          durationDays,
          startDate: sanctionForm.startDate || undefined,
          endDate: sanctionForm.endDate || undefined,
        });

        notifySuccess('Sanction created successfully.');
      }

      closeModal();
      await loadData(false);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const toggleSanction = async (sanction: Sanction) => {
    setSaving(true);
    setError('');

    try {
      const action = sanction.isActive ? 'deactivate' : 'activate';

      await api.post(`/sanctions/${sanction.id}/${action}`, {});
      await loadData(false);

      notifySuccess(
        sanction.isActive ? 'Sanction deactivated.' : 'Sanction activated.'
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  /* ---------------------------------------------------------
     STUDENT DETAILS
  --------------------------------------------------------- */

  const openStudentDetails = (student: Student) => {
    setSelectedStudent(student);
    setModal('studentDetails');
  };

  const openIncidentDetails = (incident: Incident) => {
    setSelectedIncident(incident);
    setModal('incidentDetails');
  };

  const selectedStudentIncidents = useMemo(() => {
    if (!selectedStudent) return [];

    return incidents.filter(
      (incident) => incident.studentId === selectedStudent.id
    );
  }, [selectedStudent, incidents]);

  /* ---------------------------------------------------------
     RENDER: LOADING
  --------------------------------------------------------- */

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <Loader2 className="animate-spin text-orange-600" size={34} />
        <p className="text-sm font-medium text-gray-500">
          Loading discipline records...
        </p>
      </div>
    );
  }

  /* ---------------------------------------------------------
     RENDER: PAGE
  --------------------------------------------------------- */

  return (
    <div className="space-y-6 pb-10">
      {/* HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <div className="rounded-xl bg-orange-100 p-2.5 text-orange-700">
              <ShieldCheck size={23} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Discipline Management
              </h1>
              <p className="mt-0.5 text-sm text-gray-500">
                Monitor conduct, manage incidents, school rules and sanctions.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <SecondaryButton onClick={refresh} disabled={refreshing}>
            <RefreshCw
              size={16}
              className={refreshing ? 'animate-spin' : ''}
            />
            Refresh
          </SecondaryButton>
          <PrimaryButton onClick={openCreateIncident}>
            <Plus size={17} />
            Record incident
          </PrimaryButton>
        </div>
      </div>

      {/* ALERTS */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={19} className="mt-0.5 shrink-0" />
          <div className="flex-1">{error}</div>
          <button
            type="button"
            onClick={() => setError('')}
            className="rounded p-1 hover:bg-red-100"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {success && (
        <div className="flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          <CheckCircle2 size={19} />
          <span>{success}</span>
          <button
            type="button"
            onClick={() => setSuccess('')}
            className="ml-auto rounded p-1 hover:bg-green-100"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* SUMMARY CARDS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Average conduct"
          value={`${averageConduct}/40`}
          subtitle="Average student conduct score"
          icon={Activity}
          iconClass="bg-green-50 text-green-700"
        />
        <StatCard
          title="Pending incidents"
          value={pendingIncidents.length}
          subtitle="Recorded or awaiting decision"
          icon={Clock}
          iconClass="bg-amber-50 text-amber-700"
        />
        <StatCard
          title="Approved incidents"
          value={approvedIncidents.length}
          subtitle="Incidents approved by management"
          icon={CheckCircle2}
          iconClass="bg-blue-50 text-blue-700"
        />
        <StatCard
          title="Active rules"
          value={activeRules.length}
          subtitle={`${activeSanctions.length} active sanctions`}
          icon={BookOpen}
          iconClass="bg-orange-50 text-orange-700"
        />
      </div>

      {/* TABS */}
      <div className="overflow-x-auto border-b border-gray-200">
        <div className="flex min-w-max gap-6">
          {[
            { id: 'overview', label: 'Overview', icon: Activity },
            { id: 'incidents', label: 'Incidents', icon: AlertTriangle },
            { id: 'rules', label: 'School rules', icon: BookOpen },
            { id: 'sanctions', label: 'Sanctions', icon: Gavel },
          ].map((tab) => {
            const Icon = tab.icon;
            const selected = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id as Tab);
                  setSearch('');
                }}
                className={`inline-flex items-center gap-2 border-b-2 px-1 pb-3 text-sm font-semibold transition ${
                  selected
                    ? 'border-orange-600 text-orange-700'
                    : 'border-transparent text-gray-500 hover:text-gray-800'
                }`}
              >
                <Icon size={17} />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* =====================================================
          OVERVIEW TAB
      ===================================================== */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Conduct attention */}
          <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
            <div className="flex flex-col justify-between gap-3 border-b border-gray-100 p-5 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-bold text-gray-900">
                  Students requiring attention
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Students whose conduct score is 20/40 or below.
                </p>
              </div>
              <span className="rounded-full bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700">
                {studentsNeedingAttention.length} students
              </span>
            </div>

            {studentsNeedingAttention.length === 0 ? (
              <div className="p-8 text-center">
                <ShieldCheck
                  size={34}
                  className="mx-auto mb-2 text-green-600"
                />
                <p className="font-semibold text-gray-800">
                  No students currently require attention
                </p>
                <p className="mt-1 text-sm text-gray-500">
                  Students with conduct scores of 20 or below will appear here.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[650px] text-left text-sm">
                  <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                    <tr>
                      <th className="px-5 py-3">Student</th>
                      <th className="px-5 py-3">Student code</th>
                      <th className="px-5 py-3">Class</th>
                      <th className="px-5 py-3">Conduct score</th>
                      <th className="px-5 py-3">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {studentsNeedingAttention.map((student) => {
                      const score = student.conductScore ?? 40;

                      return (
                        <tr key={student.id} className="hover:bg-gray-50">
                          <td className="px-5 py-3.5 font-semibold text-gray-900">
                            {studentName(student)}
                          </td>
                          <td className="px-5 py-3.5 text-gray-600">
                            {student.studentNumber || '—'}
                          </td>
                          <td className="px-5 py-3.5 text-gray-600">
                            {studentClass(student)}
                          </td>
                          <td className="px-5 py-3.5">
                            <div className="flex items-center gap-3">
                              <span
                                className={`font-bold ${scoreColor(score)}`}
                              >
                                {score}/40
                              </span>
                              <div className="h-2 w-20 overflow-hidden rounded-full bg-gray-100">
                                <div
                                  className={`h-full rounded-full ${scoreBarColor(
                                    score
                                  )}`}
                                  style={{
                                    width: `${(score / 40) * 100}%`,
                                  }}
                                />
                              </div>
                            </div>
                          </td>
                          <td className="px-5 py-3.5">
                            <button
                              type="button"
                              onClick={() => openStudentDetails(student)}
                              className="font-semibold text-orange-700 hover:text-orange-900"
                            >
                              View details
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Recent incidents */}
          <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-gray-100 p-5">
              <div>
                <h2 className="font-bold text-gray-900">Recent incidents</h2>
                <p className="mt-1 text-sm text-gray-500">
                  Latest student discipline records.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('incidents')}
                className="text-sm font-semibold text-orange-700 hover:text-orange-900"
              >
                View all
              </button>
            </div>

            {incidents.length === 0 ? (
              <div className="p-8 text-center text-sm text-gray-500">
                No incidents have been recorded yet.
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {[...incidents]
                  .sort(
                    (a, b) =>
                      new Date(b.date || 0).getTime() -
                      new Date(a.date || 0).getTime()
                  )
                  .slice(0, 5)
                  .map((incident) => (
                    <button
                      type="button"
                      key={incident.id}
                      onClick={() => openIncidentDetails(incident)}
                      className="flex w-full flex-col gap-2 px-5 py-4 text-left transition hover:bg-gray-50 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <p className="font-semibold text-gray-900">
                          {incident.title}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          {studentName(incident.student)} ·{' '}
                          {formatDate(incident.date)}
                        </p>
                      </div>
                      <StatusBadge status={incident.status} />
                    </button>
                  ))}
              </div>
            )}
          </section>

          {/* Quick information */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-blue-50 p-2.5 text-blue-700">
                  <Shield size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900">
                    Conduct scoring
                  </h3>
                  <p className="text-xs text-gray-500">
                    Starting score: 40/40
                  </p>
                </div>
              </div>
              <p className="mt-4 text-sm leading-6 text-gray-600">
                When an incident is approved, the deduction points configured
                on its linked rule are subtracted from the student's conduct
                score. The score cannot fall below zero.
              </p>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-orange-50 p-2.5 text-orange-700">
                  <Gavel size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900">
                    Sanction management
                  </h3>
                  <p className="text-xs text-gray-500">
                    Record actions linked to incidents and rules
                  </p>
                </div>
              </div>
              <p className="mt-4 text-sm leading-6 text-gray-600">
                Sanctions are managed separately from conduct deductions.
                Creating a sanction does not automatically deduct conduct
                points; the approved incident's linked rule controls that
                deduction.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================
          INCIDENTS TAB
      ===================================================== */}
      {activeTab === 'incidents' && (
        <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-gray-100 p-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="font-bold text-gray-900">Incident records</h2>
              <p className="mt-1 text-sm text-gray-500">
                Record, review and make decisions on student incidents.
              </p>
            </div>
            <PrimaryButton onClick={openCreateIncident}>
              <Plus size={17} />
              Record incident
            </PrimaryButton>
          </div>

          <div className="flex flex-col gap-3 border-b border-gray-100 p-4 sm:flex-row">
            <div className="relative flex-1">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                className={`${inputClass} pl-9`}
                placeholder="Search student or incident..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
            <div className="relative sm:w-52">
              <Filter
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <select
                className={`${inputClass} pl-9`}
                value={incidentStatusFilter}
                onChange={(event) =>
                  setIncidentStatusFilter(event.target.value)
                }
              >
                <option value="ALL">All statuses</option>
                <option value="RECORDED">Recorded</option>
                <option value="REVIEWED">Reviewed</option>
                <option value="APPROVED">Approved</option>
                <option value="REJECTED">Rejected</option>
              </select>
            </div>
          </div>

          {filteredIncidents.length === 0 ? (
            <div className="p-10 text-center">
              <ClipboardList
                size={36}
                className="mx-auto mb-3 text-gray-300"
              />
              <p className="font-semibold text-gray-800">
                No matching incidents
              </p>
              <p className="mt-1 text-sm text-gray-500">
                Record a new incident or change your search filters.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                  <tr>
                    <th className="px-5 py-3">Incident</th>
                    <th className="px-5 py-3">Student</th>
                    <th className="px-5 py-3">Rule</th>
                    <th className="px-5 py-3">Date</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredIncidents.map((incident) => (
                    <tr key={incident.id} className="hover:bg-gray-50">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-gray-900">
                          {incident.title}
                        </p>
                        <p className="mt-1 max-w-xs truncate text-xs text-gray-500">
                          {incident.description || 'No description'}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-medium text-gray-800">
                          {studentName(incident.student)}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          {incident.student?.studentNumber || `ID: ${incident.studentId}`}
                        </p>
                      </td>
                      <td className="px-5 py-4 text-gray-600">
                        {incident.rule?.title ||
                          rules.find((r) => r.id === incident.ruleId)?.title ||
                          '—'}
                      </td>
                      <td className="px-5 py-4 text-gray-600">
                        {formatDate(incident.date)}
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={incident.status} />
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            title="View incident"
                            onClick={() => openIncidentDetails(incident)}
                            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-900"
                          >
                            <Eye size={17} />
                          </button>

                          {incident.status === 'RECORDED' && (
                            <button
                              type="button"
                              title="Review incident"
                              disabled={saving}
                              onClick={() => reviewIncident(incident)}
                              className="rounded-lg p-2 text-blue-600 hover:bg-blue-50 disabled:opacity-50"
                            >
                              <ClipboardList size={17} />
                            </button>
                          )}

                          {(incident.status === 'RECORDED' ||
                            incident.status === 'REVIEWED') && (
                            <>
                              <button
                                type="button"
                                title="Approve incident"
                                disabled={saving}
                                onClick={() => approveIncident(incident)}
                                className="rounded-lg p-2 text-green-600 hover:bg-green-50 disabled:opacity-50"
                              >
                                <Check size={17} />
                              </button>
                              <button
                                type="button"
                                title="Reject incident"
                                disabled={saving}
                                onClick={() => rejectIncident(incident)}
                                className="rounded-lg p-2 text-red-600 hover:bg-red-50 disabled:opacity-50"
                              >
                                <X size={17} />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* =====================================================
          RULES TAB
      ===================================================== */}
      {activeTab === 'rules' && (
        <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-bold text-gray-900">School rules</h2>
              <p className="mt-1 text-sm text-gray-500">
                Define school regulations and their conduct deductions.
              </p>
            </div>
            <PrimaryButton onClick={openCreateRule}>
              <Plus size={17} />
              Add rule
            </PrimaryButton>
          </div>

          <div className="flex flex-col gap-3 border-b border-gray-100 p-4 sm:flex-row">
            <div className="relative flex-1">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                className={`${inputClass} pl-9`}
                placeholder="Search rules..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
            <select
              className={`${inputClass} sm:w-48`}
              value={ruleStatusFilter}
              onChange={(event) => setRuleStatusFilter(event.target.value)}
            >
              <option value="ALL">All rules</option>
              <option value="ACTIVE">Active only</option>
              <option value="INACTIVE">Inactive only</option>
            </select>
          </div>

          {filteredRules.length === 0 ? (
            <div className="p-10 text-center">
              <BookOpen size={36} className="mx-auto mb-3 text-gray-300" />
              <p className="font-semibold text-gray-800">No rules found</p>
              <p className="mt-1 text-sm text-gray-500">
                Add school rules to define conduct expectations and deductions.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 p-4 lg:grid-cols-2">
              {filteredRules.map((rule) => (
                <div
                  key={rule.id}
                  className="rounded-xl border border-gray-200 p-5 transition hover:border-orange-200"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-bold text-gray-900">
                          {rule.title}
                        </h3>
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                            rule.isActive
                              ? 'bg-green-100 text-green-700'
                              : 'bg-gray-100 text-gray-600'
                          }`}
                        >
                          {rule.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                      <p className="mt-1 text-xs font-medium uppercase tracking-wide text-gray-500">
                        {rule.category || 'Uncategorized'}
                      </p>
                    </div>
                    <div className="shrink-0 rounded-xl bg-red-50 px-3 py-2 text-center">
                      <p className="text-xl font-bold text-red-700">
                        -{rule.deductionPoints ?? 0}
                      </p>
                      <p className="text-[10px] font-semibold uppercase text-red-600">
                        Conduct
                      </p>
                    </div>
                  </div>

                  <p className="mt-4 min-h-10 text-sm leading-6 text-gray-600">
                    {rule.description || 'No description provided.'}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 pt-4">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEditRule(rule)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50"
                      >
                        <Edit3 size={14} />
                        Edit
                      </button>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => toggleRule(rule)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                      >
                        {rule.isActive ? (
                          <ToggleRight size={15} />
                        ) : (
                          <ToggleLeft size={15} />
                        )}
                        {rule.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    </div>
                    <span className="text-xs text-gray-400">
                      Rule #{rule.id}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* =====================================================
          SANCTIONS TAB
      ===================================================== */}
      {activeTab === 'sanctions' && (
        <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-bold text-gray-900">Sanctions</h2>
              <p className="mt-1 text-sm text-gray-500">
                Manage disciplinary actions associated with incidents.
              </p>
            </div>
            <PrimaryButton onClick={openCreateSanction}>
              <Plus size={17} />
              Add sanction
            </PrimaryButton>
          </div>

          <div className="flex flex-col gap-3 border-b border-gray-100 p-4 sm:flex-row">
            <div className="relative flex-1">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                className={`${inputClass} pl-9`}
                placeholder="Search sanctions..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
            <select
              className={`${inputClass} sm:w-48`}
              value={sanctionStatusFilter}
              onChange={(event) =>
                setSanctionStatusFilter(event.target.value)
              }
            >
              <option value="ALL">All sanctions</option>
              <option value="ACTIVE">Active only</option>
              <option value="INACTIVE">Inactive only</option>
            </select>
          </div>

          {filteredSanctions.length === 0 ? (
            <div className="p-10 text-center">
              <Gavel size={36} className="mx-auto mb-3 text-gray-300" />
              <p className="font-semibold text-gray-800">No sanctions found</p>
              <p className="mt-1 text-sm text-gray-500">
                Sanctions linked to incidents will appear here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                  <tr>
                    <th className="px-5 py-3">Sanction</th>
                    <th className="px-5 py-3">Incident</th>
                    <th className="px-5 py-3">Rule</th>
                    <th className="px-5 py-3">Duration</th>
                    <th className="px-5 py-3">Period</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredSanctions.map((sanction) => (
                    <tr key={sanction.id} className="hover:bg-gray-50">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-gray-900">
                          {sanction.title}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          {sanction.description || 'No description'}
                        </p>
                      </td>
                      <td className="px-5 py-4 text-gray-600">
                        {sanction.incident?.title ||
                          incidents.find(
                            (item) => item.id === sanction.incidentId
                          )?.title ||
                          `Incident #${sanction.incidentId}`}
                      </td>
                      <td className="px-5 py-4 text-gray-600">
                        {sanction.rule?.title ||
                          rules.find((rule) => rule.id === sanction.ruleId)
                            ?.title ||
                          `Rule #${sanction.ruleId}`}
                      </td>
                      <td className="px-5 py-4 text-gray-600">
                        {sanction.durationDays !== undefined &&
                        sanction.durationDays !== null
                          ? `${sanction.durationDays} days`
                          : '—'}
                      </td>
                      <td className="px-5 py-4 text-gray-600">
                        {formatDate(sanction.startDate)}
                        <span className="mx-1">–</span>
                        {formatDate(sanction.endDate)}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                            sanction.isActive
                              ? 'bg-green-100 text-green-700'
                              : 'bg-gray-100 text-gray-600'
                          }`}
                        >
                          {sanction.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            title="Edit sanction"
                            onClick={() => openEditSanction(sanction)}
                            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-900"
                          >
                            <Edit3 size={17} />
                          </button>
                          <button
                            type="button"
                            title={
                              sanction.isActive ? 'Deactivate' : 'Activate'
                            }
                            disabled={saving}
                            onClick={() => toggleSanction(sanction)}
                            className="rounded-lg p-2 text-orange-600 hover:bg-orange-50 disabled:opacity-50"
                          >
                            {sanction.isActive ? (
                              <ToggleRight size={18} />
                            ) : (
                              <ToggleLeft size={18} />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* =====================================================
          INCIDENT CREATE MODAL
      ===================================================== */}
      {modal === 'incident' && (
        <Modal
          title="Record student incident"
          subtitle="Record an incident and link it to the relevant school rule."
          onClose={closeModal}
        >
          <form onSubmit={submitIncident} className="space-y-4">
            <Field label="Student" required>
              <select
                className={inputClass}
                value={incidentForm.studentId}
                onChange={(event) =>
                  setIncidentForm((previous) => ({
                    ...previous,
                    studentId: event.target.value,
                  }))
                }
                required
              >
                <option value="">Select student</option>
                {students.map((student) => (
                  <option key={student.id} value={student.id}>
                    {studentName(student)} —{' '}
                    {student.studentNumber || `ID ${student.id}`} (
                    {studentClass(student)})
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Applicable school rule" required>
              <select
                className={inputClass}
                value={incidentForm.ruleId}
                onChange={(event) => {
                  const rule = rules.find(
                    (item) => item.id === Number(event.target.value)
                  );

                  setIncidentForm((previous) => ({
                    ...previous,
                    ruleId: event.target.value,
                    category: rule?.category || previous.category,
                    title: previous.title || rule?.title || '',
                  }));
                }}
                required
              >
                <option value="">Select active rule</option>
                {activeRules.map((rule) => (
                  <option key={rule.id} value={rule.id}>
                    {rule.title} — Deduct {rule.deductionPoints} marks
                  </option>
                ))}
              </select>
              {activeRules.length === 0 && (
                <span className="mt-1 block text-xs text-red-600">
                  No active rules are available. Create or activate a rule first.
                </span>
              )}
            </Field>

            <Field label="Incident title" required>
              <input
                className={inputClass}
                value={incidentForm.title}
                onChange={(event) =>
                  setIncidentForm((previous) => ({
                    ...previous,
                    title: event.target.value,
                  }))
                }
                placeholder="Enter incident title"
                required
              />
            </Field>

            <Field label="Description">
              <textarea
                className={inputClass}
                rows={4}
                value={incidentForm.description}
                onChange={(event) =>
                  setIncidentForm((previous) => ({
                    ...previous,
                    description: event.target.value,
                  }))
                }
                placeholder="Describe what happened, including relevant details..."
              />
            </Field>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Category">
                <input
                  className={inputClass}
                  value={incidentForm.category}
                  onChange={(event) =>
                    setIncidentForm((previous) => ({
                      ...previous,
                      category: event.target.value,
                    }))
                  }
                  placeholder="e.g. GENERAL"
                />
              </Field>

              <Field label="Incident date" required>
                <input
                  type="date"
                  className={inputClass}
                  value={incidentForm.date}
                  onChange={(event) =>
                    setIncidentForm((previous) => ({
                      ...previous,
                      date: event.target.value,
                    }))
                  }
                  required
                />
              </Field>
            </div>

            {incidentForm.ruleId && (
              <div className="rounded-lg border border-orange-200 bg-orange-50 p-3">
                <p className="text-sm font-semibold text-orange-900">
                  Conduct deduction on approval
                </p>
                <p className="mt-1 text-sm text-orange-800">
                  The selected rule deducts{' '}
                  <strong>
                    {
                      rules.find(
                        (rule) => rule.id === Number(incidentForm.ruleId)
                      )?.deductionPoints
                    }{' '}
                    marks
                  </strong>{' '}
                  from the student's conduct score after approval.
                </p>
              </div>
            )}

            <div className="flex flex-col-reverse gap-2 border-t border-gray-100 pt-4 sm:flex-row sm:justify-end">
              <SecondaryButton onClick={closeModal}>
                Cancel
              </SecondaryButton>
              <PrimaryButton
                type="submit"
                loading={saving}
                disabled={students.length === 0 || activeRules.length === 0}
              >
                Record incident
              </PrimaryButton>
            </div>
          </form>
        </Modal>
      )}

      {/* =====================================================
          RULE CREATE / EDIT MODAL
      ===================================================== */}
      {modal === 'rule' && (
        <Modal
          title={editingRule ? 'Edit school rule' : 'Create school rule'}
          subtitle="Define a regulation and its conduct deduction."
          onClose={closeModal}
        >
          <form onSubmit={submitRule} className="space-y-4">
            <Field label="Rule title" required>
              <input
                className={inputClass}
                value={ruleForm.title}
                onChange={(event) =>
                  setRuleForm((previous) => ({
                    ...previous,
                    title: event.target.value,
                  }))
                }
                placeholder="e.g. Unauthorized absence"
                required
              />
            </Field>

            <Field label="Description">
              <textarea
                className={inputClass}
                rows={4}
                value={ruleForm.description}
                onChange={(event) =>
                  setRuleForm((previous) => ({
                    ...previous,
                    description: event.target.value,
                  }))
                }
                placeholder="Explain the rule and expected student behaviour..."
              />
            </Field>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Category" required>
                <input
                  className={inputClass}
                  value={ruleForm.category}
                  onChange={(event) =>
                    setRuleForm((previous) => ({
                      ...previous,
                      category: event.target.value,
                    }))
                  }
                  placeholder="e.g. ATTENDANCE"
                  required
                />
              </Field>

              <Field label="Conduct deduction (0–40)" required>
                <input
                  type="number"
                  min="0"
                  max="40"
                  step="1"
                  className={inputClass}
                  value={ruleForm.deductionPoints}
                  onChange={(event) =>
                    setRuleForm((previous) => ({
                      ...previous,
                      deductionPoints: event.target.value,
                    }))
                  }
                  required
                />
              </Field>
            </div>

            <label className="flex items-center gap-3 rounded-lg border border-gray-200 p-3">
              <input
                type="checkbox"
                checked={ruleForm.isActive}
                onChange={(event) =>
                  setRuleForm((previous) => ({
                    ...previous,
                    isActive: event.target.checked,
                  }))
                }
                className="h-4 w-4 rounded border-gray-300 text-orange-600 focus:ring-orange-500"
              />
              <span>
                <span className="block text-sm font-semibold text-gray-800">
                  Rule is active
                </span>
                <span className="block text-xs text-gray-500">
                  Active rules can be selected when recording incidents.
                </span>
              </span>
            </label>

            <div className="rounded-lg bg-gray-50 p-3 text-sm text-gray-600">
              The starting conduct score is 40/40. The deduction is applied
              when an incident linked to this rule is approved.
            </div>

            <div className="flex flex-col-reverse gap-2 border-t border-gray-100 pt-4 sm:flex-row sm:justify-end">
              <SecondaryButton onClick={closeModal}>
                Cancel
              </SecondaryButton>
              <PrimaryButton type="submit" loading={saving}>
                {editingRule ? 'Save changes' : 'Create rule'}
              </PrimaryButton>
            </div>
          </form>
        </Modal>
      )}

      {/* =====================================================
          SANCTION CREATE / EDIT MODAL
      ===================================================== */}
      {modal === 'sanction' && (
        <Modal
          title={editingSanction ? 'Edit sanction' : 'Create sanction'}
          subtitle="Link a disciplinary action to an incident and school rule."
          onClose={closeModal}
        >
          <form onSubmit={submitSanction} className="space-y-4">
            {!editingSanction && (
              <>
                <Field label="Incident" required>
                  <select
                    className={inputClass}
                    value={sanctionForm.incidentId}
                    onChange={(event) => {
                      const incident = incidents.find(
                        (item) => item.id === Number(event.target.value)
                      );

                      setSanctionForm((previous) => ({
                        ...previous,
                        incidentId: event.target.value,
                        ruleId: incident?.ruleId
                          ? String(incident.ruleId)
                          : previous.ruleId,
                      }));
                    }}
                    required
                  >
                    <option value="">Select incident</option>
                    {incidents
                      .filter(
                        (incident) =>
                          incident.status === 'APPROVED' ||
                          incident.status === 'REVIEWED'
                      )
                      .map((incident) => (
                        <option key={incident.id} value={incident.id}>
                          #{incident.id} — {incident.title} —{' '}
                          {studentName(incident.student)}
                        </option>
                      ))}
                  </select>
                  <span className="mt-1 block text-xs text-gray-500">
                    Select the incident associated with this sanction.
                  </span>
                </Field>

                <Field label="School rule" required>
                  <select
                    className={inputClass}
                    value={sanctionForm.ruleId}
                    onChange={(event) =>
                      setSanctionForm((previous) => ({
                        ...previous,
                        ruleId: event.target.value,
                      }))
                    }
                    required
                  >
                    <option value="">Select rule</option>
                    {rules.map((rule) => (
                      <option key={rule.id} value={rule.id}>
                        {rule.title}
                      </option>
                    ))}
                  </select>
                </Field>
              </>
            )}

            <Field label="Sanction title" required>
              <input
                className={inputClass}
                value={sanctionForm.title}
                onChange={(event) =>
                  setSanctionForm((previous) => ({
                    ...previous,
                    title: event.target.value,
                  }))
                }
                placeholder="e.g. Formal written warning"
                required
              />
            </Field>

            <Field label="Description">
              <textarea
                className={inputClass}
                rows={3}
                value={sanctionForm.description}
                onChange={(event) =>
                  setSanctionForm((previous) => ({
                    ...previous,
                    description: event.target.value,
                  }))
                }
                placeholder="Describe the disciplinary action..."
              />
            </Field>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Penalty points">
                <input
                  type="number"
                  min="0"
                  className={inputClass}
                  value={sanctionForm.penaltyPoints}
                  onChange={(event) =>
                    setSanctionForm((previous) => ({
                      ...previous,
                      penaltyPoints: event.target.value,
                    }))
                  }
                />
              </Field>

              <Field label="Duration (days)">
                <input
                  type="number"
                  min="0"
                  className={inputClass}
                  value={sanctionForm.durationDays}
                  onChange={(event) =>
                    setSanctionForm((previous) => ({
                      ...previous,
                      durationDays: event.target.value,
                    }))
                  }
                  placeholder="Optional"
                />
              </Field>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Start date">
                <input
                  type="date"
                  className={inputClass}
                  value={sanctionForm.startDate}
                  onChange={(event) =>
                    setSanctionForm((previous) => ({
                      ...previous,
                      startDate: event.target.value,
                    }))
                  }
                />
              </Field>

              <Field label="End date">
                <input
                  type="date"
                  className={inputClass}
                  value={sanctionForm.endDate}
                  min={sanctionForm.startDate || undefined}
                  onChange={(event) =>
                    setSanctionForm((previous) => ({
                      ...previous,
                      endDate: event.target.value,
                    }))
                  }
                />
              </Field>
            </div>

            <div className="rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm text-blue-800">
              A sanction is a disciplinary action. Conduct deductions are
              calculated separately from the approved incident's linked rule.
            </div>

            <div className="flex flex-col-reverse gap-2 border-t border-gray-100 pt-4 sm:flex-row sm:justify-end">
              <SecondaryButton onClick={closeModal}>
                Cancel
              </SecondaryButton>
              <PrimaryButton type="submit" loading={saving}>
                {editingSanction ? 'Save changes' : 'Create sanction'}
              </PrimaryButton>
            </div>
          </form>
        </Modal>
      )}

      {/* =====================================================
          INCIDENT DETAILS MODAL
      ===================================================== */}
      {modal === 'incidentDetails' && selectedIncident && (
        <Modal
          title="Incident details"
          subtitle={`Incident #${selectedIncident.id}`}
          onClose={closeModal}
        >
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-lg font-bold text-gray-900">
                {selectedIncident.title}
              </h3>
              <StatusBadge status={selectedIncident.status} />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-lg bg-gray-50 p-3">
                <p className="text-xs text-gray-500">Student</p>
                <p className="mt-1 font-semibold text-gray-900">
                  {studentName(selectedIncident.student)}
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  {selectedIncident.student?.studentNumber || `Student ID ${selectedIncident.studentId}`}
                </p>
              </div>

              <div className="rounded-lg bg-gray-50 p-3">
                <p className="text-xs text-gray-500">Class</p>
                <p className="mt-1 font-semibold text-gray-900">
                  {studentClass(selectedIncident.student)}
                </p>
              </div>

              <div className="rounded-lg bg-gray-50 p-3">
                <p className="text-xs text-gray-500">Incident date</p>
                <p className="mt-1 font-semibold text-gray-900">
                  {formatDate(selectedIncident.date)}
                </p>
              </div>

              <div className="rounded-lg bg-gray-50 p-3">
                <p className="text-xs text-gray-500">Linked rule</p>
                <p className="mt-1 font-semibold text-gray-900">
                  {selectedIncident.rule?.title ||
                    rules.find((r) => r.id === selectedIncident.ruleId)?.title ||
                    'Not available'}
                </p>
              </div>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-gray-800">
                Description
              </h4>
              <p className="mt-2 whitespace-pre-wrap rounded-lg border border-gray-200 p-4 text-sm leading-6 text-gray-600">
                {selectedIncident.description || 'No description provided.'}
              </p>
            </div>

            {selectedIncident.decisionReason && (
              <div>
                <h4 className="text-sm font-semibold text-gray-800">
                  Decision note
                </h4>
                <p className="mt-2 rounded-lg border border-gray-200 p-4 text-sm text-gray-600">
                  {selectedIncident.decisionReason}
                </p>
              </div>
            )}

            {selectedIncident.status === 'APPROVED' && (
              <div className="rounded-lg border border-green-200 bg-green-50 p-4">
                <p className="flex items-center gap-2 text-sm font-semibold text-green-800">
                  <CheckCircle2 size={17} />
                  Incident approved
                </p>
                <p className="mt-1 text-sm text-green-700">
                  The backend should have applied the linked rule's conduct
                  deduction, subject to its configured deduction points.
                </p>
              </div>
            )}

            {(selectedIncident.status === 'RECORDED' ||
              selectedIncident.status === 'REVIEWED') && (
              <div className="flex flex-wrap justify-end gap-2 border-t border-gray-100 pt-4">
                {selectedIncident.status === 'RECORDED' && (
                  <SecondaryButton
                    onClick={async () => {
                      await reviewIncident(selectedIncident);
                      closeModal();
                    }}
                  >
                    Review
                  </SecondaryButton>
                )}
                <button
                  type="button"
                  disabled={saving}
                  onClick={async () => {
                    await rejectIncident(selectedIncident);
                    closeModal();
                  }}
                  className="rounded-lg border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                >
                  Reject
                </button>
                <PrimaryButton
                  onClick={async () => {
                    await approveIncident(selectedIncident);
                    closeModal();
                  }}
                >
                  <Check size={16} />
                  Approve incident
                </PrimaryButton>
              </div>
            )}
          </div>
        </Modal>
      )}

      {/* =====================================================
          STUDENT CONDUCT DETAILS MODAL
      ===================================================== */}
      {modal === 'studentDetails' && selectedStudent && (
        <Modal
          title="Student conduct profile"
          subtitle={studentName(selectedStudent)}
          onClose={closeModal}
        >
          {(() => {
            const score =
              typeof selectedStudent.conductScore === 'number'
                ? selectedStudent.conductScore
                : 40;

            const studentIncidents = selectedStudentIncidents;
            const approved = studentIncidents.filter(
              (incident) => incident.status === 'APPROVED'
            );

            return (
              <div className="space-y-5">
                <div className="rounded-xl border border-gray-200 p-4">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                      <p className="text-sm text-gray-500">Current conduct</p>
                      <p
                        className={`mt-1 text-4xl font-bold ${scoreColor(score)}`}
                      >
                        {score}
                        <span className="text-xl text-gray-400">/40</span>
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {40 - score} conduct marks lost
                      </p>
                    </div>
                    <div className="rounded-xl bg-gray-50 p-4">
                      <p className="text-xs text-gray-500">Student code</p>
                      <p className="mt-1 font-bold text-gray-900">
                        {selectedStudent.studentNumber || '—'}
                      </p>
                      <p className="mt-3 text-xs text-gray-500">Class</p>
                      <p className="mt-1 font-bold text-gray-900">
                        {studentClass(selectedStudent)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 h-3 overflow-hidden rounded-full bg-gray-100">
                    <div
                      className={`h-full rounded-full transition-all ${scoreBarColor(
                        score
                      )}`}
                      style={{
                        width: `${Math.max(0, Math.min(100, (score / 40) * 100))}%`,
                      }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-lg bg-gray-50 p-4">
                    <p className="text-xs text-gray-500">Total incidents</p>
                    <p className="mt-1 text-2xl font-bold text-gray-900">
                      {studentIncidents.length}
                    </p>
                  </div>
                  <div className="rounded-lg bg-gray-50 p-4">
                    <p className="text-xs text-gray-500">Approved incidents</p>
                    <p className="mt-1 text-2xl font-bold text-gray-900">
                      {approved.length}
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="mb-3 font-bold text-gray-900">
                    Incident history
                  </h3>

                  {studentIncidents.length === 0 ? (
                    <p className="rounded-lg bg-gray-50 p-5 text-center text-sm text-gray-500">
                      No incidents found for this student.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {studentIncidents
                        .slice()
                        .sort(
                          (a, b) =>
                            new Date(b.date || 0).getTime() -
                            new Date(a.date || 0).getTime()
                        )
                        .map((incident) => (
                          <div
                            key={incident.id}
                            className="flex flex-col justify-between gap-2 rounded-lg border border-gray-200 p-3 sm:flex-row sm:items-center"
                          >
                            <div>
                              <p className="text-sm font-semibold text-gray-900">
                                {incident.title}
                              </p>
                              <p className="mt-1 text-xs text-gray-500">
                                {formatDate(incident.date)}
                              </p>
                            </div>
                            <StatusBadge status={incident.status} />
                          </div>
                        ))}
                    </div>
                  )}
                </div>

                <p className="rounded-lg border border-blue-200 bg-blue-50 p-3 text-xs leading-5 text-blue-800">
                  This view shows the current conduct score and incidents
                  returned by the API. A detailed itemized deduction ledger is
                  not displayed because a conduct-deduction history endpoint
                  has not yet been provided.
                </p>
              </div>
            );
          })()}
        </Modal>
      )}
    </div>
  );
};

export default Discipline;
