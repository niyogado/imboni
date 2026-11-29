
import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';

interface ParentLinkedStudent {
  id: number | string;
  studentNumber: string;
  firstName: string;
  lastName: string;
}

interface Student {
  id: number | string;
  studentNumber: string;
  firstName: string;
  lastName: string;
  status?: string;
}

interface ApiResponse<T> {
  data?: T;
}

// Handles both direct API data and { data: ... } responses.
function unwrapData<T>(payload: unknown): T | null {
  if (
    payload !== null &&
    typeof payload === 'object' &&
    'data' in payload
  ) {
    return ((payload as ApiResponse<T>).data ?? null);
  }

  return payload as T;
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  if (error && typeof error === 'object') {
    const err = error as {
      response?: { data?: { message?: string } };
      message?: string;
    };

    return (
      err.response?.data?.message ||
      err.message ||
      'Something went wrong. Please try again.'
    );
  }

  return 'Something went wrong. Please try again.';
}

const ParentPage: React.FC = () => {
  const { user } = useAuth();
  const parentId = user?.id;

  const [studentCode, setStudentCode] = React.useState('');
  const [lookupMode, setLookupMode] = React.useState<'search' | 'results'>(
    'search'
  );

  const [linkedStudents, setLinkedStudents] = React.useState<
    ParentLinkedStudent[]
  >([]);

  const [selectedStudent, setSelectedStudent] =
    React.useState<Student | null>(null);

  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [success, setSuccess] = React.useState<string | null>(null);
  const [linkedStudentsError, setLinkedStudentsError] =
    React.useState<string | null>(null);

  // Load students already linked to this parent.
  const loadLinkedStudents = React.useCallback(async () => {
    if (!parentId) return;

    try {
      setLinkedStudentsError(null);

      const response = await api.get<
        ParentLinkedStudent[] | ApiResponse<ParentLinkedStudent[]>
      >(
        `/parent-student-links/parents/${parentId}/students`
      );

      const students = unwrapData<ParentLinkedStudent[]>(
        response.data
      );

      setLinkedStudents(Array.isArray(students) ? students : []);
    } catch (err: unknown) {
      setLinkedStudents([]);
      setLinkedStudentsError(getErrorMessage(err));
    }
  }, [parentId]);

  React.useEffect(() => {
    void loadLinkedStudents();
  }, [loadLinkedStudents]);

  // Look up a student using their student code.
  const handleLookup = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError(null);
    setSuccess(null);

    if (!parentId) {
      setError('Your parent account could not be verified. Please log in again.');
      return;
    }

    const normalizedCode = studentCode.trim().toUpperCase();

    if (!normalizedCode) {
      setError('Please enter a student code.');
      return;
    }

    setLoading(true);

    try {
      // Only students already linked to this parent can be accessed.
      const student = linkedStudents.find(
        (s) =>
          s.studentNumber?.trim().toUpperCase() === normalizedCode
      );

      if (!student) {
        setError(
          'No linked student was found with this code. Please contact the school if the student has not yet been linked to your account.'
        );
        return;
      }

      // Verify parent-student access through the backend.
      await api.get(
        `/parent-student-links/verify/${parentId}/students/${student.id}`
      );

      // Retrieve student details.
      const studentResponse = await api.get<
        Student | ApiResponse<Student>
      >(`/students/${student.id}`);

      const studentData = unwrapData<Student>(
        studentResponse.data
      );

      if (!studentData) {
        throw new Error('Student information could not be retrieved.');
      }

      setSelectedStudent(studentData);
      setLookupMode('results');

      setSuccess(
        `Successfully accessed records for ${studentData.firstName} ${studentData.lastName}.`
      );
    } catch (err: unknown) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  // Select an already linked student.
  const handleSelectLinkedStudent = (studentId: number | string) => {
    const student = linkedStudents.find(
      (s) => s.id === studentId
    );

    if (student) {
      setStudentCode(student.studentNumber);
      setError(null);
      setSuccess(null);
    }
  };

  // Return to student lookup.
  const handleNewLookup = () => {
    setLookupMode('search');
    setSelectedStudent(null);
    setError(null);
    setSuccess(null);
    setStudentCode('');
  };

  if (!user) {
    return (
      <div className="text-center py-20 text-gray-600">
        Please log in to access the parent portal.
      </div>
    );
  }

  const studentStatus = selectedStudent?.status || 'Unknown';

  const isActive =
    studentStatus.toLowerCase() === 'active';

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">

        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">
            Parent Portal
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Monitor your child's academic progress and discipline.
          </p>
        </div>

        {/* Student Lookup */}
        {lookupMode === 'search' ? (
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 md:p-10">

            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Student Lookup
            </h2>

            <p className="text-gray-600 mb-6">
              Enter your child's registered student code to access
              their school performance summary.
            </p>

            <form onSubmit={handleLookup} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Student Code
                </label>

                <input
                  type="text"
                  value={studentCode}
                  onChange={(e) =>
                    setStudentCode(e.target.value.toUpperCase())
                  }
                  placeholder="Enter student code"
                  autoComplete="off"
                  className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 text-gray-900 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>

              {/* Already linked students */}
              {linkedStudents.length > 0 && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Or select a linked student
                  </label>

                  <div className="space-y-2">
                    {linkedStudents.map((student) => (
                      <button
                        type="button"
                        key={student.id}
                        onClick={() =>
                          handleSelectLinkedStudent(student.id)
                        }
                        className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border transition-colors text-left ${
                          studentCode === student.studentNumber
                            ? 'border-blue-300 bg-blue-50 text-blue-700'
                            : 'border-gray-100 bg-gray-50 text-gray-700 hover:bg-blue-50 hover:text-blue-600'
                        }`}
                      >
                        <span className="font-medium text-sm">
                          {student.studentNumber} - {student.firstName}{' '}
                          {student.lastName}
                        </span>

                        <span className="text-xs">
                          Select
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {linkedStudentsError && (
                <div className="rounded-xl border border-yellow-200 bg-yellow-50 px-4 py-3 text-sm text-yellow-800">
                  Could not load linked students: {linkedStudentsError}
                </div>
              )}

              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-4 text-sm text-red-700">
                  {error}
                </div>
              )}

              {success && (
                <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-4 text-sm text-green-700">
                  {success}
                </div>
              )}

              <button
                type="submit"
                disabled={loading || !studentCode.trim()}
                className="w-full h-12 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 transition-all disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? 'Looking up...' : 'Look Up Student'}
              </button>
            </form>
          </div>
        ) : (
          <>
            {/* Results Header */}
            <div className="flex items-center justify-between mb-6">
              <button
                type="button"
                onClick={handleNewLookup}
                className="flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-700"
              >
                <span>←</span> New Lookup
              </button>

              <span className="px-3 py-1 rounded-full bg-green-100 text-green-700 text-xs font-semibold">
                Verified Access
              </span>
            </div>

            {/* Student Information */}
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 md:p-8 mb-6">

              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 shrink-0 rounded-2xl bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-xl">
                    {selectedStudent?.firstName?.charAt(0)}
                    {selectedStudent?.lastName?.charAt(0)}
                  </div>

                  <div>
                    <h2 className="text-xl md:text-2xl font-bold text-gray-900">
                      {selectedStudent?.firstName}{' '}
                      {selectedStudent?.lastName}
                    </h2>

                    <p className="text-sm text-gray-500">
                      Student Code: {selectedStudent?.studentNumber}
                    </p>
                  </div>
                </div>

                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold w-fit ${
                    isActive
                      ? 'bg-green-100 text-green-700'
                      : studentStatus.toLowerCase() === 'inactive'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-gray-100 text-gray-700'
                  }`}
                >
                  {studentStatus} Student
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

                <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100">
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">
                    Student Name
                  </p>
                  <p className="text-sm font-medium text-gray-900">
                    {selectedStudent?.firstName}{' '}
                    {selectedStudent?.lastName}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100">
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">
                    Student Code
                  </p>
                  <p className="text-sm font-medium text-gray-900">
                    {selectedStudent?.studentNumber}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100">
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">
                    Current Status
                  </p>
                  <p className="text-sm font-medium text-gray-900">
                    {studentStatus}
                  </p>
                </div>

              </div>
            </div>

            {/* Academic Performance */}
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 md:p-8 mb-6">

              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Academic Performance
              </h3>

              <div className="text-center py-8">
                <p className="text-sm text-gray-500">
                  Academic records are not yet connected to this page.
                </p>
              </div>
            </div>

            {/* Attendance Summary */}
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 md:p-8 mb-6">

              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Attendance Summary
              </h3>

              <div className="text-center py-8">
                <p className="text-sm text-gray-500">
                  Attendance records are not yet connected to this page.
                </p>
              </div>
            </div>

            {/* Discipline Summary */}
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 md:p-8">

              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Discipline & Conduct
              </h3>

              <div className="text-center py-8">
                <p className="text-sm text-gray-500">
                  Discipline records are not yet connected to this page.
                </p>
              </div>
            </div>

          </>
        )}
      </div>
    </div>
  );
};

export default ParentPage;
