import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { GraduationCap, Users, Search } from 'lucide-react';

const TeacherClasses: React.FC = () => {
  const { user } = useAuth();
  const [classes, setClasses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const [classResponse, studentResponse] = await Promise.all([
          api.get('/classes'),
          api.get('/students'),
        ]);
        setClasses(classResponse.data || []);
      } catch (err) {
        console.error('Error loading classes:', err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);
return (
    <div className='p-6'>
      <h2 className='text-2xl font-bold text-slate-900 mb-4'>My Classes</h2>
      
      <div className='flex flex-col sm:flex-row gap-3 mb-4'>
        <div className='flex-1'>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search students..."
            className='w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-slate-800 placeholder-slate-400 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100'
            disabled={loading}
          />
        </div>
        <button
          onClick={loadData}
          disabled={loading}
          className='rounded-xl bg-orange-500 text-white px-4 py-2 text-sm font-medium hover:bg-orange-600 transition'
        >
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6'>
        {classes.map((cls) => {
          return (
            <div key={cls.id} className='rounded-2xl border border-slate-200/90 bg-white shadow-sm hover:shadow-md transition'>
              <div className='p-4 border-b border-slate-100'>
                <div className='flex items-center gap-3'>
                  <div className='w-10 h-10 rounded-xl bg-orange-500 flex items-center justify-center text-white font-bold'>
                    {cls.name ? cls.name.charAt(0) : '?'}
                  </div>
                  <div>
                    <h3 className='font-semibold text-slate-900'>{cls.name}</h3>
                    <p className='text-sm text-slate-500'>{cls.academicYear || ''}</p>
                  </div>
                </div>
              </div>
              <div className='p-4 text-sm text-slate-500'>Students: {cls.studentCount || 0}</div>
            </div>
          );
        })}
      </div>

      {classes.length === 0 && (
        <div className='p-8 text-center'>
          <div className='w-16 h-16 rounded-2xl bg-slate-100 mx-auto mb-4 opacity-50'>
            <GraduationCap className='w-8 h-8 text-slate-400' />
          </div>
          <h3 className='text-xl font-bold text-slate-500'>No classes found</h3>
          <p className='text-slate-400 mt-2'>Contact your administrator to create classes.</p>
        </div>
      )}
    </div>
  );
};