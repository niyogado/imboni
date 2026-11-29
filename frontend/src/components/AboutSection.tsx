import React from 'react';

const AboutSection: React.FC = () => {
  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div className="space-y-8">
            <div className="flex justify-center mb-4">
              <span className="w-8 h-0.5 bg-blue-600 mx-auto" />
            </div>
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900">About iMBONi</h2>
            <p className="text-lg text-gray-600 leading-relaxed">
              iMBONi is designed to improve communication between schools and parents,
              bridging the gap between home and the classroom. Our platform empowers
              schools to share real-time updates on academic performance, attendance,
              conduct, and student permissions — all in one secure, easy-to-use system.
            </p>
            <p className="text-lg text-gray-600 leading-relaxed">
              Parents stay informed and engaged with their children's education, while
              school staff can efficiently manage student records and communications.
              Together, we build stronger school communities.
            </p>
          </div>

          <div className="relative">
            <div className="absolute inset-0 bg-blue-50 rounded-2xl blur opacity-40" />
            <div className="relative rounded-2xl overflow-hidden border border-gray-100 shadow-xl">
              <img
                src="https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=600&q=80"
                alt="Students studying together in classroom"
                className="w-full h-64 lg:h-80 object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;