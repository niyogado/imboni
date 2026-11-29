import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Users, CalendarCheck } from 'lucide-react';

interface HeroSectionProps {
  onSignIn?: () => void;
}

const HeroSection: React.FC<HeroSectionProps> = ({ onSignIn }) => {
  return (
    <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
      {/* Decorative gradient circles */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-blue-100 rounded-full blur-3xl -z-10 opacity-50" />
      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-blue-50 rounded-full blur-3xl -z-10 opacity-40" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left Column */}
          <div className="space-y-8">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-sm font-medium border border-blue-200">
                <span className="w-2 h-2 rounded-full bg-blue-500" />
                School Management System
              </span>
            </div>

            <h1 className="text-4xl lg:text-6xl font-bold text-gray-900 leading-tight">
              <span className="text-blue-600 italic">Smart School</span> Management Made Simple
            </h1>

            <p className="text-lg lg:text-xl text-gray-600 leading-relaxed max-w-lg">
              iMBONi connects schools and parents, making it easier to monitor academic
              performance, manage student permissions, track attendance, follow student
              conduct, and keep families informed.
            </p>

            <Link
              to="/login"
              className="inline-flex items-center gap-2 bg-blue-600 text-white px-8 py-4 rounded-xl font-semibold hover:bg-blue-700 transition-all shadow-xl shadow-blue-200/50 hover:shadow-blue-200/100 transform hover:-translate-y-1"
            >
              Access Your Dashboard
              <ArrowRight size={20} />
            </Link>
          </div>

          {/* Right Column - Image with floating cards */}
          <div className="relative">
            <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-gray-100 bg-gray-50">
              <img
                src="https://scontent.fnbo19-2.fna.fbcdn.net/v/t1.15752-9/920853070_1008965828299981_9172896210263651789_n.jpg?_nc_cat=108&_nc_map=urlgen_bucketless&ccb=1-7&_nc_sid=9f807c&_nc_ohc=gOlUmZs0MlgQ7kNvwG6EQeI&_nc_oc=AdoQeyIVW1z53HkD-A98j0D4_NYxU7oFFP7P0rEgGb7n1qxqoFQqMfP4iWt-nt7kd0E&_nc_zt=23&_nc_ht=scontent.fnbo19-2.fna&_nc_ss=7baaf&oh=03_Q7cD6wHFhi9fNcZNbs-Qig16s8bgTsRo7jnMunnAjVc83_TL7Q&oe=6B2BFC5B"
                alt="Modern school campus with students"
                className="w-full h-[400px] lg:h-[500px] object-cover"
              />
            </div>

            {/* Floating Info Card 1 */}
            <div className="absolute -top-6 -left-6 bg-white/90 backdrop-blur-sm p-5 rounded-2xl shadow-xl border border-gray-100 animate-bounce-slow">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center">
                  <ShieldCheck size={20} />
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Permissions Managed</p>
                  <p className="text-sm font-semibold text-gray-900">Safe student movements</p>
                </div>
              </div>
            </div>

            {/* Floating Info Card 2 */}
            <div className="absolute bottom-8 left-6 bg-white/90 backdrop-blur-sm p-5 rounded-2xl shadow-xl border border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center">
                  <Users size={20} />
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Parents Notified</p>
                  <p className="text-sm font-semibold text-gray-900">Real-time updates</p>
                </div>
              </div>
            </div>

            {/* Floating Info Card 3 */}
            <div className="absolute top-1/2 right-6 -translate-y-1/2 bg-white/90 backdrop-blur-sm p-5 rounded-2xl shadow-xl border border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center">
                  <CalendarCheck size={20} />
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Attendance Tracked</p>
                  <p className="text-sm font-semibold text-gray-900">Daily monitoring</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;