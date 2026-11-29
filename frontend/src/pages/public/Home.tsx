import React from 'react';

const HomePage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 md:p-12">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Welcome to iMBONi</h1>
              <p className="text-gray-600 mt-2">Your school management dashboard</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
              <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">Total Students</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">0</p>
            </div>
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
              <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">Active Parents</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">0</p>
            </div>
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
              <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">Staff Members</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">0</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">Quick Actions</h3>
              <div className="space-y-3">
                <button className="w-full flex items-center justify-between px-4 py-3 rounded-xl border border-gray-100 bg-gray-50 text-gray-700 font-medium hover:bg-blue-50 hover:text-blue-600 transition-colors">
                  <span>View All Students</span>
                </button>
                <button className="w-full flex items-center justify-between px-4 py-3 rounded-xl border border-gray-100 bg-gray-50 text-gray-700 font-medium hover:bg-blue-50 hover:text-blue-600 transition-colors">
                  <span>Record Attendance</span>
                </button>
                <button className="w-full flex items-center justify-between px-4 py-3 rounded-xl border border-gray-100 bg-gray-50 text-gray-700 font-medium hover:bg-blue-50 hover:text-blue-600 transition-colors">
                  <span>Publish Marks</span>
                </button>
              </div>
            </div>
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">Recent Activity</h3>
              <p className="text-sm text-gray-500">No recent activity</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;