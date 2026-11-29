
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Download,
  FileText,
  Filter,
  GraduationCap,
  Printer,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { api } from '../../services/api';

type AnyRecord = Record<string, any>;

type ReportTab =
  | 'overview'
  | 'permissions'
  | 'incidents'
  | 'sanctions'
  | 'conduct'
  | 'attendance';

const REPORT_TABS: { id: ReportTab; label: string; icon: React.ElementType }[] = [
  { id: 'overview', label: 'Overview', icon: Activity },
  { id: 'permissions', label: 'Permissions', icon: ShieldCheck },
  { id: 'incidents', label: 'Incidents', icon: AlertTriangle },
  { id: 'sanctions', label: 'Punishments', icon: ClipboardList },
  { id: 'conduct', label: 'Conduct', icon: ShieldAlert },
  { id: 'attendance', label: 'Attendance', icon: CalendarDays },
];

const unwrap = (response: any): any => {
  let value = response?.data ?? response;

  for (let i = 0; i < 4; i += 1) {
    if (
      value &&
      typeof value === 'object' &&
      !Array.isArray(value) &&
      Object.prototype.hasOwnProperty.call(value, 'data')
    ) {
      value = value.data;
    } else {
      break;
    }
  }

  return value;
};

const asArray = (value: any): AnyRecord[] => {
  const result = unwrap(value);

  if (Array.isArray(result)) return result;
  if (Array.isArray(result?.items)) return result.items;
  if (Array.isArray(result?.records)) return result.records;
  if (Array.isArray(result?.results)) return result.results;

  return [];
};

const getText = (...values: any[]): string => {
  for (const value of values) {
    if (value !== undefined && value !== null && String(value).trim()) {
      return String(value);
    }
  }

  return '';
};

const fullName = (person: any): string => {
  if (!person) return 'Unknown student';

  if (typeof person === 'string') return person;

  const name = [
    person.firstName,
    person.middleName,
    person.lastName,
  ].filter(Boolean).join(' ');

  return name || getText(person.name, person.fullName, person.studentName, 'Unknown student');
};

const studentName = (record: AnyRecord): string => {
  return fullName(
    record.student ??
    record.studentDetails ??
    record.affectedStudent ??
    record
  );
};

const formatDate = (value: any): string => {
  if (!value) return '—';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return String(value);

  return date.toLocaleDateString(undefined, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const dateInput = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const isWeekendDate = (value: any): boolean => {
  if (!value) return false;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return false;

  return date.getDay() === 0 || date.getDay() === 6;
};

const dateRangeIncludesWeekend = (start: any, end: any): boolean => {
  if (!start || !end) return false;

  const first = new Date(start);
  const last = new Date(end);

  if (
    Number.isNaN(first.getTime()) ||
    Number.isNaN(last.getTime())
  ) {
    return false;
  }

  const current = new Date(first);
  current.setHours(0, 0, 0, 0);
  last.setHours(0, 0, 0, 0);

  // Avoid an excessively long date iteration.
  const maxDays = 370;
  let checked = 0;

  while (current <= last && checked < maxDays) {
    if (current.getDay() === 0 || current.getDay() === 6) {
      return true;
    }

    current.setDate(current.getDate() + 1);
    checked += 1;
  }

  return false;
};

const getSanctionWeekendInfo = (sanction: AnyRecord) => {
  const description = [
    sanction.title,
    sanction.description,
    sanction.reason,
    sanction.sanctionType,
    sanction.type,
  ].filter(Boolean).join(' ').toLowerCase();

  const descriptionMatch =
    /\bweekend(s)?\b|\bsaturday(s)?\b|\bsunday(s)?\b|\bweekend detention\b/.test(
      description
    );

  const startDate = sanction.startDate;
  const endDate = sanction.endDate;

  const weekendDateMatch =
    isWeekendDate(startDate) ||
    isWeekendDate(endDate) ||
    dateRangeIncludesWeekend(startDate, endDate);

  return {
    isWeekend: descriptionMatch || weekendDateMatch,
    reason: descriptionMatch
      ? 'Weekend punishment mentioned in description'
      : weekendDateMatch
        ? 'Punishment dates include a weekend'
        : '',
  };
};

const getRoleLabel = (person: any, permission: AnyRecord): string => {
  const role = getText(
    person?.role?.name,
    person?.role,
    person?.roleName,
    permission.authorizedByRole,
    permission.grantedByRole,
    permission.approvedByRole,
    permission.createdByRole,
    permission.staffRole,
    permission.grantedBy?.role?.name,
    permission.approvedBy?.role?.name
  ).toUpperCase();

  if (role.includes('HEADMASTER')) return 'Headmaster';
  if (role.includes('DISCIPLINE')) return 'Discipline Staff';
  if (role.includes('ADMIN')) return 'Administrator';
  if (role.includes('TEACHER')) return 'Teacher';

  return role || 'Staff role not provided';
};

const getPermissionAuthorizer = (permission: AnyRecord) => {
  const person =
    permission.authorizedBy ??
    permission.grantedBy ??
    permission.approvedBy ??
    permission.createdBy ??
    permission.staff ??
    permission.headmaster ??
    permission.disciplineStaff ??
    permission.grantedByUser ??
    permission.approvedByUser ??
    null;

  const name = fullName(person);

  const role = getRoleLabel(person, permission);

  return {
    name: person ? name : getText(
      permission.authorizedByName,
      permission.grantedByName,
      permission.approvedByName,
      permission.createdByName,
      'Authorizer not provided by API'
    ),
    role,
  };
};

const getStatusClass = (status: any): string => {
  const value = String(status || '').toUpperCase();

  if (
    ['APPROVED', 'ACTIVE', 'COMPLETED', 'PRESENT', 'RESOLVED'].includes(value)
  ) {
    return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  }

  if (
    ['REJECTED', 'CANCELLED', 'DISMISSED', 'ABSENT'].includes(value)
  ) {
    return 'bg-red-50 text-red-700 border-red-200';
  }

  if (
    ['RECORDED', 'REVIEWED', 'PENDING', 'LATE'].includes(value)
  ) {
    return 'bg-amber-50 text-amber-700 border-amber-200';
  }

  return 'bg-slate-100 text-slate-600 border-slate-200';
};

const StatusBadge = ({ status }: { status: any }) => (
  <span
    className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold ${getStatusClass(status)}`}
  >
    {String(status || 'Unknown').replace(/_/g, ' ')}
  </span>
);

const StatCard = ({
  title,
  value,
  description,
  icon: Icon,
  color,
}: {
  title: string;
  value: string | number;
  description: string;
  icon: React.ElementType;
  color: string;
}) => (
  <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
    <div className="flex items-start justify-between gap-3">
      <div>
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <p className="mt-2 text-3xl font-bold text-slate-900">{value}</p>
        <p className="mt-1 text-xs text-slate-500">{description}</p>
      </div>
      <div className={`rounded-xl p-3 ${color}`}>
        <Icon size={22} />
      </div>
    </div>
  </div>
);

const EmptyState = ({ message }: { message: string }) => (
  <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-5 py-12 text-center">
    <FileText className="mx-auto text-slate-400" size={32} />
    <p className="mt-3 font-semibold text-slate-700">No records found</p>
    <p className="mt-1 text-sm text-slate-500">{message}</p>
  </div>
);

const SectionError = ({ message }: { message: string }) => (
  <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
    <AlertCircle size={19} className="mt-0.5 shrink-0" />
    <div>
      <p className="font-semibold">Could not load this report section</p>
      <p className="mt-1">{message}</p>
    </div>
  </div>
);

const Reports: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ReportTab>('overview');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [students, setStudents] = useState<AnyRecord[]>([]);
  const [permissions, setPermissions] = useState<AnyRecord[]>([]);
  const [incidents, setIncidents] = useState<AnyRecord[]>([]);
  const [sanctions, setSanctions] = useState<AnyRecord[]>([]);
  const [attendanceSummary, setAttendanceSummary] = useState<AnyRecord | null>(null);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [search, setSearch] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [weekendOnly, setWeekendOnly] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<AnyRecord | null>(null);

  const loadReports = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    setErrors({});

    const requests: {
      key: string;
      request: Promise<any>;
      success: (value: any) => void;
    }[] = [
      {
        key: 'students',
        request: api.get('/students'),
        success: (value) => setStudents(asArray(value)),
      },
      {
        key: 'activePermissions',
        request: api.get('/permissions/active'),
        success: (value) => setPermissions(asArray(value)),
      },
      {
        key: 'cancelledPermissions',
        request: api.get('/permissions/cancelled'),
        success: (value) => setPermissions((current) => {
          const cancelled = asArray(value);
          const combined = [...current, ...cancelled];

          return Array.from(
            new Map(
              combined.map((item) => [
                item.id ?? `${item.studentId}-${item.startDate}-${item.endDate}`,
                item,
              ])
            ).values()
          );
        }),
      },
      {
        key: 'incidents',
        request: api.get('/incidents'),
        success: (value) => setIncidents(asArray(value)),
      },
      {
        key: 'sanctions',
        request: api.get('/sanctions'),
        success: (value) => setSanctions(asArray(value)),
      },
    ];

    const attendanceParams = new URLSearchParams();

    if (startDate) attendanceParams.set('startDate', startDate);
    if (endDate) attendanceParams.set('endDate', endDate);

    const attendanceQuery = attendanceParams.toString();

    requests.push({
      key: 'attendance',
      request: api.get(
        `/attendance/summary${attendanceQuery ? `?${attendanceQuery}` : ''}`
      ),
      success: (value) => {
        const result = unwrap(value);
        setAttendanceSummary(
          result && typeof result === 'object' ? result : null
        );
      },
    });

    const results = await Promise.allSettled(
      requests.map((item) => item.request)
    );

    const nextErrors: Record<string, string> = {};

    results.forEach((result, index) => {
      const item = requests[index];

      if (result.status === 'fulfilled') {
        item.success(result.value);
      } else {
        const reason = result.reason;
        nextErrors[item.key] =
          reason?.response?.data?.error?.message ||
          reason?.response?.data?.message ||
          reason?.message ||
          'An unexpected error occurred.';
      }
    });

    setErrors(nextErrors);
    setLoading(false);
    setRefreshing(false);
  }, [startDate, endDate]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const studentLookup = useMemo(() => {
    const map = new Map<string, AnyRecord>();

    students.forEach((student) => {
      map.set(String(student.id), student);
    });

    return map;
  }, [students]);

  const resolveStudent = (record: AnyRecord) => {
    if (record.student || record.studentDetails || record.affectedStudent) {
      return record.student ?? record.studentDetails ?? record.affectedStudent;
    }

    const id = record.studentId ?? record.incident?.studentId;

    return id !== undefined ? studentLookup.get(String(id)) : undefined;
  };

  const filtered = (records: AnyRecord[], dateFields: string[] = ['date']) => {
    return records.filter((record) => {
      const student = resolveStudent(record);
      const name = fullName(student);
      const studentNumber = getText(
        student?.studentNumber,
        student?.studentCode,
        record.studentNumber
      );

      const haystack = [
        name,
        studentNumber,
        record.title,
        record.description,
        record.reason,
        record.category,
        record.status,
        record.destination,
      ].filter(Boolean).join(' ').toLowerCase();

      if (search && !haystack.includes(search.toLowerCase())) {
        return false;
      }

      if (statusFilter !== 'ALL') {
        const status = String(record.status || '').toUpperCase();

        if (status !== statusFilter) return false;
      }

      if (startDate || endDate) {
        const dateValue = dateFields
          .map((field) => record[field])
          .find(Boolean);

        if (dateValue) {
          const date = dateInput(new Date(dateValue));

          if (startDate && date < startDate) return false;
          if (endDate && date > endDate) return false;
        }
      }

      return true;
    });
  };

  const filteredPermissions = useMemo(
    () => filtered(permissions, ['startDate', 'createdAt']),
    [permissions, search, statusFilter, startDate, endDate, studentLookup]
  );

  const filteredIncidents = useMemo(
    () => filtered(incidents, ['date', 'createdAt']),
    [incidents, search, statusFilter, startDate, endDate, studentLookup]
  );

  const sanctionRecords = useMemo(() => {
    const mapped = sanctions.map((sanction) => {
      const incident = sanction.incident;
      const student =
        resolveStudent(sanction) ??
        (incident ? resolveStudent(incident) : undefined);

      return {
        ...sanction,
        incident,
        student,
        _weekend: getSanctionWeekendInfo(sanction),
      };
    });

    return mapped.filter((sanction) => {
      const name = fullName(sanction.student);
      const incidentTitle = getText(
        sanction.incident?.title,
        sanction.incident?.description
      );

      const haystack = [
        name,
        sanction.student?.studentNumber,
        sanction.title,
        sanction.description,
        sanction.status,
        incidentTitle,
      ].filter(Boolean).join(' ').toLowerCase();

      if (search && !haystack.includes(search.toLowerCase())) {
        return false;
      }

      if (statusFilter !== 'ALL') {
        if (String(sanction.status || '').toUpperCase() !== statusFilter) {
          return false;
        }
      }

      if (weekendOnly && !sanction._weekend.isWeekend) return false;

      return true;
    });
  }, [
    sanctions,
    search,
    statusFilter,
    weekendOnly,
    studentLookup,
  ]);

  const involvedStudents = useMemo(() => {
    const map = new Map<string, {
      student: AnyRecord;
      incidents: AnyRecord[];
    }>();

    filteredIncidents.forEach((incident) => {
      const student = resolveStudent(incident);
      const id = getText(student?.id, incident.studentId);

      if (!id) return;

      const existing = map.get(id);

      if (existing) {
        existing.incidents.push(incident);
      } else {
        map.set(id, { student: student ?? {}, incidents: [incident] });
      }
    });

    return Array.from(map.values());
  }, [filteredIncidents, studentLookup]);

  const conductStudents = useMemo(() => {
    return students
      .map((student) => ({
        ...student,
        conductScore: Number(student.conductScore ?? 40),
      }))
      .sort((a, b) => a.conductScore - b.conductScore)
      .filter((student) => {
        const haystack = [
          fullName(student),
          student.studentNumber,
          student.class?.name,
        ].filter(Boolean).join(' ').toLowerCase();

        return !search || haystack.includes(search.toLowerCase());
      });
  }, [students, search]);

  const weekendSanctions = sanctions.filter(
    (sanction) => getSanctionWeekendInfo(sanction).isWeekend
  );

  const approvedIncidents = incidents.filter(
    (incident) => String(incident.status).toUpperCase() === 'APPROVED'
  );

  const lowConductStudents = students.filter(
    (student) => Number(student.conductScore ?? 40) <= 20
  );

  const attendanceTotal = Number(
    attendanceSummary?.total ??
    attendanceSummary?.totalRecords ??
    0
  );

  const attendancePresent = Number(attendanceSummary?.present ?? 0);
  const attendanceAbsent = Number(attendanceSummary?.absent ?? 0);
  const attendanceLate = Number(attendanceSummary?.late ?? 0);
  const attendanceExcused = Number(attendanceSummary?.excused ?? 0);

  const attendanceRate = attendanceTotal
    ? Math.round((attendancePresent / attendanceTotal) * 100)
    : 0;

  const permissionAuthorizer = (permission: AnyRecord) =>
    getPermissionAuthorizer(permission);

  const printReport = () => {
    window.print();
  };

  const exportCsv = (records: AnyRecord[], filename: string) => {
    if (!records.length) return;

    const columns = Object.keys(records[0]);

    const escapeCsv = (value: any) => {
      const text = String(value ?? '').replace(/"/g, '""');
      return `"${text}"`;
    };

    const csv = [
      columns.map(escapeCsv).join(','),
      ...records.map((record) =>
        columns.map((column) => escapeCsv(record[column])).join(',')
      ),
    ].join('\n');

    const blob = new Blob([`\uFEFF${csv}`], {
      type: 'text/csv;charset=utf-8;',
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = filename;
    link.click();

    URL.revokeObjectURL(url);
  };

  const exportPermissions = () => {
    exportCsv(
      filteredPermissions.map((permission) => {
        const authorizer = permissionAuthorizer(permission);

        return {
          Student: studentName({
            ...permission,
            student: resolveStudent(permission),
          }),
          StudentCode: resolveStudent(permission)?.studentNumber ?? '',
          Reason: permission.reason ?? '',
          StartDate: permission.startDate ?? '',
          EndDate: permission.endDate ?? '',
          Status: permission.status ?? '',
          AuthorizedBy: authorizer.name,
          AuthorizerRole: authorizer.role,
        };
      }),
      'imboni-permissions-report.csv'
    );
  };

  const exportIncidents = () => {
    exportCsv(
      filteredIncidents.map((incident) => ({
        Student: studentName({
          ...incident,
          student: resolveStudent(incident),
        }),
        StudentCode: resolveStudent(incident)?.studentNumber ?? '',
        Title: incident.title ?? '',
        Description: incident.description ?? '',
        Category: incident.category ?? '',
        Date: incident.date ?? '',
        Status: incident.status ?? '',
        Rule: incident.rule?.title ?? '',
      })),
      'imboni-incidents-report.csv'
    );
  };

  const exportSanctions = () => {
    exportCsv(
      sanctionRecords.map((sanction) => ({
        Student: fullName(sanction.student),
        StudentCode: sanction.student?.studentNumber ?? '',
        Sanction: sanction.title ?? '',
        Description: sanction.description ?? '',
        PenaltyPoints: sanction.penaltyPoints ?? '',
        DurationDays: sanction.durationDays ?? '',
        StartDate: sanction.startDate ?? '',
        EndDate: sanction.endDate ?? '',
        WeekendPunishment: sanction._weekend.isWeekend ? 'YES' : 'NO',
        WeekendFlagReason: sanction._weekend.reason,
        Status: sanction.status ?? (sanction.isActive ? 'ACTIVE' : ''),
      })),
      'imboni-sanctions-report.csv'
    );
  };

  const renderToolbar = (showStatus = true) => (
    <div className="mb-5 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
      <div className="relative w-full xl:max-w-sm">
        <Search
          size={18}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
        />
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search student, code or record..."
          className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {showStatus && (
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-orange-500"
          >
            <option value="ALL">All statuses</option>
            <option value="RECORDED">Recorded</option>
            <option value="REVIEWED">Reviewed</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
            <option value="ACTIVE">Active</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        )}

        <div className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2">
          <CalendarDays size={16} className="text-slate-400" />
          <input
            type="date"
            value={startDate}
            onChange={(event) => setStartDate(event.target.value)}
            aria-label="Start date"
            className="w-32 text-xs outline-none"
          />
          <span className="text-xs text-slate-400">to</span>
          <input
            type="date"
            value={endDate}
            onChange={(event) => setEndDate(event.target.value)}
            aria-label="End date"
            className="w-32 text-xs outline-none"
          />
        </div>

        <button
          type="button"
          onClick={() => {
            setSearch('');
            setStatusFilter('ALL');
            setStartDate('');
            setEndDate('');
            setWeekendOnly(false);
          }}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
        >
          <Filter size={15} />
          Clear
        </button>
      </div>
    </div>
  );

  const renderPermissionReport = () => (
    <section>
      {renderToolbar()}
      {errors.activePermissions && errors.cancelledPermissions && (
        <SectionError message="The permission endpoints could not be reached. Check the permission routes and backend server." />
      )}

      {!errors.activePermissions || !errors.cancelledPermissions ? (
        <>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-slate-900">Student permission records</h3>
              <p className="text-sm text-slate-500">
                Includes permissions granted by Headmaster and Discipline Staff.
              </p>
            </div>
            <button
              type="button"
              onClick={exportPermissions}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Download size={16} /> Export CSV
            </button>
          </div>

          {filteredPermissions.length ? (
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="min-w-[950px] w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Student</th>
                    <th className="px-4 py-3">Reason</th>
                    <th className="px-4 py-3">Permission period</th>
                    <th className="px-4 py-3">Authorized by</th>
                    <th className="px-4 py-3">Authorizer role</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredPermissions.map((permission, index) => {
                    const student = resolveStudent(permission);
                    const authorizer = permissionAuthorizer(permission);

                    return (
                      <tr key={permission.id ?? index} className="hover:bg-slate-50">
                        <td className="px-4 py-3">
                          <p className="font-semibold text-slate-900">{fullName(student)}</p>
                          <p className="text-xs text-slate-500">
                            {student?.studentNumber ?? 'No student code'}
                          </p>
                        </td>
                        <td className="max-w-48 px-4 py-3 text-slate-600">
                          {getText(permission.reason, permission.description, 'Not provided')}
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          <p>{formatDate(permission.startDate)}</p>
                          <p className="text-xs text-slate-400">
                            to {formatDate(permission.endDate)}
                          </p>
                        </td>
                        <td className="px-4 py-3 font-medium text-slate-700">
                          {authorizer.name}
                        </td>
                        <td className="px-4 py-3 text-slate-600">{authorizer.role}</td>
                        <td className="px-4 py-3">
                          <StatusBadge status={permission.status} />
                        </td>
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            onClick={() => setSelectedRecord({
                              ...permission,
                              _recordType: 'permission',
                            })}
                            className="font-semibold text-orange-600 hover:text-orange-700"
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState message="No permission records match the selected filters." />
          )}
        </>
      ) : null}
    </section>
  );

  const renderIncidentReport = () => (
    <section>
      {renderToolbar()}
      {errors.incidents && <SectionError message={errors.incidents} />}

      {!errors.incidents && (
        <>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-slate-900">Students involved in incidents</h3>
              <p className="text-sm text-slate-500">
                Each incident is listed with the student involved and its current status.
              </p>
            </div>
            <button
              type="button"
              onClick={exportIncidents}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Download size={16} /> Export CSV
            </button>
          </div>

          {filteredIncidents.length ? (
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="min-w-[900px] w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Student involved</th>
                    <th className="px-4 py-3">Incident</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Rule</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredIncidents.map((incident, index) => {
                    const student = resolveStudent(incident);

                    return (
                      <tr key={incident.id ?? index} className="hover:bg-slate-50">
                        <td className="px-4 py-3">
                          <p className="font-semibold text-slate-900">{fullName(student)}</p>
                          <p className="text-xs text-slate-500">
                            {student?.studentNumber ?? 'No student code'}
                          </p>
                        </td>
                        <td className="max-w-56 px-4 py-3">
                          <p className="font-medium text-slate-800">
                            {getText(incident.title, 'Untitled incident')}
                          </p>
                          <p className="line-clamp-2 text-xs text-slate-500">
                            {incident.description}
                          </p>
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          {getText(incident.category, '—')}
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          {getText(incident.rule?.title, incident.ruleTitle, '—')}
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          {formatDate(incident.date ?? incident.createdAt)}
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge status={incident.status} />
                        </td>
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            onClick={() => setSelectedRecord({
                              ...incident,
                              _recordType: 'incident',
                            })}
                            className="font-semibold text-orange-600 hover:text-orange-700"
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState message="No incident records match the selected filters." />
          )}

          <div className="mt-5 rounded-xl border border-orange-100 bg-orange-50 p-4">
            <div className="flex items-center gap-2 font-semibold text-orange-900">
              <Users size={18} />
              Students involved in incidents
            </div>
            <p className="mt-1 text-sm text-orange-800">
              {involvedStudents.length} distinct students are represented in the filtered incident records.
            </p>
          </div>
        </>
      )}
    </section>
  );

  const renderSanctionReport = () => (
    <section>
      {renderToolbar()}
      {errors.sanctions && <SectionError message={errors.sanctions} />}

      {!errors.sanctions && (
        <>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-slate-900">Student punishments and sanctions</h3>
              <p className="text-sm text-slate-500">
                Weekend punishments are flagged from sanction descriptions and dates.
              </p>
            </div>
            <button
              type="button"
              onClick={exportSanctions}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Download size={16} /> Export CSV
            </button>
          </div>

          <label className="mb-4 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700">
            <input
              type="checkbox"
              checked={weekendOnly}
              onChange={(event) => setWeekendOnly(event.target.checked)}
              className="rounded border-slate-300 text-orange-600 focus:ring-orange-500"
            />
            Show weekend punishments only
          </label>

          {weekendOnly && (
            <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
              A sanction is flagged when its description mentions a weekend, Saturday or Sunday, or when its punishment date range includes a Saturday or Sunday.
            </div>
          )}

          {sanctionRecords.length ? (
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="min-w-[1050px] w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Student punished</th>
                    <th className="px-4 py-3">Punishment</th>
                    <th className="px-4 py-3">Related incident</th>
                    <th className="px-4 py-3">Penalty</th>
                    <th className="px-4 py-3">Duration</th>
                    <th className="px-4 py-3">Period</th>
                    <th className="px-4 py-3">Weekend flag</th>
                    <th className="px-4 py-3">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {sanctionRecords.map((sanction, index) => (
                    <tr key={sanction.id ?? index} className="hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-slate-900">
                          {fullName(sanction.student)}
                        </p>
                        <p className="text-xs text-slate-500">
                          {sanction.student?.studentNumber ?? 'No student code'}
                        </p>
                      </td>
                      <td className="max-w-52 px-4 py-3">
                        <p className="font-semibold text-slate-800">
                          {getText(sanction.title, 'Sanction')}
                        </p>
                        <p className="line-clamp-2 text-xs text-slate-500">
                          {sanction.description}
                        </p>
                      </td>
                      <td className="max-w-44 px-4 py-3 text-slate-600">
                        {getText(
                          sanction.incident?.title,
                          sanction.incident?.description,
                          '—'
                        )}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {sanction.penaltyPoints ?? '—'}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {sanction.durationDays !== undefined
                          ? `${sanction.durationDays} days`
                          : '—'}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        <p>{formatDate(sanction.startDate)}</p>
                        <p className="text-xs text-slate-400">
                          to {formatDate(sanction.endDate)}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        {sanction._weekend.isWeekend ? (
                          <div>
                            <span className="inline-flex rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-800">
                              Weekend
                            </span>
                            <p className="mt-1 max-w-36 text-xs text-slate-500">
                              {sanction._weekend.reason}
                            </p>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">Not flagged</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => setSelectedRecord({
                            ...sanction,
                            _recordType: 'sanction',
                          })}
                          className="font-semibold text-orange-600 hover:text-orange-700"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState message="No sanctions match the selected filters." />
          )}
        </>
      )}
    </section>
  );

  const renderConductReport = () => (
    <section>
      <div className="mb-5">
        <h3 className="font-bold text-slate-900">Student conduct monitoring</h3>
        <p className="text-sm text-slate-500">
          Conduct starts at 40/40. Students with low scores need attention.
        </p>
      </div>

      <div className="mb-5 grid gap-4 sm:grid-cols-2">
        <StatCard
          title="Students monitored"
          value={students.length}
          description="Students returned by the student API"
          icon={Users}
          color="bg-blue-50 text-blue-700"
        />
        <StatCard
          title="Low conduct scores"
          value={lowConductStudents.length}
          description="Students with 20/40 or less"
          icon={AlertTriangle}
          color="bg-red-50 text-red-700"
        />
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200">
        <table className="min-w-[700px] w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Student</th>
              <th className="px-4 py-3">Student code</th>
              <th className="px-4 py-3">Class</th>
              <th className="px-4 py-3">Conduct score</th>
              <th className="px-4 py-3">Deducted</th>
              <th className="px-4 py-3">Monitoring</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {conductStudents.map((student) => {
              const score = Math.max(0, Math.min(40, student.conductScore));
              const deducted = 40 - score;

              return (
                <tr key={student.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-semibold text-slate-900">
                    {fullName(student)}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {student.studentNumber ?? '—'}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {getText(student.class?.name, student.className, '—')}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <span className="w-12 font-bold text-slate-900">
                        {score}/40
                      </span>
                      <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full rounded-full ${
                            score <= 20 ? 'bg-red-500' :
                            score <= 30 ? 'bg-amber-500' : 'bg-emerald-500'
                          }`}
                          style={{ width: `${(score / 40) * 100}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-semibold text-red-600">
                    {deducted} marks
                  </td>
                  <td className="px-4 py-3">
                    {score <= 20 ? (
                      <span className="rounded-full bg-red-50 px-2.5 py-1 text-xs font-bold text-red-700">
                        Needs attention
                      </span>
                    ) : score <= 30 ? (
                      <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700">
                        Monitor
                      </span>
                    ) : (
                      <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
                        Good
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {!conductStudents.length && (
        <div className="mt-4">
          <EmptyState message="No students match the search." />
        </div>
      )}
    </section>
  );

  const renderAttendanceReport = () => (
    <section>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-bold text-slate-900">Attendance report</h3>
          <p className="text-sm text-slate-500">
            Attendance summary for the selected date period.
          </p>
        </div>
        <button
          type="button"
          onClick={() => loadReports(true)}
          disabled={refreshing}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {errors.attendance ? (
        <SectionError message={errors.attendance} />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <StatCard
              title="Total records"
              value={attendanceTotal}
              description="Attendance entries"
              icon={ClipboardList}
              color="bg-blue-50 text-blue-700"
            />
            <StatCard
              title="Present"
              value={attendancePresent}
              description="Students marked present"
              icon={CheckCircle2}
              color="bg-emerald-50 text-emerald-700"
            />
            <StatCard
              title="Absent"
              value={attendanceAbsent}
              description="Students marked absent"
              icon={AlertCircle}
              color="bg-red-50 text-red-700"
            />
            <StatCard
              title="Late"
              value={attendanceLate}
              description="Students arriving late"
              icon={CalendarDays}
              color="bg-amber-50 text-amber-700"
            />
            <StatCard
              title="Excused"
              value={attendanceExcused}
              description="Excused attendance entries"
              icon={ShieldCheck}
              color="bg-violet-50 text-violet-700"
            />
          </div>

          <div className="mt-5 rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-slate-800">Attendance rate</p>
                <p className="text-sm text-slate-500">
                  Present records divided by total attendance records
                </p>
              </div>
              <p className="text-2xl font-bold text-slate-900">
                {attendanceRate}%
              </p>
            </div>
            <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all"
                style={{ width: `${attendanceRate}%` }}
              />
            </div>
          </div>
        </>
      )}
    </section>
  );

  const renderOverview = () => (
    <section>
      <div className="mb-5">
        <h3 className="font-bold text-slate-900">School accountability overview</h3>
        <p className="text-sm text-slate-500">
          Summary of student permissions, discipline, punishments and attendance.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Registered students"
          value={students.length}
          description="Students in the school register"
          icon={GraduationCap}
          color="bg-blue-50 text-blue-700"
        />
        <StatCard
          title="Permission records"
          value={permissions.length}
          description="Active and cancelled permission records"
          icon={ShieldCheck}
          color="bg-violet-50 text-violet-700"
        />
        <StatCard
          title="Students involved in incidents"
          value={involvedStudents.length}
          description="Distinct students in filtered incident records"
          icon={AlertTriangle}
          color="bg-amber-50 text-amber-700"
        />
        <StatCard
          title="Approved incidents"
          value={approvedIncidents.length}
          description="Incidents with APPROVED status"
          icon={CheckCircle2}
          color="bg-emerald-50 text-emerald-700"
        />
        <StatCard
          title="Sanctions"
          value={sanctions.length}
          description="Recorded student punishments"
          icon={ClipboardList}
          color="bg-orange-50 text-orange-700"
        />
        <StatCard
          title="Weekend punishments"
          value={weekendSanctions.length}
          description="Flagged from descriptions and dates"
          icon={CalendarDays}
          color="bg-amber-50 text-amber-700"
        />
        <StatCard
          title="Low conduct scores"
          value={lowConductStudents.length}
          description="Students at 20/40 or below"
          icon={ShieldAlert}
          color="bg-red-50 text-red-700"
        />
        <StatCard
          title="Attendance rate"
          value={errors.attendance ? '—' : `${attendanceRate}%`}
          description="Based on available attendance records"
          icon={Activity}
          color="bg-cyan-50 text-cyan-700"
        />
      </div>

      <div className="mt-6 grid gap-5 xl:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h4 className="font-bold text-slate-900">Recent incidents</h4>
              <p className="text-xs text-slate-500">Latest records returned by the API</p>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('incidents')}
              className="text-sm font-semibold text-orange-600 hover:text-orange-700"
            >
              View all
            </button>
          </div>

          {incidents.slice(0, 5).length ? (
            <div className="mt-4 divide-y divide-slate-100">
              {incidents.slice(0, 5).map((incident, index) => (
                <div key={incident.id ?? index} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-800">
                      {fullName(resolveStudent(incident))}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {getText(incident.title, incident.description, 'Incident')}
                    </p>
                  </div>
                  <StatusBadge status={incident.status} />
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-4">
              <EmptyState message="No incident records available." />
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h4 className="font-bold text-slate-900">Weekend punishments</h4>
              <p className="text-xs text-slate-500">Description/date-based classification</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setWeekendOnly(true);
                setActiveTab('sanctions');
              }}
              className="text-sm font-semibold text-orange-600 hover:text-orange-700"
            >
              View all
            </button>
          </div>

          {weekendSanctions.length ? (
            <div className="mt-4 divide-y divide-slate-100">
              {weekendSanctions.slice(0, 5).map((sanction, index) => {
                const student =
                  resolveStudent(sanction) ??
                  (sanction.incident ? resolveStudent(sanction.incident) : undefined);

                const weekend = getSanctionWeekendInfo(sanction);

                return (
                  <div key={sanction.id ?? index} className="py-3">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-semibold text-slate-800">
                        {fullName(student)}
                      </p>
                      <span className="rounded-full bg-amber-50 px-2 py-1 text-xs font-bold text-amber-800">
                        Weekend
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      {getText(sanction.title, sanction.description, 'Sanction')}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">{weekend.reason}</p>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="mt-4">
              <EmptyState message="No weekend punishments were identified." />
            </div>
          )}
        </div>
      </div>
    </section>
  );

  const renderDetailsModal = () => {
    if (!selectedRecord) return null;

    const type = selectedRecord._recordType;
    const student = resolveStudent(selectedRecord);
    const authorizer = type === 'permission'
      ? permissionAuthorizer(selectedRecord)
      : null;

    const details: [string, any][] = type === 'permission'
      ? [
          ['Student', fullName(student)],
          ['Student code', student?.studentNumber ?? '—'],
          ['Reason', selectedRecord.reason ?? selectedRecord.description ?? '—'],
          ['Start date', formatDate(selectedRecord.startDate)],
          ['End date', formatDate(selectedRecord.endDate)],
          ['Status', selectedRecord.status ?? '—'],
          ['Authorized by', authorizer?.name ?? '—'],
          ['Authorizer role', authorizer?.role ?? '—'],
          ['Destination', selectedRecord.destination ?? '—'],
        ]
      : type === 'incident'
        ? [
            ['Student involved', fullName(student)],
            ['Student code', student?.studentNumber ?? '—'],
            ['Incident title', selectedRecord.title ?? '—'],
            ['Description', selectedRecord.description ?? '—'],
            ['Category', selectedRecord.category ?? '—'],
            ['Related rule', selectedRecord.rule?.title ?? selectedRecord.ruleTitle ?? '—'],
            ['Incident date', formatDate(selectedRecord.date ?? selectedRecord.createdAt)],
            ['Status', selectedRecord.status ?? '—'],
          ]
        : [
            ['Student punished', fullName(selectedRecord.student ?? student)],
            ['Student code', selectedRecord.student?.studentNumber ?? student?.studentNumber ?? '—'],
            ['Punishment', selectedRecord.title ?? '—'],
            ['Description', selectedRecord.description ?? '—'],
            ['Penalty points', selectedRecord.penaltyPoints ?? '—'],
            ['Duration', selectedRecord.durationDays !== undefined ? `${selectedRecord.durationDays} days` : '—'],
            ['Start date', formatDate(selectedRecord.startDate)],
            ['End date', formatDate(selectedRecord.endDate)],
            ['Weekend classification', selectedRecord._weekend?.isWeekend ? 'Weekend punishment' : 'Not flagged'],
            ['Weekend flag reason', selectedRecord._weekend?.reason || 'No weekend indication found'],
            ['Related incident', selectedRecord.incident?.title ?? selectedRecord.incident?.description ?? '—'],
          ];

    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) setSelectedRecord(null);
        }}
      >
        <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
          <div className="sticky top-0 flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-orange-600">
                {type === 'permission'
                  ? 'Permission record'
                  : type === 'incident'
                    ? 'Incident record'
                    : 'Sanction record'}
              </p>
              <h3 className="mt-1 text-lg font-bold text-slate-900">
                Record details
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setSelectedRecord(null)}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              aria-label="Close details"
            >
              <X size={20} />
            </button>
          </div>

          <div className="grid gap-4 p-5 sm:grid-cols-2">
            {details.map(([label, value]) => (
              <div key={label} className="rounded-lg bg-slate-50 p-3">
                <p className="text-xs font-medium text-slate-500">{label}</p>
                <p className="mt-1 break-words text-sm font-semibold text-slate-800">
                  {String(value ?? '—')}
                </p>
              </div>
            ))}
          </div>

          <div className="flex justify-end border-t border-slate-200 px-5 py-4">
            <button
              type="button"
              onClick={() => setSelectedRecord(null)}
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen space-y-6 bg-slate-50 p-4 sm:p-6">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <div className="flex items-center gap-2">
            <div className="rounded-xl bg-orange-100 p-2.5 text-orange-700">
              <FileText size={24} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">School Reports</h1>
              <p className="text-sm text-slate-500">
                Student accountability, permissions, discipline and attendance
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => loadReports(true)}
            disabled={refreshing || loading}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
            Refresh
          </button>
          <button
            type="button"
            onClick={printReport}
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
          >
            <Printer size={16} />
            Print report
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-orange-100 bg-orange-50 px-4 py-3 text-sm text-orange-900">
        <p className="font-semibold">Reporting scope</p>
        <p className="mt-1 text-orange-800">
          These reports use available student, permission, incident, sanction and attendance records. Academic marks are not included because a marks API has not yet been provided.
        </p>
      </div>

      {loading ? (
        <div className="flex min-h-72 flex-col items-center justify-center rounded-xl border border-slate-200 bg-white">
          <RefreshCw className="animate-spin text-orange-600" size={30} />
          <p className="mt-3 text-sm font-medium text-slate-600">
            Loading school reports...
          </p>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto border-b border-slate-200">
            <div className="flex min-w-max gap-1">
              {REPORT_TABS.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;

                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition ${
                      active
                        ? 'border-orange-500 text-orange-700'
                        : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-800'
                    }`}
                  >
                    <Icon size={17} />
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div id="imboni-report-content" className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
            {activeTab === 'overview' && renderOverview()}
            {activeTab === 'permissions' && renderPermissionReport()}
            {activeTab === 'incidents' && renderIncidentReport()}
            {activeTab === 'sanctions' && renderSanctionReport()}
            {activeTab === 'conduct' && renderConductReport()}
            {activeTab === 'attendance' && renderAttendanceReport()}
          </div>
        </>
      )}

      {renderDetailsModal()}

      <style>{`
        @media print {
          body {
            background: white !important;
          }

          body * {
            visibility: hidden !important;
          }

          #imboni-report-content,
          #imboni-report-content * {
            visibility: visible !important;
          }

          #imboni-report-content {
            position: absolute !important;
            inset: 0 !important;
            width: 100% !important;
            border: none !important;
            box-shadow: none !important;
            padding: 0 !important;
          }

          button,
          input,
          select {
            display: none !important;
          }

          table {
            width: 100% !important;
            border-collapse: collapse !important;
          }

          th,
          td {
            border: 1px solid #cbd5e1 !important;
            padding: 6px !important;
            color: black !important;
            font-size: 10px !important;
          }

          thead {
            display: table-header-group;
          }

          tr {
            break-inside: avoid;
          }

          @page {
            size: landscape;
            margin: 12mm;
          }
        }
      `}</style>
    </div>
  );
};

export default Reports;
