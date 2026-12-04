import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, Check, CheckCircle2, Clock, GraduationCap, MessageCircle } from 'lucide-react';
import { SalonImage } from '../components/SalonImage';
import { useSalon } from '../context/SalonContext';
import { SALON_IMAGES } from '../data/defaults';
import { buildWhatsAppHref, submitCourseRegistration } from '../lib/salonApi';

export function CoursesPage() {
  const { courses, settings, catalogSeeded } = useSalon();
  const activeCourses = useMemo(() => courses.filter((c) => c.active), [courses]);

  const [selectedCourseId, setSelectedCourseId] = useState(activeCourses[0]?.id || '');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [experienceLevel, setExperienceLevel] = useState('Complete Beginner');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!selectedCourseId && activeCourses[0]) {
      setSelectedCourseId(activeCourses[0].id);
    }
  }, [activeCourses, selectedCourseId]);

  const selectedCourse =
    activeCourses.find((c) => c.id === selectedCourseId) || activeCourses[0];

  const handleSelectCourse = (courseId: string) => {
    setSelectedCourseId(courseId);
    setSubmitted(false);
    document.getElementById('course-registration-form')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!fullName.trim() || fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!phone.trim() || phone.trim().length < 6) {
      setError('Please enter your phone number.');
      return;
    }
    if (!selectedCourse) {
      setError('Please select a course.');
      return;
    }

    setSubmitting(true);
    try {
      await submitCourseRegistration({
        fullName,
        email,
        phone,
        courseId: selectedCourse.id,
        courseTitle: selectedCourse.title,
        experienceLevel,
        notes,
      });
      setSubmitted(true);
      setFullName('');
      setEmail('');
      setPhone('');
      setNotes('');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to submit course registration right now. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-16 sm:py-20 space-y-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-center">
          <p className="text-xs text-[#7A1F3D] font-medium tracking-wider uppercase mb-2">
            Nail Training Academy
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-medium text-[#25211F]">
            Professional Nail Courses &amp; Mentorship
          </h1>
          <p className="text-base text-[#5C534E] mt-4 leading-relaxed">
            Small-group hands-on training designed to build safe salon hygiene, structural nail
            architecture, and refined artistry. Active offerings are managed directly by{' '}
            {settings.ownerName}.
          </p>
        </div>
        <div className="lg:col-span-6 grid grid-cols-2 gap-4">
          <div className="rounded-2xl overflow-hidden border border-[#E8D8CD] aspect-[4/3] bg-[#F3EDE3]">
            <SalonImage
              src={SALON_IMAGES.interiorAtelier}
              alt="Sunlit manicure tables for hands-on nail technician training"
              sizes="(max-width: 1024px) 50vw, 25vw"
              className="w-full h-full object-cover"
              priority
            />
          </div>
          <div className="rounded-2xl overflow-hidden border border-[#E8D8CD] aspect-[4/3] bg-[#F3EDE3]">
            <SalonImage
              src={SALON_IMAGES.marbleAcrylic}
              alt="Sculpted marble acrylic and Gel-X training techniques"
              sizes="(max-width: 1024px) 50vw, 25vw"
              className="w-full h-full object-cover"
              priority
            />
          </div>
        </div>
      </div>

      {activeCourses.length === 0 ? (
        <div className="bg-white border border-[#E8D8CD] rounded-2xl p-10 text-center text-sm text-[#5C534E]">
          No training intakes are currently open. Please contact our studio for upcoming dates.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
          {activeCourses.map((course) => {
            const waHref = buildWhatsAppHref(
              settings.whatsapp,
              `Hello ${settings.businessName}, I would like information about the ${course.title}.`,
            );
            return (
              <article
                key={course.id}
                className="bg-white border border-[#E8D8CD] rounded-2xl p-7 flex flex-col justify-between space-y-6"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-4 text-xs text-[#5C534E]">
                    <span>{course.level}</span>
                    <span className="inline-flex items-center gap-1.5 tabular-nums">
                      <Clock className="w-3.5 h-3.5 text-[#7A1F3D]" />
                      {course.duration}
                    </span>
                  </div>

                  <div>
                    <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#25211F]">
                      {course.title}
                    </h2>
                    <p className="text-sm text-[#5C534E] mt-2 leading-relaxed">
                      {course.description}
                    </p>
                  </div>

                  {course.syllabus.length > 0 && (
                    <ul className="space-y-1.5 pt-2 border-t border-[#E8D8CD]">
                      {course.syllabus.map((item, idx) => (
                        <li key={idx} className="text-xs text-[#5C534E] flex items-start gap-2">
                          <Check className="w-3.5 h-3.5 text-[#7A1F3D] mt-0.5 shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="pt-4 border-t border-[#E8D8CD] flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <span className="text-xs text-[#5C534E] block">Tuition</span>
                    <span className="font-display text-2xl font-semibold text-[#7A1F3D] tabular-nums">
                      ${course.price}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#E8D8CD] text-xs font-medium text-[#25211F] hover:bg-[#FAF7F2] transition-colors whitespace-nowrap shrink-0"
                    >
                      <MessageCircle className="w-3.5 h-3.5 text-[#7A1F3D]" />
                      WhatsApp Inquiry
                    </a>
                    <button
                      type="button"
                      onClick={() => handleSelectCourse(course.id)}
                      className="px-5 py-2.5 rounded-lg bg-[#7A1F3D] text-white text-xs font-medium hover:bg-[#5F162E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Register
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Course Registration Form */}
      <section id="course-registration-form" className="max-w-3xl mx-auto">
        <div className="bg-white border border-[#E8D8CD] rounded-2xl p-7 sm:p-10 space-y-6">
          <div className="flex items-start gap-3">
            <GraduationCap className="w-6 h-6 text-[#7A1F3D] shrink-0 mt-1" />
            <div>
              <h2 className="font-display text-3xl font-medium text-[#25211F]">
                Course Registration Request
              </h2>
              <p className="text-sm text-[#5C534E] mt-1">
                Submit your interest and our academy coordinator will reach out with upcoming studio
                dates and kit details.
              </p>
            </div>
          </div>

          {!catalogSeeded && (
            <div className="rounded-xl border border-[#C7A77B]/60 bg-[#FAF7F2] p-3.5 text-xs text-[#5C534E] flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-[#7A1F3D] shrink-0 mt-0.5" />
              <span>
                Studio Notice: Publish the starter catalog in Admin Studio to activate online
                course enrollments.
              </span>
            </div>
          )}

          {submitted ? (
            <div className="bg-[#FAF7F2] border border-[#E8D8CD] rounded-xl p-6 space-y-3">
              <div className="flex items-center gap-2 text-[#7A1F3D] font-medium text-sm">
                <CheckCircle2 className="w-5 h-5" />
                <span>Registration Request Received</span>
              </div>
              <p className="text-sm text-[#5C534E] leading-relaxed">
                Thank you for registering for <strong>{selectedCourse?.title}</strong>. Our studio
                team will contact you shortly with upcoming cohort dates.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="text-xs font-medium text-[#7A1F3D] hover:underline cursor-pointer"
              >
                Submit another inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-[#7A1F3D]/30 bg-[#7A1F3D]/5 p-3.5 text-sm text-[#7A1F3D]"
                >
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="cr-name" className="block text-xs font-medium text-[#25211F] mb-1.5">
                    Full Name *
                  </label>
                  <input
                    id="cr-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D8CD] bg-[#FAF7F2]/50 text-sm text-[#25211F] focus:outline-none focus:border-[#7A1F3D]"
                  />
                </div>
                <div>
                  <label htmlFor="cr-phone" className="block text-xs font-medium text-[#25211F] mb-1.5">
                    Phone / WhatsApp *
                  </label>
                  <input
                    id="cr-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 (555) 000-0000"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D8CD] bg-[#FAF7F2]/50 text-sm text-[#25211F] focus:outline-none focus:border-[#7A1F3D]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="cr-email" className="block text-xs font-medium text-[#25211F] mb-1.5">
                    Email Address *
                  </label>
                  <input
                    id="cr-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D8CD] bg-[#FAF7F2]/50 text-sm text-[#25211F] focus:outline-none focus:border-[#7A1F3D]"
                  />
                </div>
                <div>
                  <label htmlFor="cr-course" className="block text-xs font-medium text-[#25211F] mb-1.5">
                    Select Course *
                  </label>
                  <select
                    id="cr-course"
                    value={selectedCourseId}
                    onChange={(e) => setSelectedCourseId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D8CD] bg-[#FAF7F2]/50 text-sm text-[#25211F] focus:outline-none focus:border-[#7A1F3D]"
                  >
                    {activeCourses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title} — ${c.price}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="cr-exp" className="block text-xs font-medium text-[#25211F] mb-1.5">
                  Current Experience Level
                </label>
                <select
                  id="cr-exp"
                  value={experienceLevel}
                  onChange={(e) => setExperienceLevel(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D8CD] bg-[#FAF7F2]/50 text-sm text-[#25211F] focus:outline-none focus:border-[#7A1F3D]"
                >
                  <option value="Complete Beginner">Complete Beginner</option>
                  <option value="Self-Taught / Hobbyist">Self-Taught / Hobbyist</option>
                  <option value="Licensed Nail Technician">Licensed Nail Technician</option>
                </select>
              </div>

              <div>
                <label htmlFor="cr-notes" className="block text-xs font-medium text-[#25211F] mb-1.5">
                  Questions or Preferred Dates
                </label>
                <textarea
                  id="cr-notes"
                  rows={3}
                  maxLength={600}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Share preferred training dates or questions about starter kits..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D8CD] bg-[#FAF7F2]/50 text-sm text-[#25211F] focus:outline-none focus:border-[#7A1F3D]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting || activeCourses.length === 0}
                className="w-full py-3 px-6 rounded-lg bg-[#7A1F3D] text-white text-sm font-medium hover:bg-[#5F162E] transition-colors disabled:opacity-60 cursor-pointer"
              >
                {submitting ? 'Submitting Registration...' : 'Submit Course Registration'}
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
