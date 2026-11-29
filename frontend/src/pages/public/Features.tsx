
import React from 'react';

const features = [
  {
    number: '01',
    title: 'Smart Student Management',
    subtitle: 'Everything about your students, organized in one place.',
    description:
      'iMBONi simplifies student registration and management, allowing authorized school administrators and staff to maintain accurate student information. Access student profiles, update records, organize students by class, and monitor their current status from one centralized platform.',
    benefits: [
      'Register and manage student information.',
      'Search and access student profiles quickly.',
      'Update student records whenever necessary.',
      'Monitor active and inactive student status.',
    ],
    image:
      'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=1200&q=85',
    imageAlt: 'Students learning together in a classroom',
    tag: 'Centralized student records',
    reverse: false,
  },
  {
    number: '02',
    title: 'Student Permissions',
    subtitle: 'Keep track of every authorized student movement.',
    description:
      'Managing student movements should be transparent and accountable. iMBONi provides a structured way for authorized school administrators to record and manage student permissions. Whether a student is visiting home, attending a medical appointment, or temporarily away from school, staff can access the relevant permission information.',
    benefits: [
      'Record authorized student permissions.',
      'Document reasons and permission dates.',
      'Help teachers identify authorized absences.',
      'Maintain a clear history of student movements.',
    ],
    image:
      'https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?w=1200&q=85',
    imageAlt: 'Teacher assisting students in a classroom',
    tag: 'Transparent permission management',
    reverse: true,
  },
  {
    number: '03',
    title: 'Attendance Tracking',
    subtitle: 'Understand student attendance and participation.',
    description:
      'Reliable attendance information helps schools identify patterns and maintain accountability. iMBONi helps authorized staff record student attendance and review attendance history. Approved permissions can also be considered before attendance is recorded, helping prevent authorized absences from being incorrectly treated as ordinary absences.',
    benefits: [
      'Record daily student attendance.',
      'Review attendance history.',
      'Identify attendance patterns.',
      'Consider approved permissions when recording attendance.',
    ],
    image:
      'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=1200&q=85',
    imageAlt: 'School classroom with students attending a lesson',
    tag: 'Better attendance accountability',
    reverse: false,
  },
  {
    number: '04',
    title: 'Academic & Discipline Records',
    subtitle: 'Build a clearer picture of student development.',
    description:
      'Student development involves more than examination results. iMBONi brings academic performance and student conduct information into a structured school management environment. Authorized staff can maintain records that help the school understand student progress, recognize challenges, and support better decision-making.',
    benefits: [
      'Maintain academic performance records.',
      'Review student examination results.',
      'Document discipline and conduct records.',
      'Support informed student progress monitoring.',
    ],
    image:
      'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=1200&q=85',
    imageAlt: 'Student studying and writing in a notebook',
    tag: 'Holistic student development',
    reverse: true,
  },
];

const FeaturesPage: React.FC = () => {
  return (
    <main className="bg-white min-h-screen">

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-slate-950 text-white">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute -top-32 -right-20 w-96 h-96 bg-blue-500 rounded-full blur-3xl" />
          <div className="absolute bottom-0 -left-20 w-80 h-80 bg-indigo-500 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-7xl mx-auto px-6 py-24 md:py-32">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-blue-400/30 bg-blue-500/10 text-blue-300 text-sm font-medium mb-7">
              <span className="w-2 h-2 rounded-full bg-blue-400" />
              Discover iMBONi
            </span>

            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight leading-tight">
              Everything your school needs to
              <span className="text-blue-400"> manage better.</span>
            </h1>

            <p className="mt-7 text-lg md:text-xl text-slate-300 leading-relaxed max-w-2xl">
              Discover a smarter way to manage student information,
              monitor attendance, organize permissions, and maintain
              academic and discipline records.
            </p>

            <a
              href="/login"
              className="inline-flex items-center gap-3 mt-9 px-7 py-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold transition-all shadow-lg shadow-blue-900/30"
            >
              Get Started
              <span>→</span>
            </a>
          </div>
        </div>
      </section>

      {/* Features Introduction */}
      <section className="max-w-7xl mx-auto px-6 pt-20 pb-8">
        <div className="max-w-2xl">
          <span className="text-sm font-bold uppercase tracking-widest text-blue-600">
            Powerful capabilities
          </span>

          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mt-4">
            Designed to simplify school management.
          </h2>

          <p className="text-slate-600 leading-relaxed mt-5">
            iMBONi brings essential school management activities
            together, helping authorized school staff maintain
            organized records and make informed decisions.
          </p>
        </div>
      </section>

      {/* Alternating Feature Sections */}
      <section className="max-w-7xl mx-auto px-6 py-12 md:py-16 space-y-24 md:space-y-32">

        {features.map((feature) => (
          <article
            key={feature.number}
            className={`grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-20 items-center ${
              feature.reverse ? 'lg:[&>*:first-child]:order-2' : ''
            }`}
          >
            {/* Feature Image */}
            <div className="relative group">
              <div className="absolute -inset-3 rounded-3xl bg-blue-100/70 rotate-2 transition-transform duration-500 group-hover:rotate-0" />

              <div className="relative overflow-hidden rounded-3xl aspect-[5/4] bg-slate-100 shadow-xl">
                <img
                  src={feature.image}
                  alt={feature.imageAlt}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/50 via-transparent to-transparent" />

                <div className="absolute bottom-5 left-5 right-5">
                  <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/95 backdrop-blur text-slate-800 text-xs sm:text-sm font-semibold shadow-lg">
                    <span className="w-2 h-2 bg-blue-600 rounded-full" />
                    {feature.tag}
                  </span>
                </div>
              </div>

              <div className="absolute -top-5 -right-4 lg:-right-6 w-16 h-16 rounded-2xl bg-blue-600 text-white flex items-center justify-center text-xl font-bold shadow-xl">
                {feature.number}
              </div>
            </div>

            {/* Feature Content */}
            <div className="py-4">
              <span className="text-sm font-bold uppercase tracking-widest text-blue-600">
                Feature {feature.number}
              </span>

              <h2 className="text-3xl md:text-4xl font-bold text-slate-900 leading-tight mt-4">
                {feature.title}
              </h2>

              <h3 className="text-lg font-semibold text-slate-700 mt-4">
                {feature.subtitle}
              </h3>

              <p className="text-slate-600 leading-8 mt-5">
                {feature.description}
              </p>

              <div className="mt-8 space-y-4">
                {feature.benefits.map((benefit) => (
                  <div
                    key={benefit}
                    className="flex items-start gap-3"
                  >
                    <span className="mt-1 w-6 h-6 shrink-0 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-sm font-bold">
                      ✓
                    </span>

                    <p className="text-slate-700 text-sm md:text-base leading-relaxed">
                      {benefit}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </article>
        ))}

      </section>

      {/* Closing CTA */}
      <section className="px-6 py-20">
        <div className="max-w-7xl mx-auto rounded-3xl bg-slate-950 overflow-hidden relative">
          <div className="absolute -right-20 -top-32 w-96 h-96 bg-blue-600/30 blur-3xl rounded-full" />

          <div className="relative text-center max-w-3xl mx-auto px-6 py-16 md:py-20">
            <span className="text-blue-400 font-semibold text-sm uppercase tracking-widest">
              Move forward with iMBONi
            </span>

            <h2 className="text-3xl md:text-4xl font-bold text-white mt-5">
              Make school management more organized.
            </h2>

            <p className="text-slate-300 mt-5 leading-relaxed">
              Bring essential student management activities
              together and create a more organized school environment.
            </p>

            <a
              href="/contact"
              className="inline-flex items-center gap-3 mt-8 px-8 py-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold transition-colors"
            >
              Contact Us
              <span>→</span>
            </a>
          </div>
        </div>
      </section>

    </main>
  );
};

export default FeaturesPage;
