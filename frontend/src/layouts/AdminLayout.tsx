
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from '../services/api';

type Role = {
  id?: number;
  name: string;
};

type Student = {
  id: number;
  studentNumber: string;
  firstName: string;
  lastName: string;
  dateOfBirth?: string | null;
  gender?: string | null;
  admissionDate?: string;
  isActive?: boolean;
  parentPhoneNumber?: string | null;
  parentWhatsappNumber?: string | null;
  classId?: number | null;
  class?: {
    id: number;
    name: string;
    level?: string;
  } | null;
};

type StaffUser = {
  id: number;
  email: string;
  phone?: string | null;
  firstName: string;
  lastName: string;
  isActive: boolean;
  role: Role;
  createdAt?: string;
};

type Section = 'overview' | 'students' | 'staff' | 'pending';

type PendingRegistration = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string | null;
  requestedRole?: string;
};

type ModalState =
  | { type: 'create-student' }
  | { type: 'edit-student'; student: Student }
  | { type: 'edit-staff'; staff: StaffUser }
  | null;

const CLASSES = [
  { id: 1, name: 'L3SWD' },
  { id: 2, name: 'L4SWD A' },
  { id: 3, name: 'L4SWD B' },
  { id: 4, name: 'L5SWD' },
  { id: 5, name: 'L3BDC' },
  { id: 6, name: 'L4BDC' },
  { id: 7, name: 'L5BDC' },
  { id: 8, name: 'L3PLB' },
  { id: 9, name: 'L4PLB' },
  { id: 10, name: 'L5PLB' },
  { id: 11, name: 'L3WOT' },
  { id: 12, name: 'L4WOT' },
  { id: 13, name: 'L5WOT' },
  { id: 14, name: 'L3CSA' },
  { id: 15, name: 'L4CSA' },
  { id: 16, name: 'L5CSA' },
];

const inputClass =
  'w-full rounded-xl border border-slate-200 bg-transparent px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition focus:border-orange-500 focus:outline-none focus:ring-4 focus:ring-orange-500/10 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400';

const pendingFromUsers = (users: StaffUser[]): PendingRegistration[] =>
  users
    .filter((user) => !user.isActive)
    .map((user) => ({
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phone: user.phone,
      requestedRole: user.role?.name,
    }));

const getErrorMessage = (error: unknown): string => {
  if (error instanceof Error) return error.message;
  return String(error);
};

const AdminLayout: React.FC = () => {
  const [section, setSection] = useState<Section>('overview');
  const [students, setStudents] = useState<Student[]>([]);
  const [staff, setStaff] = useState<StaffUser[]>([]);
  const [pendingRegistrations, setPendingRegistrations] = useState<
    PendingRegistration[]
  >([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [modal, setModal] = useState<ModalState>(null);

  const loadData = useCallback(async (background = false) => {
    if (background) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError('');

    try {
      const [studentResult, staffResult, pendingResult] =
        await Promise.allSettled([
          api.get<Student[]>('/students'),
          api.get<StaffUser[]>('/users'),
          api.get<PendingRegistration[]>('/auth/pending-registrations'),
        ]);

      const failures: string[] = [];
      let loadedStaff: StaffUser[] | null = null;

      // STUDENTS
      if (studentResult.status === 'fulfilled') {
        const response = studentResult.value;
        const value = response.data;

        console.log('Students API response:', response);

        if (Array.isArray(value)) {
          setStudents(value);
        } else {
          console.error(
            'Unexpected students API response format:',
            response
          );
          setStudents([]);
          failures.push('students (unexpected response format)');
        }
      } else {
        console.error(
          'Students API request failed:',
          studentResult.reason
        );

        failures.push(
          `students (${getErrorMessage(studentResult.reason)})`
        );
      }

      // STAFF
      if (staffResult.status === 'fulfilled') {
        const response = staffResult.value;
        const value = response.data;

        console.log('Staff API response:', response);

        if (Array.isArray(value)) {
          loadedStaff = value;
          setStaff(value);
        } else {
          console.error('Unexpected staff API response:', response);
          setStaff([]);
          failures.push('staff accounts (unexpected response format)');
        }
      } else {
        console.error('Staff API request failed:', staffResult.reason);

        failures.push(
          `staff accounts (${getErrorMessage(staffResult.reason)})`
        );
      }

      // PENDING REGISTRATIONS
      if (pendingResult.status === 'fulfilled') {
        const response = pendingResult.value;
        const value = response.data;

        console.log('Pending registrations API response:', response);

        if (Array.isArray(value)) {
          setPendingRegistrations(value);
        } else if (loadedStaff) {
          setPendingRegistrations(pendingFromUsers(loadedStaff));
        } else {
          setPendingRegistrations([]);
          failures.push('pending registrations (unexpected response format)');
        }
      } else if (loadedStaff) {
        console.warn(
          'Pending registrations endpoint unavailable. Using inactive accounts.',
          pendingResult.reason
        );

        setPendingRegistrations(pendingFromUsers(loadedStaff));
      } else {
        failures.push(
          `pending registrations (${getErrorMessage(pendingResult.reason)})`
        );
      }

      if (failures.length > 0) {
        setError(
          `Some administrator data could not be loaded: ${failures.join(
            ', '
          )}. Check the browser Network tab for the failed request.`
        );
      }
    } catch (err) {
      console.error('Administrator dashboard loading error:', err);
      setError(getErrorMessage(err) || 'Unable to load administrator data.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const activeStudents = students.filter(
    (student) => student.isActive !== false
  ).length;

  const inactiveStudents = students.filter(
    (student) => student.isActive === false
  ).length;

  const activeStaff = staff.filter((user) => user.isActive).length;
  const inactiveStaff = staff.filter((user) => !user.isActive).length;

  const filteredStudents = useMemo(() => {
    const query = search.trim().toLowerCase();

    return students.filter((student) => {
      const matchesSearch =
        !query ||
        `${student.firstName} ${student.lastName}`
          .toLowerCase()
          .includes(query) ||
        student.studentNumber.toLowerCase().includes(query) ||
        student.class?.name?.toLowerCase().includes(query) ||
        student.parentPhoneNumber?.toLowerCase().includes(query) ||
        student.parentWhatsappNumber?.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' && student.isActive !== false) ||
        (statusFilter === 'inactive' && student.isActive === false);

      return matchesSearch && matchesStatus;
    });
  }, [students, search, statusFilter]);

  const filteredStaff = useMemo(() => {
    const query = search.trim().toLowerCase();

    return staff.filter((user) => {
      const matchesSearch =
        !query ||
        `${user.firstName} ${user.lastName}`.toLowerCase().includes(query) ||
        user.email.toLowerCase().includes(query) ||
        user.role?.name?.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' && user.isActive) ||
        (statusFilter === 'inactive' && !user.isActive);

      return matchesSearch && matchesStatus;
    });
  }, [staff, search, statusFilter]);

  const showNotice = (message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(''), 3500);
  };

  // CREATE AND UPDATE STUDENT
  const submitStudent = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!modal || saving) return;

    const form = new FormData(event.currentTarget);

    const classIdValue = String(form.get('classId') || '').trim();

    const payload = {
      studentNumber: String(form.get('studentNumber') || '').trim(),
      firstName: String(form.get('firstName') || '').trim(),
      lastName: String(form.get('lastName') || '').trim(),
      dateOfBirth: String(form.get('dateOfBirth') || '') || undefined,
      gender: String(form.get('gender') || '') || undefined,
      classId: classIdValue ? Number(classIdValue) : undefined,
      parentPhoneNumber:
        String(form.get('parentPhoneNumber') || '').trim() || null,
      parentWhatsappNumber:
        String(form.get('parentWhatsappNumber') || '').trim() || null,
    };

    if (!payload.firstName || !payload.lastName) {
      setError('First name and last name are required.');
      return;
    }

    if (
      modal.type === 'create-student' &&
      !payload.studentNumber
    ) {
      setError('Student number is required.');
      return;
    }

    if (
      !payload.classId ||
      !Number.isInteger(payload.classId) ||
      payload.classId < 1
    ) {
      setError('Please select a valid class.');
      return;
    }

    setSaving(true);
    setError('');

    try {
      if (modal.type === 'create-student') {
        await api.post('/students', payload);
        showNotice('Student registered successfully.');
      } else if (modal.type === 'edit-student') {
        const {
          studentNumber: _studentNumber,
          ...updatePayload
        } = payload;

        await api.put(
          `/students/${modal.student.id}`,
          updatePayload
        );

        showNotice('Student information updated successfully.');
      }

      setModal(null);
      await loadData(true);
    } catch (err) {
      console.error('Student save failed:', err);

      setError(
        getErrorMessage(err) || 'Unable to save student information.'
      );
    } finally {
      setSaving(false);
    }
  };

  // UPDATE STAFF
  const submitStaff = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (modal?.type !== 'edit-staff' || saving) return;

    const form = new FormData(event.currentTarget);

    const payload = {
      firstName: String(form.get('firstName') || '').trim(),
      lastName: String(form.get('lastName') || '').trim(),
      email: String(form.get('email') || '').trim(),
      phone: String(form.get('phone') || '').trim() || undefined,
      isActive: form.get('isActive') === 'true',
    };

    if (!payload.firstName || !payload.lastName || !payload.email) {
      setError('First name, last name and email are required.');
      return;
    }

    setSaving(true);
    setError('');

    try {
      await api.put(`/users/${modal.staff.id}`, payload);

      setModal(null);
      showNotice('Staff account updated successfully.');

      await loadData(true);
    } catch (err) {
      console.error('Staff update failed:', err);
      setError(getErrorMessage(err) || 'Unable to update staff.');
    } finally {
      setSaving(false);
    }
  };

  // DEACTIVATE STAFF
  const deactivateStaff = async (user: StaffUser) => {
    if (
      !window.confirm(
        `Deactivate ${user.firstName} ${user.lastName}?`
      )
    ) {
      return;
    }

    setError('');

    try {
      await api.delete(`/users/${user.id}`);

      showNotice('Staff account deactivated.');
      await loadData(true);
    } catch (err) {
      console.error('Staff deactivation failed:', err);
      setError(getErrorMessage(err) || 'Unable to deactivate account.');
    }
  };

  // ACTIVATE OR DEACTIVATE STUDENT
  const changeStudentStatus = async (student: Student) => {
    const nextStatus = student.isActive === false;

    if (
      !window.confirm(
        `${nextStatus ? 'Activate' : 'Deactivate'} ${student.firstName} ${student.lastName}?`
      )
    ) {
      return;
    }

    setError('');

    try {
      await api.put(`/students/${student.id}`, {
        isActive: nextStatus,
      });

      showNotice(
        `Student ${nextStatus ? 'activated' : 'deactivated'} successfully.`
      );

      await loadData(true);
    } catch (err) {
      console.error('Student status update failed:', err);
      setError(
        getErrorMessage(err) || 'Unable to update student status.'
      );
    }
  };

  // APPROVE REGISTRATION
  const approveRegistration = async (
    registration: PendingRegistration
  ) => {
    if (
      !window.confirm(
        `Approve registration for ${registration.firstName} ${registration.lastName}?`
      )
    ) {
      return;
    }

    setError('');

    try {
      await api.put(`/users/${registration.id}`, {
        firstName: registration.firstName,
        lastName: registration.lastName,
        email: registration.email,
        phone: registration.phone || undefined,
        isActive: true,
      });

      showNotice(
        `Registration for ${registration.firstName} ${registration.lastName} approved.`
      );

      await loadData(true);
    } catch (err) {
      console.error('Registration approval failed:', err);
      setError(getErrorMessage(err) || 'Unable to approve registration.');
    }
  };

  // REJECT REGISTRATION
  const rejectRegistration = async (
    registration: PendingRegistration
  ) => {
    if (
      !window.confirm(
        `Reject registration for ${registration.firstName} ${registration.lastName}?`
      )
    ) {
      return;
    }

    setError('');

    try {
      await api.delete(`/users/${registration.id}`);

      showNotice(
        `Registration for ${registration.firstName} ${registration.lastName} rejected.`
      );

      await loadData(true);
    } catch (err) {
      console.error('Registration rejection failed:', err);
      setError(getErrorMessage(err) || 'Unable to reject registration.');
    }
  };

  const changeSection = (next: Section) => {
    setSection(next);
    setSearch('');
    setStatusFilter('all');
    setError('');
  };

  const sectionTitle = {
    overview: 'Dashboard overview',
    students: 'Student management',
    staff: 'Staff management',
    pending: 'Pending registrations',
  }[section];

  return (
    <div className="min-h-screen bg-[#f5f6f8] text-slate-900 antialiased lg:flex">
      {/* SIDEBAR */}
      <aside className="flex w-full flex-col border-b border-slate-800 bg-[#0f172a] text-white lg:fixed lg:inset-y-0 lg:w-[260px] lg:border-b-0 lg:border-r">
        <div className="flex items-center gap-3.5 border-b border-white/10 px-6 py-6">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 text-xl font-black text-white shadow-lg shadow-orange-500/20">
            i
          </div>

          <div>
            <h1 className="text-xl font-bold tracking-wide text-white">
              iMBONi
            </h1>
            <p className="text-xs font-medium text-slate-400">
              School management
            </p>
          </div>
        </div>

        <div className="px-4 py-6">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
            Workspace
          </p>

          <nav className="space-y-1.5">
            <SidebarButton
              active={section === 'overview'}
              onClick={() => changeSection('overview')}
              icon="▦"
              label="Overview"
            />

            <SidebarButton
              active={section === 'students'}
              onClick={() => changeSection('students')}
              icon="♙"
              label="Students"
              count={students.length}
            />

            <SidebarButton
              active={section === 'staff'}
              onClick={() => changeSection('staff')}
              icon="♧"
              label="Staff & users"
              count={staff.length}
            />

            <SidebarButton
              active={section === 'pending'}
              onClick={() => changeSection('pending')}
              icon="◷"
              label="Pending approvals"
              count={pendingRegistrations.length}
            />
          </nav>
        </div>

        <div className="mt-auto border-t border-white/10 p-4">
          <div className="rounded-xl border border-white/5 bg-white/[0.03] p-4">
            <p className="text-sm font-semibold text-slate-100">
              Administrator workspace
            </p>

            <p className="mt-1 text-xs leading-5 text-slate-400">
              Manage the records currently available through your school API.
            </p>
          </div>
        </div>
      </aside>

      {/* MAIN WORKSPACE */}
      <main className="min-w-0 flex-1 lg:ml-[260px]">
        <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/80 bg-white/90 px-5 py-4 backdrop-blur-md md:px-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              iMBONi / Administrator
            </p>

            <h2 className="mt-0.5 text-xl font-bold tracking-tight text-slate-900">
              {sectionTitle}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => void loadData(true)}
              disabled={refreshing}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-2xs transition hover:border-slate-300 hover:bg-slate-50 active:scale-[0.99] disabled:opacity-50"
            >
              {refreshing ? 'Refreshing...' : '↻ Refresh'}
            </button>

            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-orange-200 bg-orange-50 font-bold text-orange-600">
              A
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-[1500px] space-y-6 p-5 md:p-8">
          {notice && (
            <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/90 px-4 py-3 text-sm font-medium text-emerald-800 shadow-2xs">
              <span>{notice}</span>
            </div>
          )}

          {error && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50/90 px-4 py-3 text-sm text-red-700 shadow-2xs">
              <span>{error}</span>

              <button
                onClick={() => setError('')}
                className="rounded-lg px-2 py-1 text-xs font-bold uppercase tracking-wide hover:bg-red-100"
              >
                Dismiss
              </button>
            </div>
          )}

          {loading ? (
            <div className="flex min-h-[55vh] flex-col items-center justify-center gap-3">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-orange-500" />

              <p className="text-sm font-medium text-slate-500">
                Loading real school records...
              </p>
            </div>
          ) : (
            <>
              {/* OVERVIEW */}
              {section === 'overview' && (
                <Overview
                  students={students}
                  staff={staff}
                  pendingCount={pendingRegistrations.length}
                  activeStudents={activeStudents}
                  inactiveStudents={inactiveStudents}
                  activeStaff={activeStaff}
                  inactiveStaff={inactiveStaff}
                  onStudents={() => changeSection('students')}
                  onStaff={() => changeSection('staff')}
                  onPending={() => changeSection('pending')}
                />
              )}

              {/* STUDENT MANAGEMENT */}
              {section === 'students' && (
                <section className="space-y-5">
                  <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">
                        Students
                      </h3>

                      <p className="mt-0.5 text-sm text-slate-500">
                        Register, find and maintain student records.
                      </p>
                    </div>

                    <button
                      onClick={() => setModal({ type: 'create-student' })}
                      className="rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-bold text-white shadow-sm shadow-orange-500/20 transition hover:bg-orange-600 active:scale-[0.99]"
                    >
                      + Register student
                    </button>
                  </div>

                  <DataToolbar
                    search={search}
                    setSearch={setSearch}
                    statusFilter={statusFilter}
                    setStatusFilter={setStatusFilter}
                    placeholder="Search by name, student number, class or guardian phone..."
                  />

                  <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[1050px] text-left text-sm">
                        <thead className="border-b border-slate-100 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                          <tr>
                            <th className="px-5 py-4">Student</th>
                            <th className="px-5 py-4">Student number</th>
                            <th className="px-5 py-4">Class</th>
                            <th className="px-5 py-4">Gender</th>
                            <th className="px-5 py-4">Parent phone</th>
                            <th className="px-5 py-4">WhatsApp</th>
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

                                <div className="mt-0.5 text-xs text-slate-400">
                                  ID #{student.id}
                                </div>
                              </td>

                              <td className="px-5 py-4 font-mono text-xs font-semibold text-slate-600">
                                {student.studentNumber}
                              </td>

                              <td className="px-5 py-4">
                                {student.class?.name ? (
                                  <span className="inline-flex rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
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

                              <td className="px-5 py-4 text-slate-600">
                                {student.parentPhoneNumber || '—'}
                              </td>

                              <td className="px-5 py-4 text-slate-600">
                                {student.parentWhatsappNumber || '—'}
                              </td>

                              <td className="px-5 py-4">
                                <StatusPill
                                  active={student.isActive !== false}
                                />
                              </td>

                              <td className="px-5 py-4">
                                <div className="flex justify-end gap-2">
                                  <button
                                    onClick={() =>
                                      setModal({
                                        type: 'edit-student',
                                        student,
                                      })
                                    }
                                    className="rounded-lg border border-orange-200 bg-orange-50 px-3 py-1.5 text-xs font-semibold text-orange-700 transition hover:bg-orange-100"
                                  >
                                    Edit
                                  </button>

                                  <button
                                    onClick={() =>
                                      void changeStudentStatus(student)
                                    }
                                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                                  >
                                    {student.isActive === false
                                      ? 'Activate'
                                      : 'Deactivate'}
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {filteredStudents.length === 0 && (
                      <EmptyState
                        title="No students found"
                        description={
                          students.length === 0
                            ? 'No student records have been returned by the backend.'
                            : 'Try changing your search or status filter.'
                        }
                      />
                    )}

                    <div className="border-t border-slate-100 bg-slate-50/50 px-5 py-3 text-xs font-medium text-slate-500">
                      Showing {filteredStudents.length} of {students.length} student records
                    </div>
                  </div>
                </section>
              )}

              {/* STAFF MANAGEMENT */}
              {section === 'staff' && (
                <section className="space-y-5">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">
                      Staff and user accounts
                    </h3>

                    <p className="mt-0.5 text-sm text-slate-500">
                      Review account details, roles and account status.
                    </p>
                  </div>

                  <DataToolbar
                    search={search}
                    setSearch={setSearch}
                    statusFilter={statusFilter}
                    setStatusFilter={setStatusFilter}
                    placeholder="Search by name, email or role..."
                  />

                  <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[720px] text-left text-sm">
                        <thead className="border-b border-slate-100 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                          <tr>
                            <th className="px-5 py-4">User</th>
                            <th className="px-5 py-4">Email</th>
                            <th className="px-5 py-4">Role</th>
                            <th className="px-5 py-4">Status</th>
                            <th className="px-5 py-4 text-right">Actions</th>
                          </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-100">
                          {filteredStaff.map((user) => (
                            <tr
                              key={user.id}
                              className="transition hover:bg-slate-50/80"
                            >
                              <td className="px-5 py-4">
                                <div className="font-semibold text-slate-900">
                                  {user.firstName} {user.lastName}
                                </div>

                                <div className="mt-0.5 text-xs text-slate-400">
                                  Account #{user.id}
                                </div>
                              </td>

                              <td className="px-5 py-4 text-slate-600">
                                {user.email}
                              </td>

                              <td className="px-5 py-4">
                                <span className="inline-flex rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                                  {user.role?.name || 'Unknown role'}
                                </span>
                              </td>

                              <td className="px-5 py-4">
                                <StatusPill active={user.isActive} />
                              </td>

                              <td className="px-5 py-4">
                                <div className="flex justify-end gap-2">
                                  <button
                                    onClick={() =>
                                      setModal({
                                        type: 'edit-staff',
                                        staff: user,
                                      })
                                    }
                                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                                  >
                                    Edit
                                  </button>

                                  {user.isActive && (
                                    <button
                                      onClick={() =>
                                        void deactivateStaff(user)
                                      }
                                      className="rounded-lg border border-red-200 bg-red-50/50 px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-100/70"
                                    >
                                      Deactivate
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {filteredStaff.length === 0 && (
                      <EmptyState
                        title="No user accounts found"
                        description={
                          staff.length === 0
                            ? 'No user records have been returned by the backend.'
                            : 'Try changing your search or status filter.'
                        }
                      />
                    )}

                    <div className="border-t border-slate-100 bg-slate-50/50 px-5 py-3 text-xs font-medium text-slate-500">
                      Showing {filteredStaff.length} of {staff.length} user records
                    </div>
                  </div>
                </section>
              )}

              {/* PENDING REGISTRATIONS */}
              {section === 'pending' && (
                <section className="space-y-5">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">
                      Pending Registrations
                    </h3>

                    <p className="mt-0.5 text-sm text-slate-500">
                      Accounts awaiting administrator approval.
                    </p>
                  </div>

                  {pendingRegistrations.length === 0 ? (
                    <div className="rounded-2xl border border-slate-200/90 bg-white shadow-xs">
                      <EmptyState
                        title="No pending registrations"
                        description="No registration requests awaiting approval."
                      />
                    </div>
                  ) : (
                    <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
                      <div className="overflow-x-auto">
                        <table className="w-full min-w-[720px] text-left text-sm">
                          <thead className="border-b border-slate-100 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                            <tr>
                              <th className="px-5 py-4">Applicant Name</th>
                              <th className="px-5 py-4">Email</th>
                              <th className="px-5 py-4">Phone</th>
                              <th className="px-5 py-4">Requested Role</th>
                              <th className="px-5 py-4 text-right">Actions</th>
                            </tr>
                          </thead>

                          <tbody className="divide-y divide-slate-100">
                            {pendingRegistrations.map((registration) => (
                              <tr
                                key={registration.id}
                                className="transition hover:bg-slate-50/80"
                              >
                                <td className="px-5 py-4">
                                  <div className="font-semibold text-slate-900">
                                    {registration.firstName} {registration.lastName}
                                  </div>

                                  <div className="mt-0.5 text-xs text-slate-400">
                                    ID #{registration.id}
                                  </div>
                                </td>

                                <td className="px-5 py-4 text-slate-600">
                                  {registration.email}
                                </td>

                                <td className="px-5 py-4 text-slate-600">
                                  {registration.phone || '—'}
                                </td>

                                <td className="px-5 py-4">
                                  <span className="inline-flex rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 ring-1 ring-inset ring-amber-200/60">
                                    {registration.requestedRole || 'Unknown role'}
                                  </span>
                                </td>

                                <td className="px-5 py-4">
                                  <div className="flex justify-end gap-2">
                                    <button
                                      onClick={() =>
                                        void approveRegistration(registration)
                                      }
                                      className="rounded-lg border border-emerald-200 bg-emerald-50/50 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100/70"
                                    >
                                      Approve
                                    </button>

                                    <button
                                      onClick={() =>
                                        void rejectRegistration(registration)
                                      }
                                      className="rounded-lg border border-red-200 bg-red-50/50 px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-100/70"
                                    >
                                      Reject
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </section>
              )}
            </>
          )}
        </div>
      </main>

      {/* MODAL OVERLAYS */}
      {modal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              !saving
            ) {
              setModal(null);
            }
          }}
        >
          <div className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/50 px-6 py-5">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  {modal.type === 'create-student'
                    ? 'Register new student'
                    : modal.type === 'edit-student'
                      ? 'Edit student information'
                      : 'Edit staff account'}
                </h3>

                <p className="mt-0.5 text-xs text-slate-500">
                  Changes are saved directly to the iMBONi backend.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setModal(null)}
                disabled={saving}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-xl text-slate-400 transition hover:bg-slate-200/60 hover:text-slate-600 disabled:opacity-50"
                aria-label="Close modal"
              >
                ×
              </button>
            </div>

            {/* STAFF EDIT FORM */}
            {modal.type === 'edit-staff' ? (
              <form
                onSubmit={submitStaff}
                className="space-y-4 p-6"
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField label="First name">
                    <input
                      name="firstName"
                      required
                      defaultValue={modal.staff.firstName}
                      className={inputClass}
                    />
                  </FormField>

                  <FormField label="Last name">
                    <input
                      name="lastName"
                      required
                      defaultValue={modal.staff.lastName}
                      className={inputClass}
                    />
                  </FormField>
                </div>

                <FormField label="Email address">
                  <input
                    name="email"
                    type="email"
                    required
                    defaultValue={modal.staff.email}
                    className={inputClass}
                  />
                </FormField>

                <FormField label="Phone number">
                  <input
                    name="phone"
                    type="tel"
                    defaultValue={modal.staff.phone || ''}
                    className={inputClass}
                  />
                </FormField>

                <FormField label="Account status">
                  <select
                    name="isActive"
                    defaultValue={String(modal.staff.isActive)}
                    className={inputClass}
                  >
                    <option value="true" className="bg-white text-slate-900">
                      Active
                    </option>

                    <option value="false" className="bg-white text-slate-900">
                      Inactive
                    </option>
                  </select>
                </FormField>

                <div className="rounded-xl border border-amber-200/70 bg-amber-50/70 p-3.5 text-xs leading-5 text-amber-800">
                  Role: <strong>{modal.staff.role?.name || 'Unknown'}</strong>.
                  Role assignment is not currently exposed by your user update API.
                </div>

                <ModalActions
                  saving={saving}
                  onCancel={() => setModal(null)}
                  submitLabel="Save Staff Changes"
                />
              </form>
            ) : (
              /* STUDENT CREATE / EDIT FORM */
              <form
                onSubmit={submitStudent}
                className="max-h-[75vh] space-y-5 overflow-y-auto p-6"
              >
                <div>
                  <h4 className="mb-3 text-sm font-bold text-slate-800">
                    Student information
                  </h4>

                  <div className="space-y-4">
                    <FormField label="Student number">
                      <input
                        name="studentNumber"
                        required={modal.type === 'create-student'}
                        disabled={modal.type === 'edit-student'}
                        defaultValue={
                          modal.type === 'edit-student'
                            ? modal.student.studentNumber
                            : ''
                        }
                        className={inputClass}
                        placeholder="e.g. SWDG1/25"
                      />

                      {modal.type === 'edit-student' && (
                        <p className="mt-1 text-xs text-slate-500">
                          Student number cannot be changed here.
                        </p>
                      )}
                    </FormField>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <FormField label="First name">
                        <input
                          name="firstName"
                          required
                          defaultValue={
                            modal.type === 'edit-student'
                              ? modal.student.firstName
                              : ''
                          }
                          className={inputClass}
                          placeholder="First name"
                        />
                      </FormField>

                      <FormField label="Last name">
                        <input
                          name="lastName"
                          required
                          defaultValue={
                            modal.type === 'edit-student'
                              ? modal.student.lastName
                              : ''
                          }
                          className={inputClass}
                          placeholder="Last name"
                        />
                      </FormField>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <FormField label="Date of birth">
                        <input
                          name="dateOfBirth"
                          type="date"
                          defaultValue={
                            modal.type === 'edit-student' &&
                            modal.student.dateOfBirth
                              ? modal.student.dateOfBirth.slice(0, 10)
                              : ''
                          }
                          className={inputClass}
                        />
                      </FormField>

                      <FormField label="Gender">
                        <select
                          name="gender"
                          defaultValue={
                            modal.type === 'edit-student'
                              ? modal.student.gender || ''
                              : ''
                          }
                          className={inputClass}
                        >
                          <option value="" className="bg-white text-slate-900">
                            Select gender...
                          </option>

                          <option value="MALE" className="bg-white text-slate-900">
                            Male
                          </option>

                          <option value="FEMALE" className="bg-white text-slate-900">
                            Female
                          </option>
                        </select>
                      </FormField>
                    </div>

                    <FormField label="Class">
                      <select
                        name="classId"
                        required
                        defaultValue={
                          modal.type === 'edit-student'
                            ? String(
                                modal.student.classId ??
                                  modal.student.class?.id ??
                                  ''
                              )
                            : ''
                        }
                        className={inputClass}
                      >
                        <option value="" className="bg-white text-slate-900">
                          Select a class...
                        </option>

                        {CLASSES.map((cls) => (
                          <option
                            key={cls.id}
                            value={cls.id}
                            className="bg-white text-slate-900"
                          >
                            {cls.name}
                          </option>
                        ))}
                      </select>

                      <p className="mt-1.5 text-xs text-slate-500">
                        Select the student's class.
                      </p>
                    </FormField>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-4">
                  <h4 className="mb-3 text-sm font-bold text-slate-800">
                    Parent / Guardian contact information
                  </h4>

                  <p className="mb-4 text-xs leading-5 text-slate-500">
                    These numbers will be used for school communication and
                    guardian notifications.
                  </p>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <FormField label="Parent / Guardian Phone Number">
                      <input
                        name="parentPhoneNumber"
                        type="tel"
                        defaultValue={
                          modal.type === 'edit-student'
                            ? modal.student.parentPhoneNumber || ''
                            : ''
                        }
                        className={inputClass}
                        placeholder="e.g. 0788000011"
                      />
                    </FormField>

                    <FormField label="Parent / Guardian WhatsApp Number">
                      <input
                        name="parentWhatsappNumber"
                        type="tel"
                        defaultValue={
                          modal.type === 'edit-student'
                            ? modal.student.parentWhatsappNumber || ''
                            : ''
                        }
                        className={inputClass}
                        placeholder="e.g. 0788000011"
                      />
                    </FormField>
                  </div>
                </div>

                <ModalActions
                  saving={saving}
                  onCancel={() => setModal(null)}
                  submitLabel={
                    modal.type === 'create-student'
                      ? 'Register Student'
                      : 'Save Student Changes'
                  }
                />
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

/* ---------------- SUBCOMPONENTS ---------------- */

const SidebarButton: React.FC<{
  active: boolean;
  onClick: () => void;
  icon: string;
  label: string;
  count?: number;
}> = ({ active, onClick, icon, label, count }) => (
  <button
    onClick={onClick}
    className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
      active
        ? 'bg-orange-500 text-white shadow-md shadow-orange-500/20'
        : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
    }`}
  >
    <span className="flex items-center gap-3">
      <span className="text-base opacity-85">{icon}</span>
      <span>{label}</span>
    </span>

    {typeof count === 'number' && (
      <span
        className={`rounded-full px-2 py-0.5 text-xs font-bold ${
          active
            ? 'bg-white/20 text-white'
            : 'bg-white/10 text-slate-300'
        }`}
      >
        {count}
      </span>
    )}
  </button>
);

const Overview: React.FC<{
  students: Student[];
  staff: StaffUser[];
  pendingCount: number;
  activeStudents: number;
  inactiveStudents: number;
  activeStaff: number;
  inactiveStaff: number;
  onStudents: () => void;
  onStaff: () => void;
  onPending: () => void;
}> = ({
  students,
  staff,
  pendingCount,
  activeStudents,
  inactiveStudents,
  activeStaff,
  inactiveStaff,
  onStudents,
  onStaff,
  onPending,
}) => (
  <div className="space-y-6">
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
      <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs transition hover:border-slate-300">
        <div className="flex items-center justify-between">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Total students
          </p>

          <span className="rounded-lg bg-orange-50 px-2.5 py-1 text-xs font-semibold text-orange-600">
            Students
          </span>
        </div>

        <p className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
          {students.length}
        </p>

        <p className="mt-2 text-xs font-medium text-slate-500">
          <span className="text-emerald-600">{activeStudents} active</span>
          {' · '}
          <span>{inactiveStudents} inactive</span>
        </p>

        <button
          onClick={onStudents}
          className="mt-5 inline-flex items-center text-xs font-bold text-orange-600 hover:text-orange-700"
        >
          Manage students →
        </button>
      </div>

      <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs transition hover:border-slate-300">
        <div className="flex items-center justify-between">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Staff & user accounts
          </p>

          <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
            Users
          </span>
        </div>

        <p className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
          {staff.length}
        </p>

        <p className="mt-2 text-xs font-medium text-slate-500">
          <span className="text-emerald-600">{activeStaff} active</span>
          {' · '}
          <span>{inactiveStaff} inactive</span>
        </p>

        <button
          onClick={onStaff}
          className="mt-5 inline-flex items-center text-xs font-bold text-orange-600 hover:text-orange-700"
        >
          Manage staff →
        </button>
      </div>

      <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs transition hover:border-slate-300">
        <div className="flex items-center justify-between">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Pending approvals
          </p>

          <span className="rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
            Queue
          </span>
        </div>

        <p className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
          {pendingCount}
        </p>

        <p className="mt-2 text-xs font-medium text-slate-500">
          Registrations awaiting review
        </p>

        <button
          onClick={onPending}
          className="mt-5 inline-flex items-center text-xs font-bold text-orange-600 hover:text-orange-700"
        >
          Review queue →
        </button>
      </div>
    </div>
  </div>
);

const DataToolbar: React.FC<{
  search: string;
  setSearch: (value: string) => void;
  statusFilter: string;
  setStatusFilter: (value: string) => void;
  placeholder: string;
}> = ({
  search,
  setSearch,
  statusFilter,
  setStatusFilter,
  placeholder,
}) => (
  <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs sm:flex-row sm:items-center">
    <input
      type="search"
      value={search}
      onChange={(event) => setSearch(event.target.value)}
      placeholder={placeholder}
      className={`${inputClass} flex-1`}
    />

    <select
      value={statusFilter}
      onChange={(event) => setStatusFilter(event.target.value)}
      className={`${inputClass} sm:w-44`}
    >
      <option value="all" className="bg-white text-slate-900">
        All statuses
      </option>

      <option value="active" className="bg-white text-slate-900">
        Active only
      </option>

      <option value="inactive" className="bg-white text-slate-900">
        Inactive only
      </option>
    </select>
  </div>
);

const StatusPill: React.FC<{ active: boolean }> = ({ active }) => (
  <span
    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
      active
        ? 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200/80'
        : 'bg-slate-100 text-slate-600 ring-1 ring-inset ring-slate-200/80'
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

const EmptyState: React.FC<{
  title: string;
  description: string;
}> = ({ title, description }) => (
  <div className="px-6 py-14 text-center">
    <p className="text-base font-bold text-slate-800">{title}</p>

    <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
      {description}
    </p>
  </div>
);

const FormField: React.FC<{
  label: string;
  children: React.ReactNode;
}> = ({ label, children }) => (
  <label className="block">
    <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
      {label}
    </span>

    {children}
  </label>
);

const ModalActions: React.FC<{
  saving: boolean;
  onCancel: () => void;
  submitLabel: string;
}> = ({ saving, onCancel, submitLabel }) => (
  <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
    <button
      type="button"
      onClick={onCancel}
      disabled={saving}
      className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
    >
      Cancel
    </button>

    <button
      type="submit"
      disabled={saving}
      className="rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-bold text-white shadow-sm shadow-orange-500/20 transition hover:bg-orange-600 disabled:opacity-50"
    >
      {saving ? 'Saving...' : submitLabel}
    </button>
  </div>
);

export default AdminLayout;
