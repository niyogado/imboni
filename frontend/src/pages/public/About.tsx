
import React from 'react';

const AboutPage: React.FC = () => {
  const values = [
    {
      number: '01',
      title: 'Simplicity',
      description:
        'We believe school management should be straightforward. iMBONi aims to make essential school activities easier to organize and manage.',
    },
    {
      number: '02',
      title: 'Transparency',
      description:
        'Accurate and accessible records help schools maintain accountability and make informed decisions about student development.',
    },
    {
      number: '03',
      title: 'Responsibility',
      description:
        'We encourage responsible student management through organized records, authorized access, and clear school procedures.',
    },
  ];

  return (
    <main className="bg-white min-h-screen">

      {/* Hero Section */}
      <section className="relative bg-slate-950 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute -top-32 -right-20 w-96 h-96 bg-blue-500 rounded-full blur-3xl" />
          <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-indigo-500 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-7xl mx-auto px-6 py-20 md:py-28 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">

          <div>
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-blue-400/30 bg-blue-500/10 text-blue-300 text-sm font-medium mb-7">
              <span className="w-2 h-2 rounded-full bg-blue-400" />
              Get to know iMBONi
            </span>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight tracking-tight">
              Building a more
              <span className="text-blue-400"> organized</span> school
              environment.
            </h1>

            <p className="mt-7 text-lg text-slate-300 leading-relaxed max-w-xl">
              iMBONi is designed to help schools manage student
              information, improve record organization, and support
              better communication between schools and families.
            </p>

            <a
              href="/features"
              className="inline-flex items-center gap-3 mt-9 px-7 py-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold transition-all"
            >
              Explore Our Features
              <span>→</span>
            </a>
          </div>

          <div className="relative">
            <div className="absolute -inset-3 rounded-3xl bg-blue-500/20 rotate-2" />

            <div className="relative overflow-hidden rounded-3xl shadow-2xl aspect-[5/4]">
              <img
                src="https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1400&q=85"
                alt="Students celebrating their education"
                className="w-full h-full object-cover"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/50 to-transparent" />

              <div className="absolute bottom-6 left-6 right-6">
                <p className="text-white text-xl font-semibold">
                  Better organization. Better school management.
                </p>
                <p className="text-slate-200 text-sm mt-2">
                  Supporting a more structured learning environment.
                </p>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Our Story */}
      <section className="max-w-7xl mx-auto px-6 py-20 md:py-28">

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">

          <div className="relative">
            <div className="overflow-hidden rounded-3xl aspect-[5/4] shadow-lg">
              <img
                src="https://images.unsplash.com/photo-1509062522246-3755977927d7?w=1200&q=85"
                alt="Teacher helping students in a classroom"
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="absolute -bottom-5 -right-4 md:-right-6 bg-blue-600 text-white rounded-2xl p-5 md:p-6 shadow-xl max-w-[220px]">
              <p className="text-2xl font-bold">iMBONi</p>
              <p className="text-sm text-blue-100 mt-1">
                A smarter approach to school management.
              </p>
            </div>
          </div>

          <div className="pt-6 lg:pt-0">
            <span className="text-sm font-bold uppercase tracking-widest text-blue-600">
              Our Story
            </span>

            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mt-4 leading-tight">
              Why we believe school information should be better organized.
            </h2>

            <div className="space-y-5 mt-7 text-slate-600 leading-8">
              <p>
                Managing a school involves many responsibilities,
                from maintaining student records and monitoring
                attendance to organizing permissions and following
                academic progress.
              </p>

              <p>
                When important information is scattered across
                different records and processes, managing these
                responsibilities can become difficult.
              </p>

              <p>
                iMBONi aims to bring essential student management
                activities into one organized digital environment,
                helping authorized school staff access and maintain
                the information they need.
              </p>
            </div>
          </div>

        </div>
      </section>

      {/* Our Mission */}
      <section className="bg-slate-50 py-20 md:py-24">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">

          <div>
            <span className="text-sm font-bold uppercase tracking-widest text-blue-600">
              Our Mission
            </span>

            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mt-4">
              Making student management more structured and accessible.
            </h2>

            <p className="text-slate-600 leading-8 mt-6">
              Our mission is to provide schools with a practical
              digital platform for organizing student information,
              supporting administrative processes, and improving
              visibility into student development.
            </p>

            <p className="text-slate-600 leading-8 mt-4">
              Through responsible information management and
              accessible tools, iMBONi seeks to support schools
              in creating a more organized and accountable
              educational environment.
            </p>
          </div>

          <div className="overflow-hidden rounded-3xl shadow-lg aspect-[5/4]">
            <img
              src="https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?w=1200&q=85"
              alt="Students collaborating and learning"
              loading="lazy"
              className="w-full h-full object-cover"
            />
          </div>

        </div>
      </section>

      {/* Our Values */}
      <section className="max-w-7xl mx-auto px-6 py-20 md:py-28">

        <div className="max-w-2xl mb-12">
          <span className="text-sm font-bold uppercase tracking-widest text-blue-600">
            What guides us
          </span>

          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mt-4">
            The principles behind iMBONi.
          </h2>

          <p className="text-slate-600 leading-relaxed mt-5">
            We focus on practical principles that support better
            school administration and responsible student information
            management.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {values.map((value) => (
            <article
              key={value.number}
              className="p-8 rounded-3xl border border-slate-200 bg-white hover:border-blue-200 hover:shadow-lg transition-all duration-300"
            >
              <span className="text-4xl font-bold text-blue-100">
                {value.number}
              </span>

              <h3 className="text-xl font-bold text-slate-900 mt-6">
                {value.title}
              </h3>

              <p className="text-slate-600 leading-7 mt-4 text-sm">
                {value.description}
              </p>
            </article>
          ))}
        </div>

      </section>

      {/* Our Vision */}
      <section className="max-w-7xl mx-auto px-6 pb-20 md:pb-28">

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">

          <div className="overflow-hidden rounded-3xl aspect-[5/4] shadow-lg">
            <img
              src="https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=1200&q=85"
              alt="Teacher and students in a learning environment"
              loading="lazy"
              className="w-full h-full object-cover"
            />
          </div>

          <div>
            <span className="text-sm font-bold uppercase tracking-widest text-blue-600">
              Our Vision
            </span>

            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mt-4 leading-tight">
              A future where school management is more connected.
            </h2>

            <p className="text-slate-600 leading-8 mt-6">
              We envision an educational environment where
              important student information is organized,
              administrative processes are easier to manage,
              and schools can make better-informed decisions.
            </p>

            <p className="text-slate-600 leading-8 mt-4">
              iMBONi aims to grow into a reliable platform that
              supports schools, staff, parents, and students
              through better information management.
            </p>

          </div>

        </div>
      </section>

      {/* Closing CTA */}
      <section className="px-6 pb-20">
        <div className="max-w-7xl mx-auto bg-slate-950 rounded-3xl relative overflow-hidden">

          <div className="absolute -right-20 -top-32 w-96 h-96 rounded-full bg-blue-600/30 blur-3xl" />

          <div className="relative max-w-3xl mx-auto text-center px-6 py-16 md:py-20">

            <span className="text-blue-400 text-sm font-semibold uppercase tracking-widest">
              Discover iMBONi
            </span>

            <h2 className="text-3xl md:text-4xl font-bold text-white mt-5">
              Let's build a more organized school experience.
            </h2>

            <p className="text-slate-300 leading-relaxed mt-5">
              Discover how iMBONi can help organize essential
              student management activities.
            </p>

            <a
              href="/features"
              className="inline-flex items-center gap-3 mt-8 px-8 py-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold transition-colors"
            >
              Explore Features
              <span>→</span>
            </a>

          </div>
        </div>
      </section>

    </main>
  );
};

export default AboutPage;
