import React from 'react';
import { Users, MessageSquare, CalendarCheck, ShieldCheck } from 'lucide-react';
import FeatureCard from './FeatureCard';

interface FeaturesSectionProps {
  onSignIn?: () => void;
}

const features = [
  {
    icon: <Users size={20} />,
    title: 'Student Permissions',
    description: 'Manage student movements and authorized permissions with ease.',
  },
  {
    icon: <MessageSquare size={20} />,
    title: 'Parent Notifications',
    description: 'Keep parents informed through WhatsApp, SMS, and in-app notifications.',
  },
  {
    icon: <CalendarCheck size={20} />,
    title: 'Attendance Tracking',
    description: 'Monitor student attendance and approved absences in real time.',
  },
  {
    icon: <ShieldCheck size={20} />,
    title: 'Academic & Discipline Records',
    description: 'Follow academic progress and student conduct records securely.',
  },
];

const FeaturesSection: React.FC<FeaturesSectionProps> = () => {
  return (
    <section className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <div className="flex justify-center mb-4">
            <span className="w-8 h-0.5 bg-blue-600 mx-auto" />
          </div>
          <h2 className="text-3xl lg:text-4xl font-bold text-gray-800 mb-4">Our Key Features</h2>
          <div className="flex justify-center mb-4">
            <span className="w-8 h-0.5 bg-blue-600 mx-auto" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 md:text-black-800 text-black-500 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <FeatureCard
              key={index}
              icon={feature.icon}
              title={feature.title}
              description={feature.description}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;