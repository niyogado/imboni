
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CalendarDays,
  Users,
  UserCheck,
  UserX,
  Clock3,
  ClipboardCheck,
  Search,
  RefreshCw,
  Printer,
  X,
  Eye,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Save,
  FileText,
} from 'lucide-react';

import { api } from '../../services/api';

type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED';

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
  isActive?: boolean;
  classId?: number | null;
  class?: StudentClass | null;
  className?: string;
}

interface AttendanceRecord {
  id: number;
  studentId: number;
  classId?: number | null;
  attendanceDate: string;
  status: AttendanceStatus;
  remarks?: string | null;
  recordedById?: number;
  excused?: boolean;
  approvalInfo?: {
    id: number;
    reason: string;
    startDate: string;
    expectedReturnDate: string;
  };
}

interface AttendanceSummary {
  total: number;
  present: number;
  absent: number;
  late: number;
  excused: number;
}

interface StudentHistory {
  attendance: AttendanceRecord[];
  totalCount: number;
  excusedCount: number;
}

interface ClassOption {
  id: number;
  name: string;
}

const EMPTY_SUMMARY: AttendanceSummary = {
  total: 0,
  present: 0,
  absent: 0,
  late: 0,
  excused: 0,
};

const STATUS_OPTIONS: AttendanceStatus[] = [
  'PRESENT',
  'ABSENT',
  'LATE',
  'EXCUSED',
];

const extractArray = <T,>(response: any): T[] => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.data?.data)) return response.data.data;
  if (Array.isArray(response?.students)) return response.students;
  if (Array.isArray(response?.data?.students)) return response.data.students;
  return [];
};

const extractObject = <T,>(response: any): T | null => {
  if (response?.data?.data && !Array.isArray(response.data.data)) {
    return response.data.data as T;
  }

  if (response?.data && !Array.isArray(response.data)) {
    return response.data as T;
  }

  if (response && !Array.isArray(response)) {
    return response as T;
  }

  return null;
};

const getErrorMessage = (error: any): string => {
  return (
    error?.response?.data?.error?.message ||
    error?.response?.data?.message ||
    error?.message ||
    'Something went wrong. Please try again.'
  );
};

const getToday = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

const formatDate = (value?: string) => {
  if (!value) return '—';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return '—';

  return date.toLocaleDateString(undefined, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const formatDateTime = (value?: string) => {
  if (!value) return '—';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return '—';

  return date.toLocaleString();
};

const getStudentName = (student: Student) =>
  `${student.firstName || ''} ${student.lastName || ''}`.trim();

const getStatusClasses = (status?: AttendanceStatus) => {
  switch (status) {
    case 'PRESENT':
      return 'bg-green-100 text-green-700';

    case 'ABSENT':
      return 'bg-red-100 text-red-700';

    case 'LATE':
      return 'bg-amber-100 text-amber-700';

    case 'EXCUSED':
      return 'bg-blue-100 text-blue-700';

    default:
      return 'bg-gray-100 text-gray-600';
  }
};

const getStatusLabel = (status?: AttendanceStatus) => {
  if (!status) return 'Not recorded';

  return status.charAt(0) + status.slice(1).toLowerCase();
};

const getClassInfo = (student: Student) => {
  const classId = student.class?.id ?? student.classId ?? null;

  const className =
    student.class?.name ||
    student.className ||
    (classId ? `Class ${classId}` : 'Unassigned');

  return { classId, className };
};

const StatCard = ({
  title,
  value,
  subtitle,
  icon: Icon,
  color,
}: {
  title: string;
  value: number | string;
  subtitle: string;
  icon: React.ElementType;
  color: string;
}) => (
  <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <p className="mt-2 text-2xl font-bold text-gray-900">{value}</p>
        <p className="mt-1 text-xs text-gray-500">{subtitle}</p>
      </div>

      <div className={`rounded-xl p-3 ${color}`}>
        <Icon size={22} />
      </div>
    </div>
  </div>
);

const Attendance: React.FC = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [classes, setClasses] = useState<ClassOption[]>([]);
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [summary, setSummary] = useState<AttendanceSummary>(EMPTY_SUMMARY);

  const [selectedDate, setSelectedDate] = useState(getToday());
  const [selectedClass, setSelectedClass] = useState('');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const [draftStatuses, setDraftStatuses] = useState<
    Record<number, AttendanceStatus | ''>
  >({});

  const [draftRemarks, setDraftRemarks] = useState<Record<number, string>>({});

  const [loading, setLoading] = useState(true);
  const [registerLoading, setRegisterLoading] = useState(false);
  const [savingStudentId, setSavingStudentId] = useState<number | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [historyStudent, setHistoryStudent] = useState<Student | null>(null);
  const [history, setHistory] = useState<StudentHistory | null>(null);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState('');

  // ----------------------------------------------------
  // Load students and derive classes from student records
  // ----------------------------------------------------

  const loadStudents = useCallback(async () => {
    const response = await api.get('/students');
    const result = extractArray<Student>(response);

    const activeStudents = result.filter(
      (student) => student.isActive !== false
    );

    setStudents(activeStudents);

    const classMap = new Map<number, string>();

    activeStudents.forEach((student) => {
      const info = getClassInfo(student);

      if (info.classId) {
        classMap.set(info.classId, info.className);
      }
    });

    const classOptions = Array.from(classMap.entries())
      .map(([id, name]) => ({ id, name }))
      .sort((a, b) => a.name.localeCompare(b.name));

    setClasses(classOptions);

    setSelectedClass((current) => {
      if (current && classOptions.some((item) => String(item.id) === current)) {
        return current;
      }

      return classOptions.length ? String(classOptions[0].id) : '';
    });

    return activeStudents;
  }, []);

  // ----------------------------------------------------
  // Load school attendance summary
  // ----------------------------------------------------

  const loadSummary = useCallback(async () => {
    const query = new URLSearchParams({
      startDate: selectedDate,
      endDate: selectedDate,
    });

    if (selectedClass) {
      query.set('classId', selectedClass);
    }

    const response = await api.get(`/attendance/summary?${query.toString()}`);

    const result = extractObject<AttendanceSummary>(response);

    setSummary({
      total: Number(result?.total || 0),
      present: Number(result?.present || 0),
      absent: Number(result?.absent || 0),
      late: Number(result?.late || 0),
      excused: Number(result?.excused || 0),
    });
  }, [selectedDate, selectedClass]);

  // ----------------------------------------------------
  // Load selected class attendance register
  // ----------------------------------------------------

  const loadClassAttendance = useCallback(async () => {
    if (!selectedClass) {
      setRecords([]);
      return;
    }

    setRegisterLoading(true);

    try {
      const query = new URLSearchParams({ date: selectedDate });

      const response = await api.get(
        `/attendance/class/${selectedClass}?${query.toString()}`
      );

      const result = extractObject<{ attendance: AttendanceRecord[] }>(
        response
      );

      const attendanceRecords = Array.isArray(result?.attendance)
        ? result.attendance
        : [];

      setRecords(attendanceRecords);

      const nextStatuses: Record<number, AttendanceStatus | ''> = {};
      const nextRemarks: Record<number, string> = {};

      attendanceRecords.forEach((record) => {
        nextStatuses[record.studentId] = record.status;
        nextRemarks[record.studentId] = record.remarks || '';
      });

      setDraftStatuses(nextStatuses);
      setDraftRemarks(nextRemarks);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setRegisterLoading(false);
    }
  }, [selectedClass, selectedDate]);

  // ----------------------------------------------------
  // Initial loading
  // ----------------------------------------------------

  const loadInitialData = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      await loadStudents();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [loadStudents]);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  useEffect(() => {
    if (!selectedClass) return;

    const load = async () => {
      setError('');

      try {
        await Promise.all([loadSummary(), loadClassAttendance()]);
      } catch (err) {
        setError(getErrorMessage(err));
      }
    };

    load();
  }, [loadSummary, loadClassAttendance, selectedClass]);

  // ----------------------------------------------------
  // Refresh
  // ----------------------------------------------------

  const handleRefresh = async () => {
    setRefreshing(true);
    setError('');
    setSuccess('');

    try {
      await loadStudents();
      await Promise.all([loadSummary(), loadClassAttendance()]);
      setSuccess('Attendance information refreshed.');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setRefreshing(false);
    }
  };

  // ----------------------------------------------------
  // Combine students with attendance records
  // ----------------------------------------------------

  const classStudents = useMemo(() => {
    return students.filter((student) => {
      const info = getClassInfo(student);
      return String(info.classId || '') === selectedClass;
    });
  }, [students, selectedClass]);

  const attendanceByStudent = useMemo(() => {
    const map = new Map<number, AttendanceRecord>();

    records.forEach((record) => {
      map.set(record.studentId, record);
    });

    return map;
  }, [records]);

  const registerRows = useMemo(() => {
    return classStudents.map((student) => {
      const record = attendanceByStudent.get(student.id);

      return {
        student,
        record,
        status: record?.status || '',
      };
    });
  }, [classStudents, attendanceByStudent]);

  const filteredRows = useMemo(() => {
    return registerRows.filter(({ student, status }) => {
      const query = search.toLowerCase().trim();

      const matchesSearch =
        !query ||
        getStudentName(student).toLowerCase().includes(query) ||
        String(student.studentNumber || '').toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === 'ALL' ||
        (statusFilter === 'UNRECORDED' && !status) ||
        status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [registerRows, search, statusFilter]);

  const unrecordedCount = Math.max(
    classStudents.length - records.length,
    0
  );

  const attendanceRate =
    summary.total > 0
      ? Math.round((summary.present / summary.total) * 100)
      : 0;

  // ----------------------------------------------------
  // Record or update attendance
  // ----------------------------------------------------

  const handleSaveAttendance = async (student: Student) => {
    const status = draftStatuses[student.id];

    if (!status) {
      setError(`Select an attendance status for ${getStudentName(student)}.`);
      return;
    }

    const info = getClassInfo(student);

    if (!info.classId) {
      setError('This student does not have a valid class assignment.');
      return;
    }

    setSavingStudentId(student.id);
    setError('');
    setSuccess('');

    try {
      await api.post('/attendance', {
        studentId: student.id,
        classId: info.classId,
        attendanceDate: `${selectedDate}T00:00:00.000Z`,
        status,
        remarks: draftRemarks[student.id] || '',
      });

      setSuccess(`Attendance saved for ${getStudentName(student)}.`);

      await Promise.all([loadSummary(), loadClassAttendance()]);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSavingStudentId(null);
    }
  };

  // ----------------------------------------------------
  // Student attendance history
  // ----------------------------------------------------

  const openStudentHistory = async (student: Student) => {
    setHistoryStudent(student);
    setHistory(null);
    setHistoryError('');
    setHistoryLoading(true);

    try {
      const response = await api.get(
        `/attendance/student/${student.id}`
      );

      const result = extractObject<StudentHistory>(response);

      setHistory({
        attendance: Array.isArray(result?.attendance)
          ? result.attendance
          : [],
        totalCount: Number(result?.totalCount || 0),
        excusedCount: Number(result?.excusedCount || 0),
      });
    } catch (err) {
      setHistoryError(getErrorMessage(err));
    } finally {
      setHistoryLoading(false);
    }
  };

  // ----------------------------------------------------
  // Print attendance register
  // ----------------------------------------------------

  const handlePrint = () => {
    window.print();
  };

  const selectedClassName =
    classes.find((item) => String(item.id) === selectedClass)?.name ||
    'Select a class';

  // ----------------------------------------------------
  // Loading screen
  // ----------------------------------------------------

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center">
          <Loader2 className="mx-auto animate-spin text-orange-500" size={36} />
          <p className="mt-3 text-sm text-gray-500">
            Loading attendance information...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-orange-100 p-2 text-orange-600">
              <ClipboardCheck size={23} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Attendance Supervision
              </h1>

              <p className="text-sm text-gray-500">
                Monitor daily student attendance across the school.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 no-print">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={refreshing ? 'animate-spin' : ''}
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600"
          >
            <Printer size={16} />
            Print Register
          </button>
        </div>
      </div>

      {/* Alerts */}

      {error && (
        <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={19} className="mt-0.5 shrink-0" />
          <p className="flex-1">{error}</p>

          <button
            type="button"
            onClick={() => setError('')}
            aria-label="Dismiss error"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {success && (
        <div className="flex items-start gap-3 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
          <p className="flex-1">{success}</p>

          <button
            type="button"
            onClick={() => setSuccess('')}
            aria-label="Dismiss success"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Filters */}

      <section className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <CalendarDays className="text-orange-500" size={19} />
          <h2 className="font-semibold text-gray-800">
            Attendance filters
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="attendance-date"
              className="mb-1.5 block text-sm font-medium text-gray-700"
            >
              Attendance date
            </label>

            <input
              id="attendance-date"
              type="date"
              value={selectedDate}
              onChange={(event) => setSelectedDate(event.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
            />
          </div>

          <div>
            <label
              htmlFor="attendance-class"
              className="mb-1.5 block text-sm font-medium text-gray-700"
            >
              Class
            </label>

            <select
              id="attendance-class"
              value={selectedClass}
              onChange={(event) => setSelectedClass(event.target.value)}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
            >
              {classes.length === 0 && (
                <option value="">No classes available</option>
              )}

              {classes.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Summary cards */}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          title="Students in class"
          value={classStudents.length}
          subtitle="Active enrolled students"
          icon={Users}
          color="bg-gray-100 text-gray-700"
        />

        <StatCard
          title="Present"
          value={summary.present}
          subtitle="Recorded as present"
          icon={UserCheck}
          color="bg-green-100 text-green-700"
        />

        <StatCard
          title="Absent"
          value={summary.absent}
          subtitle="Recorded as absent"
          icon={UserX}
          color="bg-red-100 text-red-700"
        />

        <StatCard
          title="Late"
          value={summary.late}
          subtitle="Arrived late"
          icon={Clock3}
          color="bg-amber-100 text-amber-700"
        />

        <StatCard
          title="Excused"
          value={summary.excused}
          subtitle="Approved or excused"
          icon={CheckCircle2}
          color="bg-blue-100 text-blue-700"
        />
      </section>

      {/* Attendance rate */}

      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold text-gray-900">
              Attendance overview
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {selectedClassName} · {formatDate(selectedDate)}
            </p>
          </div>

          <div className="text-right">
            <p className="text-2xl font-bold text-orange-600">
              {attendanceRate}%
            </p>
            <p className="text-xs text-gray-500">Present among recorded entries</p>
          </div>
        </div>

        <div className="mt-4 h-3 overflow-hidden rounded-full bg-gray-100">
          <div
            className="h-full rounded-full bg-green-500 transition-all"
            style={{ width: `${attendanceRate}%` }}
          />
        </div>

        <div className="mt-3 flex flex-wrap justify-between gap-2 text-xs text-gray-500">
          <span>{summary.total} attendance records</span>
          <span>{unrecordedCount} students not yet recorded</span>
        </div>
      </section>

      {/* Register */}

      <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-gray-200 p-4 lg:flex-row lg:items-center">
          <div>
            <h2 className="font-semibold text-gray-900">
              Daily attendance register
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Review attendance and record or update student status.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search student..."
                className="w-full rounded-lg border border-gray-300 py-2 pl-9 pr-3 text-sm outline-none focus:border-orange-500 sm:w-56"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-orange-500"
            >
              <option value="ALL">All statuses</option>
              <option value="PRESENT">Present</option>
              <option value="ABSENT">Absent</option>
              <option value="LATE">Late</option>
              <option value="EXCUSED">Excused</option>
              <option value="UNRECORDED">Not recorded</option>
            </select>
          </div>
        </div>

        {registerLoading ? (
          <div className="flex min-h-48 items-center justify-center">
            <Loader2 className="animate-spin text-orange-500" size={30} />
          </div>
        ) : !selectedClass ? (
          <div className="p-10 text-center">
            <Users className="mx-auto text-gray-300" size={38} />
            <p className="mt-3 font-medium text-gray-700">
              No classes available
            </p>
            <p className="mt-1 text-sm text-gray-500">
              Students must have a class assignment before a register can be displayed.
            </p>
          </div>
        ) : filteredRows.length === 0 ? (
          <div className="p-10 text-center">
            <FileText className="mx-auto text-gray-300" size={38} />
            <p className="mt-3 font-medium text-gray-700">
              No students found
            </p>
            <p className="mt-1 text-sm text-gray-500">
              Try changing your search or filters.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Student code</th>
                  <th className="px-4 py-3">Current status</th>
                  <th className="px-4 py-3">Update status</th>
                  <th className="px-4 py-3">Remarks</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredRows.map(({ student, record }) => (
                  <tr key={student.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900">
                        {getStudentName(student)}
                      </p>
                    </td>

                    <td className="px-4 py-3 text-gray-600">
                      {student.studentNumber || '—'}
                    </td>

                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${getStatusClasses(record?.status)}`}
                      >
                        {getStatusLabel(record?.status)}
                      </span>

                      {record?.excused && (
                        <p className="mt-1 text-xs text-blue-600">
                          Permission recognized
                        </p>
                      )}
                    </td>

                    <td className="px-4 py-3">
                      <select
                        value={draftStatuses[student.id] || ''}
                        onChange={(event) =>
                          setDraftStatuses((current) => ({
                            ...current,
                            [student.id]: event.target.value as
                              | AttendanceStatus
                              | '',
                          }))
                        }
                        className="rounded-lg border border-gray-300 bg-white px-2 py-2 text-xs outline-none focus:border-orange-500"
                      >
                        <option value="">Select status</option>

                        {STATUS_OPTIONS.map((status) => (
                          <option key={status} value={status}>
                            {getStatusLabel(status)}
                          </option>
                        ))}
                      </select>
                    </td>

                    <td className="px-4 py-3">
                      <input
                        type="text"
                        value={draftRemarks[student.id] || ''}
                        onChange={(event) =>
                          setDraftRemarks((current) => ({
                            ...current,
                            [student.id]: event.target.value,
                          }))
                        }
                        placeholder="Optional remarks"
                        className="w-36 rounded-lg border border-gray-300 px-2 py-2 text-xs outline-none focus:border-orange-500"
                      />
                    </td>

                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleSaveAttendance(student)}
                          disabled={savingStudentId === student.id}
                          title="Save attendance"
                          className="rounded-lg bg-orange-500 p-2 text-white hover:bg-orange-600 disabled:opacity-50"
                        >
                          {savingStudentId === student.id ? (
                            <Loader2 size={16} className="animate-spin" />
                          ) : (
                            <Save size={16} />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => openStudentHistory(student)}
                          title="View attendance history"
                          className="rounded-lg border border-gray-300 p-2 text-gray-600 hover:bg-gray-100"
                        >
                          <Eye size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-gray-200 bg-gray-50 px-4 py-3 text-xs text-gray-500">
          <span>
            Showing {filteredRows.length} of {classStudents.length} students
          </span>

          <span>
            {unrecordedCount} students have no attendance record for this date
          </span>
        </div>
      </section>

      {/* Student history modal */}

      {historyStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-5">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-hidden rounded-xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-200 p-5">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Attendance history
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  {getStudentName(historyStudent)} ·{' '}
                  {historyStudent.studentNumber}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setHistoryStudent(null);
                  setHistory(null);
                  setHistoryError('');
                }}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                aria-label="Close history"
              >
                <X size={21} />
              </button>
            </div>

            <div className="max-h-[70vh] overflow-y-auto p-5">
              {historyLoading ? (
                <div className="flex min-h-40 items-center justify-center">
                  <Loader2
                    className="animate-spin text-orange-500"
                    size={30}
                  />
                </div>
              ) : historyError ? (
                <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
                  <AlertCircle className="mb-2" size={20} />
                  {historyError}
                </div>
              ) : history ? (
                <>
                  <div className="mb-5 grid grid-cols-2 gap-3">
                    <div className="rounded-lg bg-gray-50 p-3">
                      <p className="text-xs text-gray-500">Total records</p>
                      <p className="mt-1 text-xl font-bold text-gray-900">
                        {history.totalCount}
                      </p>
                    </div>

                    <div className="rounded-lg bg-blue-50 p-3">
                      <p className="text-xs text-blue-600">Excused records</p>
                      <p className="mt-1 text-xl font-bold text-blue-700">
                        {history.excusedCount}
                      </p>
                    </div>
                  </div>

                  {history.attendance.length === 0 ? (
                    <div className="py-10 text-center text-sm text-gray-500">
                      No attendance history found for this student.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[400px] text-left text-sm">
                        <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                          <tr>
                            <th className="px-3 py-3">Date</th>
                            <th className="px-3 py-3">Status</th>
                            <th className="px-3 py-3">Remarks</th>
                          </tr>
                        </thead>

                        <tbody className="divide-y divide-gray-100">
                          {history.attendance.map((record) => (
                            <tr key={record.id}>
                              <td className="px-3 py-3 text-gray-700">
                                {formatDate(record.attendanceDate)}
                              </td>

                              <td className="px-3 py-3">
                                <span
                                  className={`rounded-full px-2.5 py-1 text-xs font-semibold ${getStatusClasses(record.status)}`}
                                >
                                  {getStatusLabel(record.status)}
                                </span>
                              </td>

                              <td className="px-3 py-3 text-gray-600">
                                {record.remarks || '—'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </>
              ) : null}
            </div>

            <div className="flex justify-end border-t border-gray-200 p-4">
              <button
                type="button"
                onClick={() => {
                  setHistoryStudent(null);
                  setHistory(null);
                  setHistoryError('');
                }}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }

          .no-print {
            display: none !important;
          }

          #root,
          #root * {
            visibility: visible;
          }

          #root {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }

          button,
          input,
          select {
            display: none !important;
          }

          table {
            width: 100%;
            border-collapse: collapse;
          }

          th,
          td {
            border: 1px solid #ddd;
            padding: 8px;
          }
        }
      `}</style>
    </div>
  );
};

export default Attendance;
