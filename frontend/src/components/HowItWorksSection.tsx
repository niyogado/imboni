import React from 'react';

const steps = [
  {
    number: '01',
    title: 'Register Students',
    description: 'School staff register students and manage their records in the system.',
  },
  {
    number: '02',
    title: 'Update Records',
    description: 'Teachers and authorized staff update academic, attendance, and discipline information.',
  },
  {
    number: '03',
    title: 'Parent Updates',
    description: 'Parents receive updates and monitor their linked children anytime.',
  },
];

const HowItWorksSection: React.FC = () => {
  return (
    <section className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <div className="flex justify-center mb-4">
            <span className="w-8 h-0.5 bg-blue-600 mx-auto" />
          </div>
          <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">How It Works</h2>
          <div className="flex justify-center mb-4">
            <span className="w-8 h-0.5 bg-blue-600 mx-auto" />
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {steps.map((step, index) => (
            <div key={index} className="group relative p-8 rounded-2xl bg-white border border-gray-100 hover:border-blue-200 transition-all">
              <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-lg mb-6 group-hover:scale-110 transition-transform">
                {step.number}
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">{step.title}</h3>
              <p className="text-gray-600 leading-relaxed">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorksSection;