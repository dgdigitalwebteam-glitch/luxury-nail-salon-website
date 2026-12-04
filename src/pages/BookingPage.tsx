import { Clock, MessageCircle, ShieldCheck } from 'lucide-react';
import { BookingWidget } from '../components/BookingWidget';
import { useSalon } from '../context/SalonContext';
import { buildWhatsAppHref } from '../lib/salonApi';
import { usePathname } from '../lib/router';

export function BookingPage() {
  const { settings } = useSalon();
  const { search } = usePathname();
  const params = new URLSearchParams(search);
  const serviceParam = params.get('service') || undefined;

  const waHref = buildWhatsAppHref(
    settings.whatsapp,
    `Hello ${settings.businessName}, I have a question before booking my appointment.`,
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-16 sm:py-20">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-5 space-y-6">
          <div>
            <p className="text-xs text-[#7A1F3D] font-medium tracking-wider uppercase mb-2">
              Online Reservations
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-medium text-[#25211F]">
              Book Your Appointment
            </h1>
            <p className="text-base text-[#5C534E] mt-3 leading-relaxed">
              Choose your treatment, date, and available studio slot. Your request is saved
              directly to our booking calendar and assigned a confirmation reference.
            </p>
          </div>

          <div className="bg-white border border-[#E8D8CD] rounded-2xl p-6 space-y-4 text-sm text-[#5C534E]">
            <div className="flex items-start gap-3">
              <Clock className="w-4 h-4 text-[#7A1F3D] mt-0.5 shrink-0" />
              <div>
                <p className="font-medium text-[#25211F]">Studio Hours</p>
                <p className="mt-0.5">{settings.openingHours}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-4 h-4 text-[#7A1F3D] mt-0.5 shrink-0" />
              <div>
                <p className="font-medium text-[#25211F]">Booking Etiquette</p>
                <p className="mt-0.5">
                  Please allow 24 hours notice for rescheduling. If you require gel or acrylic
                  soak-off removal, kindly mention it in your additional notes.
                </p>
              </div>
            </div>
            <div className="pt-2 border-t border-[#E8D8CD]">
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm font-medium text-[#7A1F3D] hover:underline"
              >
                <MessageCircle className="w-4 h-4" />
                Ask a Question on WhatsApp
              </a>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <BookingWidget initialServiceId={serviceParam} />
        </div>
      </div>
    </div>
  );
}
