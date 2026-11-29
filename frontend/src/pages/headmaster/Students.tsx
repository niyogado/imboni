
import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { api } from '../../services/api';

import {
  GraduationCap,
  Users,
  Search,
  Filter,
  RefreshCw,
  Eye,
  UserCheck,
  UserX,
  AlertCircle,
  X,
  BookOpen,
  Phone,
  MessageCircle,
  CalendarDays,
  Hash,
  UserRound,
  School,
  Loader2,
} from 'lucide-react';

/* =========================================================
   TYPES
========================================================= */

interface StudentClass {
  id?: number;
  name: string;
  level?: string;
}

interface Student {
  id: number;
  studentNumber: string;
  firstName: string;
  lastName: string;
  gender?: string | null;
  dateOfBirth?: string | null;
  admissionDate?: string | null;
  isActive: boolean;

  parentPhoneNumber?: string | null;
  parentWhatsappNumber?: string | null;

  classId?: number | null;
  class?: StudentClass | null;
}

type StatusFilter = 'all' | 'active' | 'inactive';

/* =========================================================
   HELPERS
========================================================= */

const getErrorMessage = (error: any): string => {
  return (
    error?.response?.data?.error?.message ||
    error?.response?.data?.message ||
    error?.message ||
    'Something went wrong. Please try again.'
  );
};

const formatDate = (date?: string | null): string => {
  if (!date) return 'Not provided';

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return 'Not provided';
  }

  return parsedDate.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

const extractStudent = (response: any): Student | null => {
  const result = response?.data ?? response;

  const student =
    result?.student ??
    result?.data?.student ??
    result?.data ??
    result;

  if (!student || typeof student !== 'object' || !student.id) {
    return null;
  }

  return student as Student;
};

/* =========================================================
   STATUS PILL
========================================================= */

const StatusPill: React.FC<{ active: boolean }> = ({ active }) => (
  <span
    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
      active
        ? 'bg-emerald-50 text-emerald-700'
        : 'bg-red-50 text-red-600'
    }`}
  >
    <span
      className={`h-1.5 w-1.5 rounded-full ${
        active ? 'bg-emerald-500' : 'bg-red-500'
      }`}
    />
    {active ? 'Active' : 'Inactive'}
  </span>
);

/* =========================================================
   DETAIL ITEM
========================================================= */

const DetailItem: React.FC<{
  label: string;
  value?: string | number | null;
  icon?: React.ReactNode;
}> = ({ label, value, icon }) => (
  <div className="rounded-xl border border-slate-100 bg-white p-4">
    <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
      {icon}
      {label}
    </div>

    <p className="break-words text-sm font-semibold text-slate-800">
      {value || 'Not provided'}
    </p>
  </div>
);

/* =========================================================
   MAIN COMPONENT
========================================================= */

const HeadmasterStudents: React.FC = () => {
  const [students, setStudents] = useState<Student[]>([]);

  const [loading, setLoading] = useState(true);

  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const [search, setSearch] = useState('');

  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>('all');

  const [error, setError] = useState('');

  const [success, setSuccess] = useState('');

  // Student details modal state
  const [selectedStudent, setSelectedStudent] =
    useState<Student | null>(null);

  const [detailLoading, setDetailLoading] = useState(false);

  const [detailError, setDetailError] = useState('');

  /* =====================================================
     LOAD STUDENTS
  ===================================================== */

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const response = await api.get('/students');

      const result = response?.data ?? response;

      const records = Array.isArray(result)
        ? result
        : Array.isArray(result?.data)
          ? result.data
          : Array.isArray(result?.data?.students)
            ? result.data.students
            : Array.isArray(result?.students)
              ? result.students
              : [];

      setStudents(records);
    } catch (err: any) {
      console.error('Error loading students:', err);
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  /* =====================================================
     SEARCH AND FILTER
  ===================================================== */

  const filteredStudents = useMemo(() => {
    const query = search.trim().toLowerCase();

    return students.filter((student) => {
      const fullName =
        `${student.firstName || ''} ${student.lastName || ''}`
          .toLowerCase();

      const studentNumber =
        (student.studentNumber || '').toLowerCase();

      const className =
        (student.class?.name || '').toLowerCase();

      const matchesSearch =
        !query ||
        fullName.includes(query) ||
        studentNumber.includes(query) ||
        className.includes(query);

      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' && student.isActive !== false) ||
        (statusFilter === 'inactive' && student.isActive === false);

      return matchesSearch && matchesStatus;
    });
  }, [students, search, statusFilter]);

  /* =====================================================
     DASHBOARD STATISTICS
  ===================================================== */

  const stats = useMemo(
    () => ({
      total: students.length,

      active: students.filter(
        (student) => student.isActive !== false
      ).length,

      inactive: students.filter(
        (student) => student.isActive === false
      ).length,
    }),
    [students]
  );

  /* =====================================================
     VIEW STUDENT - MODAL OVERLAY
  ===================================================== */

  const handleViewStudent = async (student: Student) => {
    // Open modal immediately using the available student record.
    setSelectedStudent(student);

    setDetailLoading(true);
    setDetailError('');

    try {
      // Existing backend endpoint.
      const response = await api.get(`/students/${student.id}`);

      const detail = extractStudent(response);

      if (detail) {
        setSelectedStudent((current) =>
          current?.id === student.id
            ? {
                ...current,
                ...detail,
              }
            : current
        );
      } else {
        setDetailError(
          'Student details could not be read. Showing available information.'
        );
      }
    } catch (err: any) {
      console.error('Error loading student details:', err);

      setDetailError(
        getErrorMessage(err)
      );
    } finally {
      setDetailLoading(false);
    }
  };

  /* =====================================================
     CLOSE STUDENT MODAL
  ===================================================== */

  const closeStudentModal = () => {
    setSelectedStudent(null);
    setDetailLoading(false);
    setDetailError('');
  };

  // Close modal using Escape key.
  useEffect(() => {
    if (!selectedStudent) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeStudentModal();
      }
    };

    window.addEventListener('keydown', handleEscape);

    return () => {
      window.removeEventListener('keydown', handleEscape);
    };
  }, [selectedStudent]);

  /* =====================================================
     ACTIVATE / DEACTIVATE STUDENT
  ===================================================== */

  const handleStatusChange = async (student: Student) => {
    const nextStatus = !student.isActive;

    const action = nextStatus ? 'activate' : 'deactivate';

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${student.firstName} ${student.lastName}?`
    );

    if (!confirmed) return;

    setUpdatingId(student.id);

    setError('');
    setSuccess('');

    try {
      await api.patch(`/students/${student.id}`, {
        isActive: nextStatus,
      });

      setStudents((previous) =>
        previous.map((item) =>
          item.id === student.id
            ? {
                ...item,
                isActive: nextStatus,
              }
            : item
        )
      );

      setSelectedStudent((current) =>
        current?.id === student.id
          ? {
              ...current,
              isActive: nextStatus,
            }
          : current
      );

      setSuccess(
        `${student.firstName} ${student.lastName} has been ${
          nextStatus ? 'activated' : 'deactivated'
        } successfully.`
      );
    } catch (err: any) {
      console.error('Error updating student status:', err);
      setError(getErrorMessage(err));
    } finally {
      setUpdatingId(null);
    }
  };

  /* =====================================================
     CLEAR FILTERS
  ===================================================== */

  const clearFilters = () => {
    setSearch('');
    setStatusFilter('all');
  };

  /* =====================================================
     RENDER
  ===================================================== */

  return (
    <>
      <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">

        {/* PAGE HEADER */}

        <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-orange-600">
              <GraduationCap size={18} />
              <span>School Management</span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Student Supervision
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Monitor student records, classes and enrollment status.
            </p>
          </div>

          <button
            type="button"
            onClick={loadData}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              size={16}
              className={loading ? 'animate-spin' : ''}
            />

            {loading ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>

        {/* ERROR MESSAGE */}

        {error && (
          <div className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} className="mt-0.5 shrink-0" />

            <div className="flex-1">{error}</div>

            <button
              type="button"
              onClick={() => setError('')}
              aria-label="Dismiss error"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {/* SUCCESS MESSAGE */}

        {success && (
          <div className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
            <span>{success}</span>

            <button
              type="button"
              onClick={() => setSuccess('')}
              aria-label="Dismiss success message"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {/* STATISTICS */}

        <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-3">

          {/* TOTAL */}

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Total Students
                </p>

                <h3 className="mt-2 text-3xl font-bold text-slate-900">
                  {stats.total}
                </h3>
              </div>

              <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                <Users size={23} />
              </div>
            </div>
          </div>

          {/* ACTIVE */}

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Active Students
                </p>

                <h3 className="mt-2 text-3xl font-bold text-emerald-600">
                  {stats.active}
                </h3>
              </div>

              <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                <UserCheck size={23} />
              </div>
            </div>
          </div>

          {/* INACTIVE */}

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Inactive Students
                </p>

                <h3 className="mt-2 text-3xl font-bold text-red-600">
                  {stats.inactive}
                </h3>
              </div>

              <div className="rounded-xl bg-red-50 p-3 text-red-600">
                <UserX size={23} />
              </div>
            </div>
          </div>

        </div>

        {/* STUDENT RECORDS */}

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          {/* TABLE HEADER */}

          <div className="border-b border-slate-100 p-5">
            <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Student Records
                </h2>

                <p className="text-sm text-slate-500">
                  View and manage registered students.
                </p>
              </div>

              <span className="text-xs font-medium text-slate-500">
                {filteredStudents.length} of {students.length} records
              </span>
            </div>

            {/* SEARCH AND FILTERS */}

            <div className="flex flex-col gap-3 md:flex-row">

              <div className="relative flex-1">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="text"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search name, student number or class..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-orange-400 focus:bg-white focus:ring-2 focus:ring-orange-100"
                />
              </div>

              <div className="relative md:w-48">
                <Filter
                  size={16}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <select
                  value={statusFilter}
                  onChange={(event) =>
                    setStatusFilter(event.target.value as StatusFilter)
                  }
                  className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-4 text-sm text-slate-700 outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
                >
                  <option value="all">All Students</option>
                  <option value="active">Active Only</option>
                  <option value="inactive">Inactive Only</option>
                </select>
              </div>

              {(search || statusFilter !== 'all') && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
                >
                  Clear Filters
                </button>
              )}
            </div>
          </div>

          {/* LOADING */}

          {loading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="mb-4 h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-orange-500" />

              <p className="text-sm font-medium text-slate-500">
                Loading student records...
              </p>
            </div>
          ) : filteredStudents.length === 0 ? (

            /* EMPTY STATE */

            <div className="flex flex-col items-center justify-center px-5 py-20 text-center">
              <div className="mb-4 rounded-2xl bg-slate-100 p-5 text-slate-400">
                {search || statusFilter !== 'all' ? (
                  <Search size={30} />
                ) : (
                  <BookOpen size={30} />
                )}
              </div>

              <h3 className="text-lg font-bold text-slate-800">
                {search || statusFilter !== 'all'
                  ? 'No matching students'
                  : 'No students found'}
              </h3>

              <p className="mt-2 max-w-sm text-sm text-slate-500">
                {search || statusFilter !== 'all'
                  ? 'Try changing your search term or status filter.'
                  : 'There are currently no student records available.'}
              </p>

              {(search || statusFilter !== 'all') && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-4 text-sm font-semibold text-orange-600 hover:text-orange-700"
                >
                  Clear filters
                </button>
              )}
            </div>

          ) : (

            /* STUDENTS TABLE */

            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">

                <thead className="border-b border-slate-100 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-4">Student</th>
                    <th className="px-5 py-4">Student Number</th>
                    <th className="px-5 py-4">Class</th>
                    <th className="px-5 py-4">Gender</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredStudents.map((student) => (
                    <tr
                      key={student.id}
                      className="transition hover:bg-slate-50/80"
                    >

                      <td className="px-5 py-4">
                        <div className="font-semibold text-slate-900">
                          {student.firstName} {student.lastName}
                        </div>

                        <div className="mt-1 text-xs text-slate-400">
                          ID #{student.id}
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <span className="font-mono text-xs font-semibold text-slate-600">
                          {student.studentNumber || '—'}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        {student.class?.name ? (
                          <span className="inline-flex items-center rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                            {student.class.name}
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400">
                            Not assigned
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {student.gender || '—'}
                      </td>

                      <td className="px-5 py-4">
                        <StatusPill active={student.isActive !== false} />
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">

                          {/* VIEW BUTTON */}

                          <button
                            type="button"
                            onClick={() => handleViewStudent(student)}
                            title="View student details"
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                          >
                            <Eye size={14} />
                            View
                          </button>

                          {/* ACTIVATE / DEACTIVATE */}

                          <button
                            type="button"
                            onClick={() => handleStatusChange(student)}
                            disabled={updatingId === student.id}
                            title={
                              student.isActive
                                ? 'Deactivate student'
                                : 'Activate student'
                            }
                            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                              student.isActive
                                ? 'border-red-200 bg-red-50 text-red-600 hover:bg-red-100'
                                : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                            }`}
                          >
                            {updatingId === student.id ? (
                              <RefreshCw
                                size={14}
                                className="animate-spin"
                              />
                            ) : student.isActive ? (
                              <UserX size={14} />
                            ) : (
                              <UserCheck size={14} />
                            )}

                            {updatingId === student.id
                              ? 'Updating...'
                              : student.isActive
                                ? 'Deactivate'
                                : 'Activate'}
                          </button>

                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* FOOTER */}

          {!loading && filteredStudents.length > 0 && (
            <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-3">
              <p className="text-xs font-medium text-slate-500">
                Showing {filteredStudents.length} of {students.length} student records
              </p>
            </div>
          )}

        </div>
      </div>

      {/* =====================================================
          STUDENT DETAILS MODAL
      ===================================================== */}

      {selectedStudent && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm sm:p-6"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeStudentModal();
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="student-details-title"
            className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
          >

            {/* MODAL HEADER */}

            <div className="flex items-center justify-between border-b border-slate-100 bg-white p-5 sm:p-6">
              <div>
                <div className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-orange-600">
                  <GraduationCap size={15} />
                  Student Profile
                </div>

                <h2
                  id="student-details-title"
                  className="text-xl font-bold text-slate-900 sm:text-2xl"
                >
                  Student Details
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Complete student information and enrollment status.
                </p>
              </div>

              <button
                type="button"
                onClick={closeStudentModal}
                aria-label="Close student details"
                className="rounded-xl border border-slate-200 p-2.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
              >
                <X size={20} />
              </button>
            </div>

            {/* MODAL CONTENT */}

            <div className="flex-1 overflow-y-auto p-5 sm:p-6">

              {/* LOADING */}

              {detailLoading && (
                <div className="mb-4 flex items-center gap-2 rounded-xl bg-blue-50 p-3 text-sm font-medium text-blue-700">
                  <Loader2 size={17} className="animate-spin" />
                  Loading complete student information...
                </div>
              )}

              {/* ERROR */}

              {detailError && (
                <div className="mb-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
                  <AlertCircle size={17} className="mt-0.5 shrink-0" />
                  <span>{detailError}</span>
                </div>
              )}

              {/* STUDENT SUMMARY */}

              <div className="mb-6 rounded-2xl bg-gradient-to-r from-slate-900 to-slate-700 p-5 text-white">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                  <div className="flex items-center gap-4">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/10">
                      <UserRound size={29} />
                    </div>

                    <div>
                      <h3 className="text-xl font-bold">
                        {selectedStudent.firstName}{' '}
                        {selectedStudent.lastName}
                      </h3>

                      <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-300">
                        <Hash size={14} />
                        {selectedStudent.studentNumber || 'No student number'}
                      </p>
                    </div>
                  </div>

                  <StatusPill
                    active={selectedStudent.isActive !== false}
                  />

                </div>
              </div>

              {/* ACADEMIC INFORMATION */}

              <div className="mb-6">
                <div className="mb-3 flex items-center gap-2">
                  <School size={18} className="text-orange-500" />

                  <h3 className="font-bold text-slate-900">
                    Academic Information
                  </h3>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                  <DetailItem
                    label="Class"
                    value={selectedStudent.class?.name}
                    icon={<BookOpen size={14} />}
                  />

                  <DetailItem
                    label="Class Level"
                    value={selectedStudent.class?.level}
                    icon={<GraduationCap size={14} />}
                  />

                  <DetailItem
                    label="Class ID"
                    value={selectedStudent.classId}
                    icon={<Hash size={14} />}
                  />

                  <DetailItem
                    label="Student Number"
                    value={selectedStudent.studentNumber}
                    icon={<Hash size={14} />}
                  />

                </div>
              </div>

              {/* PERSONAL INFORMATION */}

              <div className="mb-6">
                <div className="mb-3 flex items-center gap-2">
                  <UserRound size={18} className="text-orange-500" />

                  <h3 className="font-bold text-slate-900">
                    Personal Information
                  </h3>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                  <DetailItem
                    label="First Name"
                    value={selectedStudent.firstName}
                  />

                  <DetailItem
                    label="Last Name"
                    value={selectedStudent.lastName}
                  />

                  <DetailItem
                    label="Gender"
                    value={selectedStudent.gender}
                  />

                  <DetailItem
                    label="Date of Birth"
                    value={formatDate(selectedStudent.dateOfBirth)}
                    icon={<CalendarDays size={14} />}
                  />

                  <DetailItem
                    label="Admission Date"
                    value={formatDate(selectedStudent.admissionDate)}
                    icon={<CalendarDays size={14} />}
                  />

                  <DetailItem
                    label="Enrollment Status"
                    value={
                      selectedStudent.isActive
                        ? 'Active Student'
                        : 'Inactive Student'
                    }
                  />

                </div>
              </div>

              {/* GUARDIAN CONTACT INFORMATION */}

              <div>
                <div className="mb-3 flex items-center gap-2">
                  <Users size={18} className="text-orange-500" />

                  <h3 className="font-bold text-slate-900">
                    Parent / Guardian Contact
                  </h3>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                  <DetailItem
                    label="Parent Phone Number"
                    value={selectedStudent.parentPhoneNumber}
                    icon={<Phone size={14} />}
                  />

                  <DetailItem
                    label="Parent WhatsApp Number"
                    value={selectedStudent.parentWhatsappNumber}
                    icon={<MessageCircle size={14} />}
                  />

                </div>
              </div>

            </div>

            {/* MODAL FOOTER */}

            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">

              <p className="text-xs text-slate-400">
                Student ID: #{selectedStudent.id}
              </p>

              <div className="flex justify-end gap-2">

                <button
                  type="button"
                  onClick={closeStudentModal}
                  className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                >
                  Close
                </button>

                <button
                  type="button"
                  onClick={() => handleStatusChange(selectedStudent)}
                  disabled={updatingId === selectedStudent.id}
                  className={`rounded-xl px-5 py-2.5 text-sm font-semibold text-white transition disabled:opacity-50 ${
                    selectedStudent.isActive
                      ? 'bg-red-600 hover:bg-red-700'
                      : 'bg-emerald-600 hover:bg-emerald-700'
                  }`}
                >
                  {updatingId === selectedStudent.id
                    ? 'Updating...'
                    : selectedStudent.isActive
                      ? 'Deactivate Student'
                      : 'Activate Student'}
                </button>

              </div>
            </div>

          </section>
        </div>
      )}

    </>
  );
};

export default HeadmasterStudents;
