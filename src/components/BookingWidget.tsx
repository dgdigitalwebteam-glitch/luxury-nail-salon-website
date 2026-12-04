import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Clock, Mail, MessageCircle, AlertCircle, Calendar } from 'lucide-react';
import { useSalon } from '../context/SalonContext';
import {
  CreateBookingResult,
  createAppointmentBooking,
  fetchBookedSlotsForDate,
} from '../lib/salonApi';
import { STUDIO_TIME_SLOTS } from '../types/salon';

interface BookingWidgetProps {
  initialServiceId?: string;
  compact?: boolean;
}

function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function BookingWidget({ initialServiceId, compact = false }: BookingWidgetProps) {
  const { services, settings, catalogSeeded } = useSalon();
  const activeServices = useMemo(() => services.filter((s) => s.active), [services]);

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [serviceId, setServiceId] = useState(
    initialServiceId || activeServices[0]?.id || '',
  );
  const [preferredDate, setPreferredDate] = useState(getTodayDateString());
  const [preferredTime, setPreferredTime] = useState('');
  const [designPreferences, setDesignPreferences] = useState('');
  const [notes, setNotes] = useState('');

  const [takenTimes, setTakenTimes] = useState<string[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<CreateBookingResult | null>(null);

  useEffect(() => {
    if (initialServiceId && activeServices.some((s) => s.id === initialServiceId)) {
      setServiceId(initialServiceId);
    } else if (!serviceId && activeServices[0]) {
      setServiceId(activeServices[0].id);
    }
  }, [initialServiceId, activeServices, serviceId]);

  useEffect(() => {
    if (!preferredDate) return;
    let cancelled = false;
    setLoadingSlots(true);
    fetchBookedSlotsForDate(preferredDate)
      .then((slots) => {
        if (!cancelled) {
          const unavailable = slots.map((s) => s.time);
          setTakenTimes(unavailable);
          setPreferredTime((prev) => (unavailable.includes(prev) ? '' : prev));
        }
      })
      .catch(() => {
        if (!cancelled) setTakenTimes([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingSlots(false);
      });
    return () => {
      cancelled = true;
    };
  }, [preferredDate]);

  const selectedService = useMemo(
    () => activeServices.find((s) => s.id === serviceId) || activeServices[0],
    [activeServices, serviceId],
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!customerName.trim() || customerName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!phone.trim() || phone.trim().length < 6) {
      setError('Please enter a valid contact phone number.');
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!selectedService) {
      setError('Please select a treatment.');
      return;
    }
    if (!preferredDate) {
      setError('Please choose a preferred date.');
      return;
    }
    if (!preferredTime) {
      setError('Please select an available appointment time slot.');
      return;
    }
    if (takenTimes.includes(preferredTime)) {
      setError('That time slot is already reserved. Please select another time.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await createAppointmentBooking({
        customerName,
        phone,
        email,
        service: selectedService,
        preferredDate,
        preferredTime,
        designPreferences,
        notes,
        settings,
      });
      setConfirmation(result);
      setTakenTimes((prev) => [...prev, preferredTime]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'We could not complete your reservation right now. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmation) {
    const mailtoHref = `mailto:${encodeURIComponent(settings.email)}?subject=${encodeURIComponent(
      `Booking Confirmation Request — ${confirmation.referenceNumber}`,
    )}&body=${encodeURIComponent(
      `Hello ${settings.businessName},\n\nReference: ${confirmation.referenceNumber}\nName: ${customerName}\nTreatment: ${selectedService?.title ?? ''}\nDate & Time: ${preferredDate} at ${preferredTime}\n`,
    )}`;

    return (
      <div className="bg-white border border-[#E8D8CD] rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex items-start gap-4">
          <div className="w-11 h-11 rounded-full bg-[#7A1F3D]/10 text-[#7A1F3D] flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs tracking-wider uppercase text-[#7A1F3D] font-medium">
              Appointment Saved · Pending Studio Confirmation
            </p>
            <h3 className="font-display text-2xl sm:text-3xl font-medium text-[#25211F] mt-1">
              Thank you, {customerName}
            </h3>
            <p className="text-sm text-[#5C534E] mt-2 leading-relaxed">
              Your reservation request has been recorded in our studio calendar. Your booking status
              starts as <strong>Pending</strong> and will be marked <strong>Confirmed</strong> once
              reviewed by our team.
            </p>
          </div>
        </div>

        <div className="bg-[#FAF7F2] border border-[#E8D8CD] rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-xs text-[#5C534E] block">Reference Number</span>
            <span className="font-mono font-semibold text-[#7A1F3D] tabular-nums">
              {confirmation.referenceNumber}
            </span>
          </div>
          <div>
            <span className="text-xs text-[#5C534E] block">Treatment</span>
            <span className="font-medium text-[#25211F]">{selectedService?.title}</span>
          </div>
          <div>
            <span className="text-xs text-[#5C534E] block">Date &amp; Time</span>
            <span className="font-medium text-[#25211F] tabular-nums">
              {preferredDate} · {preferredTime}
            </span>
          </div>
          <div>
            <span className="text-xs text-[#5C534E] block">Estimated Starting Price</span>
            <span className="font-medium text-[#25211F] tabular-nums">
              ${selectedService?.startingPrice}
            </span>
          </div>
        </div>

        <div className="text-xs text-[#5C534E]">
          {confirmation.emailStatus === 'sent' ? (
            <p>A confirmation email has been sent to {email}.</p>
          ) : (
            <p>
              Email dispatch is optional for studio setup—you can confirm instantly via WhatsApp or
              email below.
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <a
            href={confirmation.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#7A1F3D] text-white text-sm font-medium hover:bg-[#5F162E] transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            Confirm on WhatsApp
          </a>
          <a
            href={mailtoHref}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[#E8D8CD] bg-white text-[#25211F] text-sm font-medium hover:bg-[#FAF7F2] transition-colors"
          >
            <Mail className="w-4 h-4" />
            Send Email Copy
          </a>
          <button
            type="button"
            onClick={() => {
              setConfirmation(null);
              setPreferredTime('');
              setDesignPreferences('');
              setNotes('');
            }}
            className="px-4 py-2.5 text-sm font-medium text-[#7A1F3D] hover:underline cursor-pointer"
          >
            Book Another Appointment
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white border border-[#E8D8CD] rounded-2xl p-6 sm:p-8 space-y-5"
      noValidate
    >
      {!compact && (
        <div className="border-b border-[#E8D8CD] pb-4">
          <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#25211F]">
            Reserve Your Studio Time
          </h2>
          <p className="text-sm text-[#5C534E] mt-1">
            Select your treatment and preferred slot. Unavailable times are automatically locked.
          </p>
        </div>
      )}

      {!catalogSeeded && (
        <div className="rounded-xl border border-[#C7A77B]/60 bg-[#FAF7F2] p-3.5 text-xs text-[#5C534E] flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 text-[#7A1F3D] shrink-0 mt-0.5" />
          <span>
            Studio Notice: The business owner must sign in to the Admin Studio once to publish the
            live service catalog before online bookings can be accepted.
          </span>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-[#7A1F3D]/30 bg-[#7A1F3D]/5 p-3.5 text-sm text-[#7A1F3D] flex items-start gap-2.5"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="bk-name" className="block text-xs font-medium text-[#25211F] mb-1.5">
            Customer Full Name *
          </label>
          <input
            id="bk-name"
            type="text"
            required
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Your full name"
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D8CD] bg-[#FAF7F2]/50 text-sm text-[#25211F] focus:outline-none focus:border-[#7A1F3D]"
          />
        </div>

        <div>
          <label htmlFor="bk-phone" className="block text-xs font-medium text-[#25211F] mb-1.5">
            Phone Number *
          </label>
          <input
            id="bk-phone"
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
          <label htmlFor="bk-email" className="block text-xs font-medium text-[#25211F] mb-1.5">
            Email Address *
          </label>
          <input
            id="bk-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D8CD] bg-[#FAF7F2]/50 text-sm text-[#25211F] focus:outline-none focus:border-[#7A1F3D]"
          />
        </div>

        <div>
          <label htmlFor="bk-service" className="block text-xs font-medium text-[#25211F] mb-1.5">
            Select Service *
          </label>
          <select
            id="bk-service"
            value={serviceId}
            onChange={(e) => setServiceId(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D8CD] bg-[#FAF7F2]/50 text-sm text-[#25211F] focus:outline-none focus:border-[#7A1F3D]"
          >
            {activeServices.map((svc) => (
              <option key={svc.id} value={svc.id}>
                {svc.title} — ${svc.startingPrice} ({svc.durationMinutes} min)
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="bk-date" className="block text-xs font-medium text-[#25211F] mb-1.5">
            Preferred Date *
          </label>
          <div className="relative">
            <Calendar className="w-4 h-4 text-[#5C534E] absolute left-3.5 top-3 pointer-events-none" />
            <input
              id="bk-date"
              type="date"
              required
              min={getTodayDateString()}
              value={preferredDate}
              onChange={(e) => setPreferredDate(e.target.value)}
              className="w-full pl-10 pr-3.5 py-2.5 rounded-lg border border-[#E8D8CD] bg-[#FAF7F2]/50 text-sm text-[#25211F] focus:outline-none focus:border-[#7A1F3D] tabular-nums"
            />
          </div>
        </div>

        <div>
          <span className="block text-xs font-medium text-[#25211F] mb-1.5">
            Preferred Time * {loadingSlots ? '(Checking availability...)' : ''}
          </span>
          <div className="grid grid-cols-3 gap-2">
            {STUDIO_TIME_SLOTS.map((slot) => {
              const isTaken = takenTimes.includes(slot.value);
              const isSelected = preferredTime === slot.value;
              return (
                <button
                  key={slot.value}
                  type="button"
                  disabled={isTaken || loadingSlots}
                  onClick={() => setPreferredTime(slot.value)}
                  className={`py-2 px-2 rounded-lg text-xs font-medium border transition-colors tabular-nums cursor-pointer disabled:cursor-not-allowed ${
                    isTaken
                      ? 'bg-[#F3EDE3] border-[#E8D8CD] text-[#5C534E]/50 line-through'
                      : isSelected
                        ? 'bg-[#7A1F3D] border-[#7A1F3D] text-white'
                        : 'bg-white border-[#E8D8CD] text-[#25211F] hover:border-[#7A1F3D]'
                  }`}
                >
                  {slot.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {!compact && (
        <>
          <div>
            <label htmlFor="bk-design" className="block text-xs font-medium text-[#25211F] mb-1.5">
              Nail Design Preferences
            </label>
            <input
              id="bk-design"
              type="text"
              maxLength={300}
              value={designPreferences}
              onChange={(e) => setDesignPreferences(e.target.value)}
              placeholder="e.g., Almond shape, sheer blush base, burgundy micro-French tips"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D8CD] bg-[#FAF7F2]/50 text-sm text-[#25211F] focus:outline-none focus:border-[#7A1F3D]"
            />
          </div>

          <div>
            <label htmlFor="bk-notes" className="block text-xs font-medium text-[#25211F] mb-1.5">
              Additional Notes
            </label>
            <textarea
              id="bk-notes"
              rows={3}
              maxLength={600}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Allergies, soak-off removal needed, or special occasion notes..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D8CD] bg-[#FAF7F2]/50 text-sm text-[#25211F] focus:outline-none focus:border-[#7A1F3D]"
            />
          </div>
        </>
      )}

      {selectedService && (
        <div className="flex items-center justify-between text-xs text-[#5C534E] pt-1 border-t border-[#E8D8CD]">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-[#7A1F3D]" />
            {selectedService.durationMinutes} min treatment
          </span>
          <span className="font-medium text-[#25211F] tabular-nums">
            Starting at ${selectedService.startingPrice}
          </span>
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full py-3 px-6 rounded-lg bg-[#7A1F3D] text-white text-sm font-medium hover:bg-[#5F162E] transition-colors disabled:opacity-60 cursor-pointer"
      >
        {submitting ? 'Reserving Appointment...' : 'Request Appointment'}
      </button>
    </form>
  );
}
