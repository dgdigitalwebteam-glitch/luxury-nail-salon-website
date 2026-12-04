import { useSalon } from '../context/SalonContext';
import { navigate } from '../lib/router';

export function PrivacyPolicyPage() {
  const { settings } = useSalon();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-8 py-16 sm:py-20 space-y-8">
      <div className="border-b border-[#E8D8CD] pb-6">
        <p className="text-xs text-[#7A1F3D] font-medium tracking-wider uppercase mb-2">
          Legal &amp; Privacy
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-medium text-[#25211F]">
          Privacy Policy
        </h1>
        <p className="text-xs text-[#5C534E] mt-2">
          Applies to {settings.businessName} · {settings.location}
        </p>
      </div>

      <div className="space-y-6 text-sm text-[#5C534E] leading-relaxed">
        <section className="space-y-2">
          <h2 className="font-display text-2xl font-medium text-[#25211F]">
            1. Information We Collect
          </h2>
          <p>
            When you book an appointment, register for a training course, or submit an inquiry on{' '}
            {settings.businessName}, we collect the contact details you provide—such as your full
            name, email address, phone number, and treatment preferences—solely to schedule and
            deliver your requested studio services.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-2xl font-medium text-[#25211F]">
            2. Data Storage &amp; Access Control
          </h2>
          <p>
            Appointment records and customer inquiries are stored in secured cloud databases with
            strict access controls so only authorized studio administrators can review client
            reservations. Public visitors cannot access private customer contact information.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-2xl font-medium text-[#25211F]">
            3. Embedded Google Maps &amp; Third-Party Services
          </h2>
          <p>
            Our Contact page embeds interactive Google Maps features subject to the Google Maps /
            Google Earth Additional Terms of Service and the Google Privacy Policy. If you opt to
            message us on WhatsApp or follow external social links, those interactions are governed
            by their respective platforms.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-2xl font-medium text-[#25211F]">
            4. Your Privacy Rights &amp; Contact
          </h2>
          <p>
            You may request access to, correction of, or deletion of your booking or inquiry records
            at any time by contacting us at{' '}
            <a href={`mailto:${settings.email}`} className="text-[#7A1F3D] underline">
              {settings.email}
            </a>
            .
          </p>
        </section>
      </div>
    </div>
  );
}

export function TermsPage() {
  const { settings } = useSalon();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-8 py-16 sm:py-20 space-y-8">
      <div className="border-b border-[#E8D8CD] pb-6">
        <p className="text-xs text-[#7A1F3D] font-medium tracking-wider uppercase mb-2">
          Studio Policies
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-medium text-[#25211F]">
          Terms &amp; Conditions
        </h1>
        <p className="text-xs text-[#5C534E] mt-2">
          Applies to {settings.businessName} · {settings.location}
        </p>
      </div>

      <div className="space-y-6 text-sm text-[#5C534E] leading-relaxed">
        <section className="space-y-2">
          <h2 className="font-display text-2xl font-medium text-[#25211F]">
            1. Appointments &amp; Confirmation
          </h2>
          <p>
            Online appointment requests are logged immediately as <strong>Pending</strong> until
            confirmed by {settings.businessName}. Starting prices reflect base treatments; bespoke
            nail art, removals, or intricate extensions are quoted during consultation.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-2xl font-medium text-[#25211F]">
            2. Rescheduling &amp; Cancellations
          </h2>
          <p>
            Please notify our studio at least 24 hours ahead if you need to reschedule or cancel so
            we may release your reserved studio slot to another guest.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-2xl font-medium text-[#25211F]">
            3. Nail Health &amp; Service Safety
          </h2>
          <p>
            Kindly disclose any nail sensitivities, allergies, or medical conditions prior to your
            service. For your safety, our artists reserve the right to adapt or decline enhancements
            if an active nail infection or contraindication is observed.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-2xl font-medium text-[#25211F]">
            4. Training Courses &amp; Intellectual Property
          </h2>
          <p>
            Course registration requests are subject to cohort availability and prerequisite checks.
            All studio photography, educational materials, and brand assets remain the property of{' '}
            {settings.businessName}.
          </p>
        </section>
      </div>
    </div>
  );
}

export function NotFoundPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-8 py-28 text-center space-y-6">
      <p className="text-xs text-[#7A1F3D] font-medium tracking-wider uppercase">404 · Not Found</p>
      <h1 className="font-display text-5xl font-medium text-[#25211F]">
        Page Not Found
      </h1>
      <p className="text-base text-[#5C534E] leading-relaxed">
        The studio page you requested could not be found. Return to our homepage or reserve an
        appointment online.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            navigate('/');
          }}
          className="px-6 py-3 rounded-lg bg-[#7A1F3D] text-white text-sm font-medium hover:bg-[#5F162E] transition-colors"
        >
          Return Home
        </a>
        <a
          href="/book"
          onClick={(e) => {
            e.preventDefault();
            navigate('/book');
          }}
          className="px-6 py-3 rounded-lg border border-[#E8D8CD] bg-white text-[#25211F] text-sm font-medium hover:bg-[#F3EDE3] transition-colors"
        >
          Book Appointment
        </a>
      </div>
    </div>
  );
}
