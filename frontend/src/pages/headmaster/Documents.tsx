
import React, { useEffect, useMemo, useState } from 'react';

type Category = 'PERMISSIONS' | 'DISCIPLINE';

interface Student {
  id: number;
  studentNumber: string;
  firstName: string;
  lastName: string;
  class?: {
    name?: string;
  };
  className?: string;
  isActive?: boolean;
}

interface DocumentTemplate {
  id: string;
  title: string;
  category: Category;
  description: string;
}

const DOCUMENTS: DocumentTemplate[] = [
  // A. PERMISSIONS AND LEAVE
  {
    id: 'permission-letter',
    title: 'Permission Letter',
    category: 'PERMISSIONS',
    description: 'Official authorization for a student to leave school.',
  },
  {
    id: 'permission-clarification',
    title: 'Permission Clarification Form',
    category: 'PERMISSIONS',
    description: 'Confirms who authorized the student permission.',
  },
  {
    id: 'medical-leave',
    title: 'Medical Leave Letter',
    category: 'PERMISSIONS',
    description: 'Authorization for medical-related leave.',
  },
  {
    id: 'home-visit',
    title: 'Home Visit Letter',
    category: 'PERMISSIONS',
    description: 'Official authorization for a home visit.',
  },
  {
    id: 'general-leave',
    title: 'General Leave Letter',
    category: 'PERMISSIONS',
    description: 'Authorization for other approved leave.',
  },
  {
    id: 'permission-register',
    title: 'Permission Register',
    category: 'PERMISSIONS',
    description: 'Printable register of permission records.',
  },
  {
    id: 'return-confirmation',
    title: 'Permission Return Confirmation',
    category: 'PERMISSIONS',
    description: 'Confirmation of a student returning from leave.',
  },

  // B. DISCIPLINE AND CONDUCT
  {
    id: 'weekend-punishment',
    title: 'Weekend Punishment Letter',
    category: 'DISCIPLINE',
    description: 'Official notice of an assigned weekend punishment.',
  },
  {
    id: 'weekend-detention',
    title: 'Weekend Detention Letter',
    category: 'DISCIPLINE',
    description: 'Notice of an assigned weekend detention.',
  },
  {
    id: 'sanction-letter',
    title: 'General Sanction Letter',
    category: 'DISCIPLINE',
    description: 'Official communication of a disciplinary sanction.',
  },
  {
    id: 'incident-report',
    title: 'Student Incident Report',
    category: 'DISCIPLINE',
    description: 'Details of a recorded student disciplinary incident.',
  },
  {
    id: 'conduct-report',
    title: 'Student Conduct Report',
    category: 'DISCIPLINE',
    description: 'Shows initial conduct marks and deductions.',
  },
  {
    id: 'disciplinary-clarification',
    title: 'Disciplinary Clarification Form',
    category: 'DISCIPLINE',
    description: 'Records clarification concerning a disciplinary matter.',
  },
  {
    id: 'parent-notification',
    title: 'Parent/Guardian Notification',
    category: 'DISCIPLINE',
    description: 'Notification concerning a disciplinary matter.',
  },
  {
    id: 'disciplinary-register',
    title: 'Disciplinary Register',
    category: 'DISCIPLINE',
    description: 'Printable record of incidents and sanctions.',
  },
];

const API_BASE =
  import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

const today = new Date().toISOString().slice(0, 10);

const initialForm = {
  reason: '',
  destination: '',
  departureDate: today,
  returnDate: '',
  actualReturnDate: '',
  authorizedBy: '',
  authorizationRole: '',
  incident: '',
  rule: '',
  sanction: '',
  sanctionDate: today,
  duration: '',
  weekendDetails: '',
  conductBefore: '40',
  conductDeduction: '',
  conductAfter: '',
  recipient: '',
  additionalNotes: '',
};

type DocumentForm = typeof initialForm;

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'Something went wrong.';
}

function extractArray(payload: any): any[] {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.data?.data)) return payload.data.data;
  return [];
}

function formatDate(value: string) {
  if (!value) return '________________';
  return new Date(`${value.slice(0, 10)}T00:00:00`).toLocaleDateString();
}

export default function DocumentsPage() {
  const [category, setCategory] = useState<Category>('PERMISSIONS');
  const [search, setSearch] = useState('');
  const [selectedDocument, setSelectedDocument] =
    useState<DocumentTemplate | null>(null);

  const [students, setStudents] = useState<Student[]>([]);
  const [studentId, setStudentId] = useState('');
  const [form, setForm] = useState<DocumentForm>(initialForm);
  const [documentBody, setDocumentBody] = useState('');
  const [schoolName, setSchoolName] = useState('iMBONi SCHOOL');
  const [schoolAddress, setSchoolAddress] = useState('');
  const [schoolPhone, setSchoolPhone] = useState('');
  const [schoolEmail, setSchoolEmail] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const token = localStorage.getItem('imboni_token');

  useEffect(() => {
    const fetchStudents = async () => {
      setLoading(true);
      setError('');

      try {
        const response = await fetch(`${API_BASE}/students?limit=500`, {
          headers: {
            Authorization: `Bearer ${token || ''}`,
            'Content-Type': 'application/json',
          },
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result?.error?.message || 'Unable to load students.');
        }

        setStudents(extractArray(result));
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };

    fetchStudents();
  }, [token]);

  const selectedStudent = students.find(
    (student) => String(student.id) === studentId
  );

  const filteredDocuments = useMemo(() => {
    return DOCUMENTS.filter(
      (document) =>
        document.category === category &&
        `${document.title} ${document.description}`
          .toLowerCase()
          .includes(search.toLowerCase())
    );
  }, [category, search]);

  const updateForm = (field: keyof DocumentForm, value: string) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const openDocument = (document: DocumentTemplate) => {
    setSelectedDocument(document);
    setForm(initialForm);
    setDocumentBody('');
    setStudentId('');
  };

  const studentName = selectedStudent
    ? `${selectedStudent.firstName} ${selectedStudent.lastName}`
    : '________________';

  const className =
    selectedStudent?.class?.name ||
    selectedStudent?.className ||
    '________________';

  const documentText = useMemo(() => {
    if (!selectedDocument) return '';

    const common = `
STUDENT NAME: ${studentName}
STUDENT NUMBER: ${selectedStudent?.studentNumber || '________________'}
CLASS: ${className}
DATE: ${formatDate(today)}
`;

    const templates: Record<string, string> = {
      'permission-letter': `
PERMISSION LETTER

This letter officially confirms that the above-mentioned student has been granted permission to leave school.

REASON: ${form.reason || '________________'}
DESTINATION: ${form.destination || '________________'}
DEPARTURE DATE: ${formatDate(form.departureDate)}
EXPECTED RETURN DATE: ${formatDate(form.returnDate)}

The student is expected to return on the date indicated above.

AUTHORIZED BY: ${form.authorizedBy || '________________'}
POSITION: ${form.authorizationRole || '________________'}

${form.additionalNotes}
`,
      'permission-clarification': `
PERMISSION CLARIFICATION FORM

This document confirms the authorization granted to the student identified above.

REASON FOR PERMISSION: ${form.reason || '________________'}
DESTINATION: ${form.destination || '________________'}
DEPARTURE: ${formatDate(form.departureDate)}
EXPECTED RETURN: ${formatDate(form.returnDate)}

AUTHORIZING STAFF MEMBER: ${form.authorizedBy || '________________'}
STAFF POSITION: ${form.authorizationRole || '________________'}

This clarification records the authorization details for official school reference.

${form.additionalNotes}
`,
      'medical-leave': `
MEDICAL LEAVE LETTER

The student identified above has been authorized to leave school for medical reasons.

REASON: ${form.reason || 'Medical attention'}
DESTINATION: ${form.destination || '________________'}
DEPARTURE: ${formatDate(form.departureDate)}
EXPECTED RETURN: ${formatDate(form.returnDate)}

AUTHORIZED BY: ${form.authorizedBy || '________________'}
POSITION: ${form.authorizationRole || '________________'}
`,
      'home-visit': `
HOME VISIT LETTER

This letter confirms authorization for the above-mentioned student to visit home.

REASON: ${form.reason || 'Home visit'}
DESTINATION: ${form.destination || '________________'}
DEPARTURE: ${formatDate(form.departureDate)}
EXPECTED RETURN: ${formatDate(form.returnDate)}

AUTHORIZED BY: ${form.authorizedBy || '________________'}
POSITION: ${form.authorizationRole || '________________'}
`,
      'general-leave': `
GENERAL LEAVE LETTER

The student identified above has been granted leave from school.

REASON: ${form.reason || '________________'}
DESTINATION: ${form.destination || '________________'}
DEPARTURE: ${formatDate(form.departureDate)}
EXPECTED RETURN: ${formatDate(form.returnDate)}

AUTHORIZED BY: ${form.authorizedBy || '________________'}
POSITION: ${form.authorizationRole || '________________'}
`,
      'return-confirmation': `
PERMISSION RETURN CONFIRMATION

This form records the return of the student following authorized leave.

REASON FOR LEAVE: ${form.reason || '________________'}
DEPARTURE DATE: ${formatDate(form.departureDate)}
EXPECTED RETURN: ${formatDate(form.returnDate)}
ACTUAL RETURN: ${formatDate(form.actualReturnDate)}

CONFIRMED BY: ${form.authorizedBy || '________________'}
POSITION: ${form.authorizationRole || '________________'}
`,
      'permission-register': `
PERMISSION REGISTER

This document is a register entry for the selected student.

REASON: ${form.reason || '________________'}
DESTINATION: ${form.destination || '________________'}
DEPARTURE: ${formatDate(form.departureDate)}
EXPECTED RETURN: ${formatDate(form.returnDate)}
AUTHORIZED BY: ${form.authorizedBy || '________________'}
POSITION: ${form.authorizationRole || '________________'}
`,
      'weekend-punishment': `
WEEKEND PUNISHMENT LETTER

This letter communicates an assigned disciplinary punishment.

INCIDENT: ${form.incident || '________________'}
RULE VIOLATED: ${form.rule || '________________'}
SANCTION: ${form.sanction || '________________'}
SANCTION DATE: ${formatDate(form.sanctionDate)}
DURATION: ${form.duration || '________________'}
WEEKEND ARRANGEMENTS: ${form.weekendDetails || '________________'}

The student is required to comply with the officially approved sanction.

AUTHORIZED BY: ${form.authorizedBy || '________________'}
POSITION: ${form.authorizationRole || '________________'}

${form.additionalNotes}
`,
      'weekend-detention': `
WEEKEND DETENTION LETTER

The above-mentioned student has been assigned weekend detention.

INCIDENT: ${form.incident || '________________'}
RULE VIOLATED: ${form.rule || '________________'}
DETENTION DETAILS: ${form.sanction || '________________'}
DATE: ${formatDate(form.sanctionDate)}
DURATION: ${form.duration || '________________'}
WEEKEND ARRANGEMENTS: ${form.weekendDetails || '________________'}

AUTHORIZED BY: ${form.authorizedBy || '________________'}
POSITION: ${form.authorizationRole || '________________'}
`,
      'sanction-letter': `
GENERAL DISCIPLINARY SANCTION LETTER

This letter communicates a disciplinary sanction concerning the student.

INCIDENT: ${form.incident || '________________'}
RULE: ${form.rule || '________________'}
SANCTION: ${form.sanction || '________________'}
DATE: ${formatDate(form.sanctionDate)}
DURATION: ${form.duration || '________________'}

AUTHORIZED BY: ${form.authorizedBy || '________________'}
POSITION: ${form.authorizationRole || '________________'}

${form.additionalNotes}
`,
      'incident-report': `
STUDENT INCIDENT REPORT

STUDENT: ${studentName}
STUDENT NUMBER: ${selectedStudent?.studentNumber || '________________'}
CLASS: ${className}

INCIDENT DESCRIPTION:
${form.incident || '________________'}

RULE INVOLVED: ${form.rule || '________________'}
SANCTION: ${form.sanction || 'Not specified'}
DATE: ${formatDate(form.sanctionDate)}

RECORDED / AUTHORIZED BY: ${form.authorizedBy || '________________'}
POSITION: ${form.authorizationRole || '________________'}

${form.additionalNotes}
`,
      'conduct-report': `
STUDENT CONDUCT REPORT

INITIAL CONDUCT MARKS: ${form.conductBefore}/40
CONDUCT DEDUCTION: ${form.conductDeduction || '0'}
REMAINING CONDUCT MARKS: ${form.conductAfter || '________________'}/40

INCIDENT: ${form.incident || '________________'}
RULE: ${form.rule || '________________'}
SANCTION: ${form.sanction || '________________'}

PREPARED BY: ${form.authorizedBy || '________________'}
POSITION: ${form.authorizationRole || '________________'}
`,
      'disciplinary-clarification': `
DISCIPLINARY CLARIFICATION FORM

INCIDENT: ${form.incident || '________________'}
RULE INVOLVED: ${form.rule || '________________'}
SANCTION: ${form.sanction || '________________'}

CLARIFICATION / ADDITIONAL INFORMATION:
${form.additionalNotes || '________________'}

PREPARED BY: ${form.authorizedBy || '________________'}
POSITION: ${form.authorizationRole || '________________'}
`,
      'parent-notification': `
PARENT / GUARDIAN NOTIFICATION

STUDENT: ${studentName}
STUDENT NUMBER: ${selectedStudent?.studentNumber || '________________'}
CLASS: ${className}

RECIPIENT: ${form.recipient || '________________'}

INCIDENT: ${form.incident || '________________'}
RULE: ${form.rule || '________________'}
SANCTION: ${form.sanction || '________________'}

ADDITIONAL INFORMATION:
${form.additionalNotes}

AUTHORIZED BY: ${form.authorizedBy || '________________'}
POSITION: ${form.authorizationRole || '________________'}
`,
      'disciplinary-register': `
DISCIPLINARY REGISTER ENTRY

INCIDENT: ${form.incident || '________________'}
RULE: ${form.rule || '________________'}
SANCTION: ${form.sanction || '________________'}
DATE: ${formatDate(form.sanctionDate)}
DURATION: ${form.duration || '________________'}
CONDUCT DEDUCTION: ${form.conductDeduction || '________________'}

RECORDED BY: ${form.authorizedBy || '________________'}
POSITION: ${form.authorizationRole || '________________'}
`,
    };

    return `${templates[selectedDocument.id] || ''}

${form.additionalNotes ? '' : ''}

SIGNATURE OF AUTHORIZED STAFF: __________________________

SIGNATURE OF STUDENT: _________________________________

PARENT / GUARDIAN SIGNATURE: __________________________

OFFICIAL SCHOOL STAMP
`;
  }, [selectedDocument, selectedStudent, form, studentName, className]);

  const finalDocument = documentBody || documentText;

  const printDocument = () => {
    if (!selectedStudent && selectedDocument?.id !== 'permission-register'
      && selectedDocument?.id !== 'disciplinary-register') {
      alert('Please select a student first.');
      return;
    }

    window.print();
  };

  const selectCategory = (value: Category) => {
    setCategory(value);
    setSearch('');
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-7 print:bg-white print:p-0">

      {/* PAGE HEADER */}
      <div className="mb-7 flex flex-col justify-between gap-4 md:flex-row md:items-center print:hidden">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Documents Centre
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Generate, customize, preview and print official school documents.
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white px-4 py-3">
          <p className="text-xs text-slate-500">Available templates</p>
          <p className="text-xl font-bold text-slate-900">15 Documents</p>
        </div>
      </div>

      {/* CATEGORY TABS */}
      <div className="mb-6 flex flex-wrap gap-3 print:hidden">
        <button
          onClick={() => selectCategory('PERMISSIONS')}
          className={`rounded-xl px-5 py-3 text-sm font-semibold transition ${
            category === 'PERMISSIONS'
              ? 'bg-blue-700 text-white shadow'
              : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
          }`}
        >
          Permissions & Leave (7)
        </button>

        <button
          onClick={() => selectCategory('DISCIPLINE')}
          className={`rounded-xl px-5 py-3 text-sm font-semibold transition ${
            category === 'DISCIPLINE'
              ? 'bg-blue-700 text-white shadow'
              : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
          }`}
        >
          Discipline & Conduct (8)
        </button>
      </div>

      {/* DOCUMENT SEARCH */}
      <div className="mb-6 print:hidden">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search document templates..."
          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />
      </div>

      {/* DOCUMENT LIST */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 print:hidden">
        {filteredDocuments.map((document) => (
          <div
            key={document.id}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
          >
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-lg bg-blue-50 text-xl text-blue-700">
              ▤
            </div>

            <h3 className="font-semibold text-slate-900">
              {document.title}
            </h3>

            <p className="mt-2 min-h-10 text-sm text-slate-500">
              {document.description}
            </p>

            <button
              onClick={() => openDocument(document)}
              className="mt-5 w-full rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
            >
              Create Document
            </button>
          </div>
        ))}
      </div>

      {filteredDocuments.length === 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-slate-500 print:hidden">
          No matching document templates.
        </div>
      )}

      {/* DOCUMENT EDITOR MODAL */}
      {selectedDocument && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/60 p-3 md:p-6 print:hidden">
          <div className="mx-auto my-4 max-w-6xl rounded-2xl bg-white shadow-2xl">

            <div className="flex items-center justify-between border-b border-slate-200 p-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {selectedDocument.title}
                </h2>
                <p className="text-xs text-slate-500">
                  Document editor and preview
                </p>
              </div>

              <button
                onClick={() => setSelectedDocument(null)}
                className="rounded-lg px-3 py-2 text-xl text-slate-500 hover:bg-slate-100"
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <div className="grid gap-6 p-5 lg:grid-cols-2">

              {/* EDITING PANEL */}
              <div className="space-y-5">

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Select Student
                  </label>

                  <select
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value)}
                    disabled={loading}
                    className="w-full rounded-lg border border-slate-200 bg-white p-3 text-sm"
                  >
                    <option value="">
                      {loading ? 'Loading students...' : 'Select student'}
                    </option>

                    {students.map((student) => (
                      <option key={student.id} value={student.id}>
                        {student.studentNumber} - {student.firstName} {student.lastName}
                      </option>
                    ))}
                  </select>

                  {error && (
                    <p className="mt-2 text-sm text-red-600">{error}</p>
                  )}
                </div>

                {selectedStudent && (
                  <div className="rounded-lg bg-blue-50 p-3 text-sm">
                    <p className="font-semibold text-blue-900">
                      {studentName}
                    </p>
                    <p className="text-blue-700">
                      {selectedStudent.studentNumber} · {className}
                    </p>
                  </div>
                )}

                {/* PERMISSION FIELDS */}
                {selectedDocument.category === 'PERMISSIONS' && (
                  <>
                    <div>
                      <label className="mb-1 block text-sm font-medium">
                        Reason
                      </label>
                      <textarea
                        value={form.reason}
                        onChange={(e) => updateForm('reason', e.target.value)}
                        className="w-full rounded-lg border border-slate-200 p-3 text-sm"
                        rows={2}
                        placeholder="Reason for permission..."
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-sm font-medium">
                        Destination
                      </label>
                      <input
                        value={form.destination}
                        onChange={(e) => updateForm('destination', e.target.value)}
                        className="w-full rounded-lg border border-slate-200 p-3 text-sm"
                        placeholder="Destination..."
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="mb-1 block text-sm font-medium">
                          Departure Date
                        </label>
                        <input
                          type="date"
                          value={form.departureDate}
                          onChange={(e) => updateForm('departureDate', e.target.value)}
                          className="w-full rounded-lg border border-slate-200 p-3 text-sm"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-sm font-medium">
                          Expected Return
                        </label>
                        <input
                          type="date"
                          value={form.returnDate}
                          onChange={(e) => updateForm('returnDate', e.target.value)}
                          className="w-full rounded-lg border border-slate-200 p-3 text-sm"
                        />
                      </div>
                    </div>

                    {selectedDocument.id === 'return-confirmation' && (
                      <div>
                        <label className="mb-1 block text-sm font-medium">
                          Actual Return Date
                        </label>
                        <input
                          type="date"
                          value={form.actualReturnDate}
                          onChange={(e) => updateForm('actualReturnDate', e.target.value)}
                          className="w-full rounded-lg border border-slate-200 p-3 text-sm"
                        />
                      </div>
                    )}
                  </>
                )}

                {/* DISCIPLINE FIELDS */}
                {selectedDocument.category === 'DISCIPLINE' && (
                  <>
                    <div>
                      <label className="mb-1 block text-sm font-medium">
                        Incident Description
                      </label>
                      <textarea
                        value={form.incident}
                        onChange={(e) => updateForm('incident', e.target.value)}
                        className="w-full rounded-lg border border-slate-200 p-3 text-sm"
                        rows={3}
                        placeholder="Describe the incident..."
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-sm font-medium">
                        School Rule
                      </label>
                      <input
                        value={form.rule}
                        onChange={(e) => updateForm('rule', e.target.value)}
                        className="w-full rounded-lg border border-slate-200 p-3 text-sm"
                        placeholder="Applicable school rule..."
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-sm font-medium">
                        Sanction / Punishment
                      </label>
                      <textarea
                        value={form.sanction}
                        onChange={(e) => updateForm('sanction', e.target.value)}
                        className="w-full rounded-lg border border-slate-200 p-3 text-sm"
                        rows={2}
                        placeholder="Describe the sanction..."
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="mb-1 block text-sm font-medium">
                          Sanction Date
                        </label>
                        <input
                          type="date"
                          value={form.sanctionDate}
                          onChange={(e) => updateForm('sanctionDate', e.target.value)}
                          className="w-full rounded-lg border border-slate-200 p-3 text-sm"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-sm font-medium">
                          Duration
                        </label>
                        <input
                          value={form.duration}
                          onChange={(e) => updateForm('duration', e.target.value)}
                          className="w-full rounded-lg border border-slate-200 p-3 text-sm"
                          placeholder="e.g. 1 day"
                        />
                      </div>
                    </div>

                    {(selectedDocument.id === 'weekend-punishment' ||
                      selectedDocument.id === 'weekend-detention') && (
                      <div>
                        <label className="mb-1 block text-sm font-medium">
                          Weekend Arrangements
                        </label>
                        <textarea
                          value={form.weekendDetails}
                          onChange={(e) => updateForm('weekendDetails', e.target.value)}
                          className="w-full rounded-lg border border-slate-200 p-3 text-sm"
                          rows={2}
                          placeholder="Approved date, reporting time and arrangements..."
                        />
                      </div>
                    )}

                    {selectedDocument.id === 'conduct-report' && (
                      <div className="grid grid-cols-3 gap-2">
                        <div>
                          <label className="mb-1 block text-xs font-medium">
                            Initial /40
                          </label>
                          <input
                            type="number"
                            value={form.conductBefore}
                            onChange={(e) => updateForm('conductBefore', e.target.value)}
                            className="w-full rounded-lg border border-slate-200 p-2"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-medium">
                            Deduction
                          </label>
                          <input
                            type="number"
                            value={form.conductDeduction}
                            onChange={(e) => updateForm('conductDeduction', e.target.value)}
                            className="w-full rounded-lg border border-slate-200 p-2"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-medium">
                            Remaining /40
                          </label>
                          <input
                            type="number"
                            value={form.conductAfter}
                            onChange={(e) => updateForm('conductAfter', e.target.value)}
                            className="w-full rounded-lg border border-slate-200 p-2"
                          />
                        </div>
                      </div>
                    )}

                    {selectedDocument.id === 'parent-notification' && (
                      <div>
                        <label className="mb-1 block text-sm font-medium">
                          Parent / Guardian
                        </label>
                        <input
                          value={form.recipient}
                          onChange={(e) => updateForm('recipient', e.target.value)}
                          className="w-full rounded-lg border border-slate-200 p-3 text-sm"
                          placeholder="Recipient name..."
                        />
                      </div>
                    )}
                  </>
                )}

                {/* AUTHORIZATION */}
                <div className="rounded-xl border border-slate-200 p-4">
                  <h3 className="mb-3 font-semibold text-slate-800">
                    Authorization Details
                  </h3>

                  <div className="space-y-3">
                    <input
                      value={form.authorizedBy}
                      onChange={(e) => updateForm('authorizedBy', e.target.value)}
                      className="w-full rounded-lg border border-slate-200 p-3 text-sm"
                      placeholder="Authorized staff member's name"
                    />

                    <select
                      value={form.authorizationRole}
                      onChange={(e) => updateForm('authorizationRole', e.target.value)}
                      className="w-full rounded-lg border border-slate-200 p-3 text-sm"
                    >
                      <option value="">Select staff position</option>
                      <option value="HEADMASTER">Headmaster</option>
                      <option value="DISCIPLINE_STAFF">Discipline Staff</option>
                      <option value="ADMINISTRATOR">Administrator</option>
                      <option value="TEACHER">Teacher</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Additional Notes
                  </label>
                  <textarea
                    value={form.additionalNotes}
                    onChange={(e) => updateForm('additionalNotes', e.target.value)}
                    className="w-full rounded-lg border border-slate-200 p-3 text-sm"
                    rows={3}
                    placeholder="Additional information..."
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium">
                    School Name
                  </label>
                  <input
                    value={schoolName}
                    onChange={(e) => setSchoolName(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 p-3 text-sm"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <input
                    value={schoolAddress}
                    onChange={(e) => setSchoolAddress(e.target.value)}
                    placeholder="School address"
                    className="w-full rounded-lg border border-slate-200 p-3 text-sm"
                  />
                  <input
                    value={schoolPhone}
                    onChange={(e) => setSchoolPhone(e.target.value)}
                    placeholder="School phone"
                    className="w-full rounded-lg border border-slate-200 p-3 text-sm"
                  />
                </div>

                <input
                  value={schoolEmail}
                  onChange={(e) => setSchoolEmail(e.target.value)}
                  placeholder="School email"
                  className="w-full rounded-lg border border-slate-200 p-3 text-sm"
                />
              </div>

              {/* PREVIEW PANEL */}
              <div className="min-w-0">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="font-semibold text-slate-800">
                    Live Document Preview
                  </h3>
                  <span className="text-xs text-slate-500">A4 format</span>
                </div>

                <div className="max-h-[650px] overflow-y-auto rounded-lg border border-slate-200 bg-slate-100 p-3">
                  <div className="min-h-[700px] bg-white p-7 shadow-sm">
                    <div className="border-b-2 border-slate-800 pb-4 text-center">
                      <h2 className="text-lg font-bold uppercase">
                        {schoolName}
                      </h2>
                      <p className="text-xs text-slate-600">
                        {schoolAddress}
                      </p>
                      <p className="text-xs text-slate-600">
                        {schoolPhone} {schoolEmail}
                      </p>
                      <p className="mt-3 text-xs font-semibold">
                        OFFICIAL SCHOOL DOCUMENT
                      </p>
                    </div>

                    <h3 className="my-6 text-center text-base font-bold uppercase underline">
                      {selectedDocument.title}
                    </h3>

                    <p className="mb-4 text-sm">
                      Date: {formatDate(today)}
                    </p>

                    <p className="mb-4 whitespace-pre-wrap text-sm leading-7">
                      {finalDocument}
                    </p>
                  </div>
                </div>

                <div className="mt-4">
                  <label className="mb-2 block text-sm font-semibold">
                    Customize document text
                  </label>
                  <textarea
                    value={documentBody || documentText}
                    onChange={(e) => setDocumentBody(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 p-3 text-sm"
                    rows={7}
                  />
                  <p className="mt-1 text-xs text-slate-500">
                    Changes here affect the document preview and printed copy.
                  </p>
                </div>
              </div>
            </div>

            {/* ACTIONS */}
            <div className="flex flex-wrap justify-end gap-3 border-t border-slate-200 p-5">
              <button
                onClick={() => setSelectedDocument(null)}
                className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-600"
              >
                Cancel
              </button>

              <button
                onClick={() => {
                  setDocumentBody('');
                  setForm(initialForm);
                }}
                className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold"
              >
                Reset
              </button>

              <button
                onClick={printDocument}
                className="rounded-lg bg-blue-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
              >
                Print / Save PDF
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PRINT-ONLY DOCUMENT */}
      {selectedDocument && (
        <div className="hidden print:block">
          <div className="mx-auto max-w-[210mm] bg-white p-8 text-black">
            <div className="border-b-2 border-black pb-5 text-center">
              <h1 className="text-2xl font-bold uppercase">
                {schoolName}
              </h1>
              <p>{schoolAddress}</p>
              <p>{schoolPhone} {schoolEmail}</p>
              <p className="mt-3 font-semibold">
                OFFICIAL SCHOOL DOCUMENT
              </p>
            </div>

            <h2 className="my-8 text-center text-xl font-bold uppercase underline">
              {selectedDocument.title}
            </h2>

            <p className="mb-5">
              Date: {formatDate(today)}
            </p>

            <pre className="whitespace-pre-wrap font-sans text-sm leading-8">
              {finalDocument}
            </pre>

            <div className="mt-16 grid grid-cols-2 gap-12 text-center text-sm">
              <div>
                <div className="border-t border-black pt-2">
                  Authorized Staff Signature
                </div>
              </div>
              <div>
                <div className="border-t border-black pt-2">
                  Official School Stamp
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
