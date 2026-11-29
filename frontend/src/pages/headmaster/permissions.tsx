import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Plus, Search, RefreshCw, X, MapPin, FileText, CheckCircle2,
  XCircle, AlertCircle, Users, Eye, Printer, MessageCircle, Settings,
  CheckSquare, Square, Save, Send,
} from 'lucide-react';
import { api } from '../../services/api';

type PermissionStatus = 'ACTIVE' | 'CANCELLED';

interface Student {
  id: number;
  studentNumber: string;
  firstName: string;
  lastName: string;
  parentWhatsappNumber?: string | null;
  class?: { id?: number; name?: string } | null;
  isActive?: boolean;
}

interface Permission {
  id: number;
  studentId: number;
  permissionType: string;
  reason: string;
  destination?: string | null;
  departureDate: string;
  returnDate: string;
  status: PermissionStatus;
  createdAt?: string;
  student?: {
    id: number;
    studentNumber: string;
    firstName: string;
    lastName: string;
    parentWhatsappNumber?: string | null;
    class?: { name?: string } | null;
  };
  grantedBy?: { firstName?: string; lastName?: string };
}

type Tab = 'ACTIVE' | 'CANCELLED';

interface PermissionForm {
  studentId: string;
  reason: string;
  destination: string;
  departureDate: string;
  returnDate: string;
}

interface LetterTemplate {
  schoolName: string;
  schoolAddress: string;
  schoolPhone: string;
  title: string;
  authorizationText: string;
  headmasterName: string;
  signatureLabel: string;
  stampText: string;
  signatureImage: string;
  stampImage: string;
}

const initialForm: PermissionForm = {
  studentId: '',
  reason: '',
  destination: '',
  departureDate: '',
  returnDate: '',
};

const defaultTemplate: LetterTemplate = {
  schoolName: 'iMBONi SCHOOL',
  schoolAddress: '',
  schoolPhone: '',
  title: 'STUDENT PERMISSION / EXIT AUTHORIZATION',
  authorizationText:
    'This letter confirms that the student named below has been officially granted permission by the school to leave the school premises for the reason stated.',
  headmasterName: '',
  signatureLabel: 'Headmaster',
  stampText: 'OFFICIAL SCHOOL STAMP',
  signatureImage: '',
  stampImage: '',
};

function extractArray<T>(response: any): T[] {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.data?.data)) return response.data.data;
  return [];
}

function formatDate(value?: string) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString(undefined, {
    day: '2-digit', month: 'short', year: 'numeric',
  });
}

function formatDateTime(value?: string) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString();
}

function escapeHtml(value: unknown): string {
  return String(value ?? '').replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    };
    return entities[character];
  });
}

function normalizeWhatsappNumber(value?: string | null): string {
  return String(value || '').replace(/[^\d]/g, '');
}

const Permissions: React.FC = () => {
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [activeTab, setActiveTab] = useState<Tab>('ACTIVE');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showGrantModal, setShowGrantModal] = useState(false);
  const [selectedPermission, setSelectedPermission] = useState<Permission | null>(null);
  const [form, setForm] = useState<PermissionForm>(initialForm);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [showTemplateEditor, setShowTemplateEditor] = useState(false);
  const [template, setTemplate] = useState<LetterTemplate>(() => {
    try {
      const saved = localStorage.getItem('imboni_permission_letter_template');
      return saved ? { ...defaultTemplate, ...JSON.parse(saved) } : defaultTemplate;
    } catch {
      return defaultTemplate;
    }
  });

  const loadPermissions = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const endpoint = activeTab === 'ACTIVE'
        ? '/permissions/active'
        : '/permissions/cancelled';
      const response = await api.get(endpoint);
      setPermissions(extractArray<Permission>(response));
      setSelectedIds([]);
    } catch (err: any) {
      setError(err?.message || 'Unable to load permissions. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [activeTab]);

  const loadStudents = useCallback(async () => {
    setStudentsLoading(true);
    try {
      const response = await api.get('/students');
      const records = extractArray<Student>(response);
      setStudents(records.filter((student) => student.isActive !== false));
    } catch (err: any) {
      setError(err?.message || 'Unable to load students.');
    } finally {
      setStudentsLoading(false);
    }
  }, []);

  useEffect(() => { loadPermissions(); }, [loadPermissions]);
  useEffect(() => { loadStudents(); }, [loadStudents]);

  const filteredPermissions = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return permissions;
    return permissions.filter((permission) => {
      const student = permission.student;
      const studentName = student ? `${student.firstName} ${student.lastName}` : '';
      return [
        studentName, student?.studentNumber, student?.class?.name,
        permission.reason, permission.destination,
      ].filter(Boolean).some((value) => String(value).toLowerCase().includes(query));
    });
  }, [permissions, search]);

  const updateForm = (field: keyof PermissionForm, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const openGrantModal = () => {
    setForm(initialForm);
    setError('');
    setSuccess('');
    setShowGrantModal(true);
    if (students.length === 0) loadStudents();
  };

  const closeGrantModal = () => {
    if (submitting) return;
    setShowGrantModal(false);
    setForm(initialForm);
    setError('');
  };

  const handleGrantPermission = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setSuccess('');

    const departure = new Date(form.departureDate);
    const returnDate = new Date(form.returnDate);

    if (!form.studentId || !form.reason.trim() || !form.destination.trim()) {
      setError('Please complete all required fields.');
      return;
    }
    if (Number.isNaN(departure.getTime()) || Number.isNaN(returnDate.getTime())) {
      setError('Please enter valid permission dates.');
      return;
    }
    if (returnDate < departure) {
      setError('The return date cannot be before the departure date.');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/permissions', {
        studentId: Number(form.studentId),
        permissionType: 'GENERAL',
        reason: form.reason.trim(),
        destination: form.destination.trim(),
        departureDate: departure.toISOString(),
        returnDate: returnDate.toISOString(),
      });
      setShowGrantModal(false);
      setForm(initialForm);
      setSuccess('Permission granted successfully. You can now print its letter or notify the guardian.');
      setActiveTab('ACTIVE');
      const response = await api.get('/permissions/active');
      setPermissions(extractArray<Permission>(response));
    } catch (err: any) {
      setError(err?.message || 'Permission could not be granted. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const getStudent = (permission: Permission): Student | undefined =>
    students.find((student) => student.id === permission.studentId);

  const getStudentName = (permission: Permission) => {
    const student = permission.student;
    if (!student) {
      const found = getStudent(permission);
      return found
        ? `${found.firstName} ${found.lastName}`
        : `Student #${permission.studentId}`;
    }
    return `${student.firstName} ${student.lastName}`;
  };

  const getStudentNumber = (permission: Permission) =>
    permission.student?.studentNumber ||
    getStudent(permission)?.studentNumber ||
    `ID: ${permission.studentId}`;

  const getClassName = (permission: Permission) =>
    permission.student?.class?.name || getStudent(permission)?.class?.name || '—';

  const getWhatsapp = (permission: Permission) =>
    permission.student?.parentWhatsappNumber ||
    getStudent(permission)?.parentWhatsappNumber ||
    '';

  const updateTemplate = (field: keyof LetterTemplate, value: string) => {
    setTemplate((current) => ({ ...current, [field]: value }));
  };

  const saveTemplate = () => {
    try {
      localStorage.setItem('imboni_permission_letter_template', JSON.stringify(template));
      setSuccess('Permission letter template saved on this device.');
      setShowTemplateEditor(false);
    } catch {
      setError('Unable to save the template in this browser.');
    }
  };

  const buildLetter = (permission: Permission) => {
    const studentName = getStudentName(permission);
    const grantedBy = permission.grantedBy
      ? `${permission.grantedBy.firstName || ''} ${permission.grantedBy.lastName || ''}`.trim()
      : template.headmasterName;
    return `
      <section class="letter">
        <header class="school-header">
          <h1>${escapeHtml(template.schoolName || 'SCHOOL NAME')}</h1>
          ${template.schoolAddress ? `<p>${escapeHtml(template.schoolAddress)}</p>` : ''}
          ${template.schoolPhone ? `<p>${escapeHtml(template.schoolPhone)}</p>` : ''}
        </header>
        <div class="rule"></div>
        <div class="date">Date issued: ${escapeHtml(formatDate(permission.createdAt || new Date().toISOString()))}</div>
        <h2>${escapeHtml(template.title)}</h2>
        <p>To whom it may concern,</p>
        <p>${escapeHtml(template.authorizationText)}</p>
        <table>
          <tr><th>Student name</th><td>${escapeHtml(studentName)}</td></tr>
          <tr><th>Student code</th><td>${escapeHtml(getStudentNumber(permission))}</td></tr>
          <tr><th>Class</th><td>${escapeHtml(getClassName(permission))}</td></tr>
          <tr><th>Reason</th><td>${escapeHtml(permission.reason)}</td></tr>
          <tr><th>Destination</th><td>${escapeHtml(permission.destination || '—')}</td></tr>
          <tr><th>Departure</th><td>${escapeHtml(formatDateTime(permission.departureDate))}</td></tr>
          <tr><th>Expected return</th><td>${escapeHtml(formatDateTime(permission.returnDate))}</td></tr>
          <tr><th>Permission reference</th><td>#${escapeHtml(permission.id)}</td></tr>
        </table>
        <p class="closing">The student is authorized to leave the school premises within the period stated above. Please provide the necessary assistance where applicable.</p>
        <div class="signatures">
          <div class="signature">
            ${template.signatureImage ? `<img class="signature-image" src="${escapeHtml(template.signatureImage)}" alt="Headmaster signature"/>` : '<p>____________________________</p>'}
            <strong>${escapeHtml(grantedBy || template.headmasterName || 'Headmaster')}</strong>
            <span>${escapeHtml(template.signatureLabel)}</span>
          </div>
          <div class="stamp">${template.stampImage ? `<img class="stamp-image" src="${escapeHtml(template.stampImage)}" alt="Official school stamp"/>` : `<strong>${escapeHtml(template.stampText)}</strong>`}</div>
        </div>
        <footer>Keep this document as an official school permission record.</footer>
      </section>`;
  };

  const printPermissions = (items: Permission[]) => {
    if (!items.length) {
      setError('Select at least one permission record to print.');
      return;
    }
    const printWindow = window.open('', '_blank', 'width=900,height=700');
    if (!printWindow) {
      setError('Your browser blocked the print window. Allow pop-ups and try again.');
      return;
    }
    const pages = items.map(buildLetter).join('<div class="page-break"></div>');
    printWindow.document.open();
    printWindow.document.write(`<!doctype html>
      <html><head><title>Student Permission Letters</title>
      <meta charset="utf-8"/>
      <style>
        *{box-sizing:border-box} body{font-family:Arial,sans-serif;color:#172033;margin:0}
        .letter{width:100%;max-width:780px;min-height:970px;margin:0 auto;padding:48px 58px;position:relative}
        .school-header{text-align:center}.school-header h1{font-size:23px;margin:0 0 7px;letter-spacing:1px}
        .school-header p{font-size:12px;margin:3px}.rule{border-top:3px double #26364d;margin:18px 0 25px}
        .date{text-align:right;font-size:12px;margin-bottom:25px}h2{text-align:center;font-size:17px;margin:0 0 28px;text-decoration:underline}
        p{font-size:13px;line-height:1.65}.letter table{width:100%;border-collapse:collapse;margin:22px 0}
        th,td{border:1px solid #cbd5e1;padding:10px;text-align:left;font-size:12px;vertical-align:top}
        th{width:34%;background:#f1f5f9}.closing{margin-top:25px}
        .signatures{display:flex;justify-content:space-between;align-items:flex-end;margin-top:75px;gap:30px}
        .signature{min-width:230px;font-size:12px}.signature p{margin-bottom:8px}.signature strong,.signature span{display:block}
        .signature span{font-size:11px;margin-top:4px}.signature-image{display:block;max-width:190px;max-height:65px;object-fit:contain;margin-bottom:5px}.stamp{width:145px;height:105px;border:2px dashed #64748b;border-radius:50%;display:flex;align-items:center;justify-content:center;text-align:center;padding:15px;font-size:11px;color:#475569}.stamp-image{max-width:125px;max-height:85px;object-fit:contain}
        footer{position:absolute;bottom:25px;left:58px;right:58px;text-align:center;border-top:1px solid #cbd5e1;padding-top:10px;font-size:10px;color:#64748b}
        .page-break{page-break-after:always;break-after:page}
        @media print{.letter{min-height:0;height:10.1in;padding:0.45in 0.55in}footer{bottom:0.15in;left:0.55in;right:0.55in}.page-break{page-break-after:always;break-after:page}}
      </style></head><body>${pages}
      <script>window.onload=function(){window.focus();window.print();};</script>
      </body></html>`);
    printWindow.document.close();
    setError('');
  };

  const sendWhatsapp = (permission: Permission) => {
    const phone = normalizeWhatsappNumber(getWhatsapp(permission));
    if (!phone) {
      setError(`No parent WhatsApp number is registered for ${getStudentName(permission)}. Update the student's record first.`);
      return;
    }
    const message = [
      `Dear Parent/Guardian,`,
      `This is to inform you that ${getStudentName(permission)} (${getStudentNumber(permission)}) has been authorized to leave ${template.schoolName || 'the school'}.`,
      `Reason: ${permission.reason}`,
      `Destination: ${permission.destination || 'Not specified'}`,
      `Departure: ${formatDateTime(permission.departureDate)}`,
      `Expected return: ${formatDateTime(permission.returnDate)}`,
      `Permission reference: #${permission.id}`,
      `Please contact the school if you need clarification.`,
    ].join('\n');
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
    const opened = window.open(url, '_blank', 'noopener,noreferrer');
    if (!opened) {
      setError('WhatsApp could not be opened. Allow pop-ups and try again.');
      return;
    }
    setSuccess(`WhatsApp message prepared for ${getStudentName(permission)}. Review and press Send in WhatsApp.`);
    setError('');
  };

  const toggleSelected = (id: number) => {
    setSelectedIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  };

  const toggleAllVisible = () => {
    const visibleIds = filteredPermissions.map((permission) => permission.id);
    const allSelected = visibleIds.length > 0 && visibleIds.every((id) => selectedIds.includes(id));
    setSelectedIds((current) =>
      allSelected
        ? current.filter((id) => !visibleIds.includes(id))
        : Array.from(new Set([...current, ...visibleIds])),
    );
  };

  const selectedPermissions = filteredPermissions.filter((permission) =>
    selectedIds.includes(permission.id),
  );

  const activeCount = permissions.filter((permission) => permission.status === 'ACTIVE').length;

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <span>Headmaster</span><span>/</span><span>Permissions</span>
          </div>
          <h1 className="mt-2 text-2xl font-bold text-gray-900">Student Permissions</h1>
          <p className="mt-1 text-sm text-gray-500">
            Grant, document and monitor authorized student leave and visits.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setShowTemplateEditor(true)}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50">
            <Settings size={17} /> Letter template
          </button>
          <button type="button" onClick={openGrantModal}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700">
            <Plus size={18} /> Grant Permission
          </button>
        </div>
      </div>

      {success && <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-800">
        <CheckCircle2 size={18} />{success}
        <button type="button" onClick={() => setSuccess('')} className="ml-auto" aria-label="Dismiss"><X size={16} /></button>
      </div>}
      {error && !showGrantModal && <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
        <AlertCircle size={18} />{error}
        <button type="button" onClick={() => setError('')} className="ml-auto" aria-label="Dismiss"><X size={16} /></button>
      </div>}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Displayed permissions</p>
          <p className="mt-2 text-3xl font-bold text-gray-900">{permissions.length}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">{activeTab === 'ACTIVE' ? 'Active permissions' : 'Cancelled permissions'}</p>
          <p className="mt-2 text-3xl font-bold text-gray-900">
            {activeTab === 'ACTIVE' ? activeCount : permissions.length}
          </p>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-gray-200 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-gray-900">Permission Records</h2>
            <p className="mt-1 text-xs text-gray-500">Select one or more records to print individual letters.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {selectedIds.length > 0 && <button type="button" onClick={() => printPermissions(selectedPermissions)}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-800 px-3 py-2 text-sm font-medium text-white hover:bg-slate-900">
              <Printer size={16} /> Print selected ({selectedIds.length})
            </button>}
            <button type="button" onClick={loadPermissions} disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50">
              <RefreshCw size={16} className={loading ? 'animate-spin' : ''} /> Refresh
            </button>
          </div>
        </div>

        <div className="flex gap-6 border-b border-gray-200 px-4">
          {(['ACTIVE', 'CANCELLED'] as Tab[]).map((tab) => (
            <button key={tab} type="button" onClick={() => { setSearch(''); setActiveTab(tab); }}
              className={`border-b-2 py-3 text-sm font-medium ${activeTab === tab ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-800'}`}>
              {tab === 'ACTIVE' ? 'Active Permissions' : 'Cancelled History'}
            </button>
          ))}
        </div>

        <div className="border-b border-gray-100 p-4">
          <div className="relative max-w-md">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input type="search" value={search} onChange={(event) => setSearch(event.target.value)}
              placeholder="Search student, class, reason or destination..."
              className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-4 py-3"><button type="button" onClick={toggleAllVisible} aria-label="Select all visible">
                  {filteredPermissions.length > 0 && filteredPermissions.every((item) => selectedIds.includes(item.id))
                    ? <CheckSquare size={17} /> : <Square size={17} />}
                </button></th>
                <th className="px-4 py-3 font-semibold">Student</th>
                <th className="px-4 py-3 font-semibold">Reason</th>
                <th className="px-4 py-3 font-semibold">Destination</th>
                <th className="px-4 py-3 font-semibold">Departure</th>
                <th className="px-4 py-3 font-semibold">Return</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? <tr><td colSpan={8} className="px-5 py-12 text-center text-gray-500">
                <RefreshCw className="mx-auto mb-2 animate-spin" size={22} />Loading permissions...
              </td></tr> : filteredPermissions.length === 0 ? <tr><td colSpan={8} className="px-5 py-12 text-center">
                <FileText className="mx-auto mb-3 text-gray-300" size={34} />
                <p className="font-medium text-gray-700">No permissions found</p>
                <p className="mt-1 text-xs text-gray-500">{search ? 'Try another search term.' : 'There are no records in this category yet.'}</p>
              </td></tr> : filteredPermissions.map((permission) => (
                <tr key={permission.id} className="hover:bg-gray-50">
                  <td className="px-4 py-4">
                    <button type="button" onClick={() => toggleSelected(permission.id)} aria-label={`Select permission ${permission.id}`}>
                      {selectedIds.includes(permission.id) ? <CheckSquare size={17} className="text-blue-600" /> : <Square size={17} className="text-gray-400" />}
                    </button>
                  </td>
                  <td className="px-4 py-4">
                    <p className="font-semibold text-gray-900">{getStudentName(permission)}</p>
                    <p className="mt-1 text-xs text-gray-500">{getStudentNumber(permission)} · {getClassName(permission)}</p>
                  </td>
                  <td className="max-w-[180px] px-4 py-4 text-gray-700"><span className="line-clamp-2">{permission.reason}</span></td>
                  <td className="px-4 py-4 text-gray-700">{permission.destination || '—'}</td>
                  <td className="px-4 py-4 text-gray-600">{formatDate(permission.departureDate)}</td>
                  <td className="px-4 py-4 text-gray-600">{formatDate(permission.returnDate)}</td>
                  <td className="px-4 py-4">{permission.status === 'ACTIVE'
                    ? <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2.5 py-1 text-xs font-medium text-green-700"><CheckCircle2 size={13} />Active</span>
                    : <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600"><XCircle size={13} />Cancelled</span>}</td>
                  <td className="px-4 py-4">
                    <div className="flex justify-end gap-2">
                      <button type="button" onClick={() => setSelectedPermission(permission)}
                        className="inline-flex items-center gap-1 rounded-lg border border-gray-300 px-2.5 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-100"><Eye size={14} />View</button>
                      <button type="button" onClick={() => printPermissions([permission])}
                        className="inline-flex items-center gap-1 rounded-lg border border-gray-300 px-2.5 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-100"><Printer size={14} />Print</button>
                      <button type="button" onClick={() => sendWhatsapp(permission)}
                        className="inline-flex items-center gap-1 rounded-lg bg-green-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-green-700"><MessageCircle size={14} />Send WhatsApp</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="border-t border-gray-100 px-5 py-3 text-xs text-gray-500">
          Showing {filteredPermissions.length} of {permissions.length} records
        </div>
      </div>

      {showGrantModal && <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
        <div className="my-auto w-full max-w-2xl overflow-hidden rounded-xl bg-white shadow-2xl">
          <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
            <div><h2 className="text-lg font-bold text-gray-900">Grant Student Permission</h2>
              <p className="mt-1 text-xs text-gray-500">This permission becomes active immediately after saving.</p></div>
            <button type="button" onClick={closeGrantModal} disabled={submitting} className="rounded-lg p-2 text-gray-500 hover:bg-gray-100" aria-label="Close modal"><X size={20} /></button>
          </div>
          <form onSubmit={handleGrantPermission} className="space-y-5 p-6">
            {error && <div className="flex items-center gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700"><AlertCircle size={17} />{error}</div>}
            <div><label className="mb-2 block text-sm font-medium text-gray-700">Student <span className="text-red-500">*</span></label>
              <div className="relative"><Users size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <select required value={form.studentId} onChange={(event) => updateForm('studentId', event.target.value)} disabled={studentsLoading}
                  className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100">
                  <option value="">{studentsLoading ? 'Loading students...' : 'Select a student'}</option>
                  {students.map((student) => <option key={student.id} value={student.id}>{student.studentNumber} — {student.firstName} {student.lastName}{student.class?.name ? ` (${student.class.name})` : ''}</option>)}
                </select></div>
              {!studentsLoading && students.length === 0 && <p className="mt-1 text-xs text-red-600">No active students are available.</p>}
            </div>
            <div><label className="mb-2 block text-sm font-medium text-gray-700">Permission category</label>
              <div className="rounded-lg border border-blue-200 bg-blue-50 p-3"><p className="text-sm font-semibold text-blue-800">General Permission</p>
                <p className="mt-1 text-xs text-blue-700">Authorized by the Headmaster for home visits, family visits, emergencies and other approved school leave.</p></div></div>
            <div><label className="mb-2 block text-sm font-medium text-gray-700">Reason <span className="text-red-500">*</span></label>
              <textarea required rows={3} value={form.reason} onChange={(event) => updateForm('reason', event.target.value)}
                placeholder="Explain why the student is receiving permission..." className="w-full resize-none rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" /></div>
            <div><label className="mb-2 block text-sm font-medium text-gray-700">Destination <span className="text-red-500">*</span></label>
              <div className="relative"><MapPin size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input required value={form.destination} onChange={(event) => updateForm('destination', event.target.value)} placeholder="Where is the student going?"
                  className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" /></div></div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label className="mb-2 block text-sm font-medium text-gray-700">Departure date and time <span className="text-red-500">*</span></label>
                <input required type="datetime-local" value={form.departureDate} onChange={(event) => updateForm('departureDate', event.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" /></div>
              <div><label className="mb-2 block text-sm font-medium text-gray-700">Expected return date and time <span className="text-red-500">*</span></label>
                <input required type="datetime-local" value={form.returnDate} min={form.departureDate || undefined} onChange={(event) => updateForm('returnDate', event.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" /></div>
            </div>
            <div className="rounded-lg bg-amber-50 p-3 text-xs text-amber-800">Verify the student's details and permission dates before granting. The permission will be recorded as ACTIVE immediately.</div>
            <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-4 sm:flex-row sm:justify-end">
              <button type="button" onClick={closeGrantModal} disabled={submitting} className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50">Cancel</button>
              <button type="submit" disabled={submitting || studentsLoading || students.length === 0}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50">
                {submitting ? <><RefreshCw size={16} className="animate-spin" />Granting...</> : <><CheckCircle2 size={17} />Grant Permission</>}</button>
            </div>
          </form>
        </div>
      </div>}

      {showTemplateEditor && <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-black/50 p-4">
        <div className="my-auto w-full max-w-2xl rounded-xl bg-white shadow-2xl">
          <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
            <div><h2 className="text-lg font-bold text-gray-900">Permission Letter Template</h2>
              <p className="mt-1 text-xs text-gray-500">Customize the reusable details printed on permission letters.</p></div>
            <button type="button" onClick={() => setShowTemplateEditor(false)} className="rounded-lg p-2 text-gray-500 hover:bg-gray-100" aria-label="Close template editor"><X size={20} /></button>
          </div>
          <div className="grid gap-4 p-6 sm:grid-cols-2">
            {([
              ['schoolName', 'School name'], ['schoolAddress', 'School address'],
              ['schoolPhone', 'School phone'], ['title', 'Document title'],
              ['headmasterName', 'Headmaster name'], ['signatureLabel', 'Signature title'],
              ['stampText', 'Stamp placeholder text'],
            ] as [keyof LetterTemplate, string][]).map(([field, label]) => (
              <label key={field} className="block"><span className="mb-1.5 block text-sm font-medium text-gray-700">{label}</span>
                <input value={template[field]} onChange={(event) => updateTemplate(field, event.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" /></label>
            ))}
            <label className="block"><span className="mb-1.5 block text-sm font-medium text-gray-700">Headmaster signature image (optional)</span>
              <input type="file" accept="image/*" onChange={(event) => { const file = event.target.files?.[0]; if (file) { if (file.size > 1024 * 1024) { setError('Signature image must be 1 MB or smaller.'); return; } const reader = new FileReader(); reader.onload = () => updateTemplate('signatureImage', String(reader.result || '')); reader.readAsDataURL(file); } }} className="w-full text-xs" />
              {template.signatureImage && <button type="button" onClick={() => updateTemplate('signatureImage', '')} className="mt-1 text-xs text-red-600">Remove signature image</button>}</label>
            <label className="block"><span className="mb-1.5 block text-sm font-medium text-gray-700">Official school stamp image (optional)</span>
              <input type="file" accept="image/*" onChange={(event) => { const file = event.target.files?.[0]; if (file) { if (file.size > 1024 * 1024) { setError('Stamp image must be 1 MB or smaller.'); return; } const reader = new FileReader(); reader.onload = () => updateTemplate('stampImage', String(reader.result || '')); reader.readAsDataURL(file); } }} className="w-full text-xs" />
              {template.stampImage && <button type="button" onClick={() => updateTemplate('stampImage', '')} className="mt-1 text-xs text-red-600">Remove stamp image</button>}</label>
            <label className="block sm:col-span-2"><span className="mb-1.5 block text-sm font-medium text-gray-700">Authorization statement</span>
              <textarea rows={4} value={template.authorizationText} onChange={(event) => updateTemplate('authorizationText', event.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" /></label>
          </div>
          <div className="flex flex-col-reverse gap-3 border-t border-gray-100 px-6 py-4 sm:flex-row sm:justify-between">
            <button type="button" onClick={() => setTemplate(defaultTemplate)} className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">Reset defaults</button>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowTemplateEditor(false)} className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">Cancel</button>
              <button type="button" onClick={saveTemplate} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"><Save size={16} />Save template</button>
            </div>
          </div>
        </div>
      </div>}

      {selectedPermission && <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
        <div className="my-auto w-full max-w-lg rounded-xl bg-white shadow-2xl">
          <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
            <div><h2 className="text-lg font-bold text-gray-900">Permission Details</h2>
              <p className="mt-1 text-xs text-gray-500">Permission reference #{selectedPermission.id}</p></div>
            <button type="button" onClick={() => setSelectedPermission(null)} className="rounded-lg p-2 text-gray-500 hover:bg-gray-100" aria-label="Close details"><X size={20} /></button>
          </div>
          <div className="space-y-4 p-6">
            <div><p className="text-xs text-gray-500">Student</p><p className="mt-1 font-semibold text-gray-900">{getStudentName(selectedPermission)}</p>
              <p className="text-sm text-gray-500">{getStudentNumber(selectedPermission)} · {getClassName(selectedPermission)}</p></div>
            <div><p className="text-xs text-gray-500">Permission type</p><p className="mt-1 font-medium text-gray-900">{selectedPermission.permissionType}</p></div>
            <div><p className="text-xs text-gray-500">Reason</p><p className="mt-1 text-sm text-gray-800">{selectedPermission.reason}</p></div>
            <div><p className="text-xs text-gray-500">Destination</p><p className="mt-1 text-sm text-gray-800">{selectedPermission.destination || '—'}</p></div>
            <div className="grid grid-cols-2 gap-4">
              <div><p className="text-xs text-gray-500">Departure</p><p className="mt-1 text-sm font-medium text-gray-800">{formatDateTime(selectedPermission.departureDate)}</p></div>
              <div><p className="text-xs text-gray-500">Expected return</p><p className="mt-1 text-sm font-medium text-gray-800">{formatDateTime(selectedPermission.returnDate)}</p></div>
            </div>
            <div><p className="text-xs text-gray-500">Granted by</p><p className="mt-1 text-sm text-gray-800">{selectedPermission.grantedBy
              ? `${selectedPermission.grantedBy.firstName || ''} ${selectedPermission.grantedBy.lastName || ''}`.trim()
              : 'School staff'}</p></div>
            <div className="border-t border-gray-100 pt-4"><span className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${selectedPermission.status === 'ACTIVE' ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
              {selectedPermission.status === 'ACTIVE' ? <CheckCircle2 size={14} /> : <XCircle size={14} />}{selectedPermission.status}</span></div>
          </div>
          <div className="flex flex-wrap justify-end gap-2 border-t border-gray-100 px-6 py-4">
            <button type="button" onClick={() => printPermissions([selectedPermission])} className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"><Printer size={16} />Print letter</button>
            <button type="button" onClick={() => sendWhatsapp(selectedPermission)} className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-3 py-2 text-sm font-medium text-white hover:bg-green-700"><Send size={16} />Send WhatsApp</button>
            <button type="button" onClick={() => setSelectedPermission(null)} className="rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200">Close</button>
          </div>
        </div>
      </div>}
    </div>
  );
};

export default Permissions;
