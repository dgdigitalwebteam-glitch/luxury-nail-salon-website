import { MessageCircle } from 'lucide-react';
import { useSalon } from '../context/SalonContext';
import { buildWhatsAppHref } from '../lib/salonApi';

export function FloatingWhatsApp() {
  const { settings } = useSalon();
  const href = buildWhatsAppHref(
    settings.whatsapp,
    `Hello ${settings.businessName}, I would like to inquire about a nail appointment.`,
  );

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Message studio on WhatsApp"
      title="Chat on WhatsApp"
      className="fixed bottom-5 right-5 z-40 w-12 h-12 rounded-full bg-[#7A1F3D] text-white shadow-lg hover:bg-[#5F162E] transition-transform hover:scale-105 flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7A1F3D]"
    >
      <MessageCircle className="w-5 h-5" aria-hidden="true" />
    </a>
  );
}
