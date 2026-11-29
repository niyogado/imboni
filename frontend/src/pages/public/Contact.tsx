
import React from 'react';

const ContactPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero */}
      <section className="relative overflow-hidden bg-slate-950 px-6 py-20 text-white">
        <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-blue-600/20 blur-3xl" />
        <div className="absolute -bottom-32 -left-20 h-72 w-72 rounded-full bg-cyan-500/10 blur-3xl" />

        <div className="relative mx-auto max-w-5xl text-center">
          <span className="mb-5 inline-block rounded-full border border-blue-400/30 bg-blue-500/10 px-4 py-2 text-sm font-medium text-blue-300">
            We're here to help
          </span>

          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Get in <span className="text-blue-400">Touch</span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-slate-300">
            Have a question about iMBONi? Need assistance or want to learn
            more about our platform? We'd be happy to hear from you.
          </p>
        </div>
      </section>

      {/* Contact content */}
      <section className="px-6 py-16">
        <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-2">

          {/* Contact information */}
          <div className="flex flex-col justify-center">
            <span className="text-sm font-semibold uppercase tracking-widest text-blue-600">
              Contact information
            </span>

            <h2 className="mt-3 text-3xl font-bold text-slate-900">
              Let's start a conversation
            </h2>

            <p className="mt-4 leading-7 text-gray-600">
              Whether you are a school administrator, staff member, or someone
              interested in iMBONi, use the contact details below to reach us.
            </p>

            <div className="mt-10 space-y-6">
              {/* Email */}
              <a
                href="mailto:hello@imboni.school"
                className="group flex items-center gap-5 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="25"
                    height="25"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="2" y="4" width="20" height="16" rx="2" />
                    <path d="m22 7-10 6L2 7" />
                  </svg>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Email us</p>
                  <p className="font-semibold text-slate-900">
                    hello@imboni.school
                  </p>
                </div>
              </a>

              {/* Phone */}
              <a
                href="tel:+15550000000"
                className="group flex items-center gap-5 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="25"
                    height="25"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2A19.79 19.79 0 0 1 3 5.18 2 2 0 0 1 5 3h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L9 10.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92z" />
                  </svg>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Call us</p>
                  <p className="font-semibold text-slate-900">
                    +1 (555) 000-0000
                  </p>
                </div>
              </a>
            </div>
          </div>

          {/* Message card */}
          <div className="relative overflow-hidden rounded-3xl bg-blue-600 p-8 text-white shadow-xl sm:p-10">
            <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full border-[30px] border-white/10" />
            <div className="absolute -bottom-20 -left-16 h-48 w-48 rounded-full bg-blue-500" />

            <div className="relative">
              <div className="mb-8 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="30"
                  height="30"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8z" />
                </svg>
              </div>

              <h3 className="text-2xl font-bold">
                We'd love to hear from you.
              </h3>

              <p className="mt-4 leading-7 text-blue-100">
                Your questions, suggestions, and feedback help us improve
                iMBONi. Send us an email and tell us how we can assist you.
              </p>

              <a
                href="mailto:hello@imboni.school?subject=iMBONi%20Inquiry"
                className="mt-8 inline-flex w-full items-center justify-center gap-3 rounded-xl bg-white px-6 py-4 font-semibold text-blue-700 transition hover:bg-blue-50 sm:w-auto"
              >
                Send us a message
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="19"
                  height="19"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M7 17 17 7M7 7h10v10" />
                </svg>
              </a>

              <p className="mt-8 text-sm text-blue-100">
                We appreciate your interest in iMBONi.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Closing section */}
      <section className="border-t border-gray-100 bg-white px-6 py-12">
        <div className="mx-auto max-w-5xl text-center">
          <h3 className="text-xl font-bold text-slate-900">
            iMBONi — Supporting better school communication
          </h3>
          <p className="mt-3 text-gray-500">
            Helping schools manage student information and keep families
            informed.
          </p>
        </div>
      </section>
    </div>
  );
};

export default ContactPage;
