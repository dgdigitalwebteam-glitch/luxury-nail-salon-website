import { useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
} from '@vis.gl/react-google-maps';
import {
  CheckCircle2,
  Clock,
  Facebook,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { SalonImage } from '../components/SalonImage';
import { useSalon } from '../context/SalonContext';
import { SALON_IMAGES } from '../data/defaults';
import { buildWhatsAppHref, submitContactInquiry } from '../lib/salonApi';

const MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

function StudioLocationPin({
  lat,
  lng,
  businessName,
  addressLine,
  location,
}: {
  lat: number;
  lng: number;
  businessName: string;
  addressLine: string;
  location: string;
}) {
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [infoOpen, setInfoOpen] = useState(false);

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={{ lat, lng }}
        onClick={() => setInfoOpen(true)}
        title={businessName}
      >
        <Pin background="#7A1F3D" borderColor="#5F162E" glyphColor="#FAF7F2" />
      </AdvancedMarker>
      {infoOpen && marker && (
        <InfoWindow anchor={marker} onCloseClick={() => setInfoOpen(false)} maxWidth={240}>
          <div className="p-1 text-[#25211F]">
            <p className="font-semibold text-sm">{businessName}</p>
            <p className="text-xs text-[#5C534E] mt-1">
              {addressLine}, {location}
            </p>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

export function ContactPage() {
  const { settings } = useSalon();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const waHref = buildWhatsAppHref(
    settings.whatsapp,
    `Hello ${settings.businessName}, I would like to connect with the studio.`,
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim() || name.trim().length < 2) {
      setError('Please enter your name.');
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!subject.trim() || subject.trim().length < 2) {
      setError('Please enter a subject.');
      return;
    }
    if (!message.trim() || message.trim().length < 5) {
      setError('Please enter your message.');
      return;
    }

    setSubmitting(true);
    try {
      await submitContactInquiry({ name, email, phone, subject, message });
      setSent(true);
      setName('');
      setEmail('');
      setPhone('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to send your inquiry right now. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-16 sm:py-20 space-y-14">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6">
          <p className="text-xs text-[#7A1F3D] font-medium tracking-wider uppercase mb-2">
            Visit &amp; Connect
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-medium text-[#25211F]">
            Contact Us
          </h1>
          <p className="text-base text-[#5C534E] mt-3 leading-relaxed">
            Reach out for bridal group bookings, custom design consultations, training inquiries, or
            directions to our studio reception.
          </p>
        </div>

        <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-[#E8D8CD] aspect-[16/9] bg-[#F3EDE3]">
          <SalonImage
            src={SALON_IMAGES.interiorPedicureLounge}
            alt="Luxury salon reception desk, pedicure lounge, and nail polish display shelves"
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="w-full h-full object-cover"
            priority
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Studio Details + Google Map */}
        <div className="lg:col-span-6 space-y-6">
          <div className="bg-white border border-[#E8D8CD] rounded-2xl p-7 space-y-5 text-sm">
            <div className="flex items-start gap-3.5">
              <MapPin className="w-5 h-5 text-[#7A1F3D] mt-0.5 shrink-0" />
              <div>
                <p className="font-medium text-[#25211F]">Studio Address</p>
                <p className="text-[#5C534E] mt-0.5">
                  {settings.addressLine}, {settings.location}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <Phone className="w-5 h-5 text-[#7A1F3D] mt-0.5 shrink-0" />
              <div>
                <p className="font-medium text-[#25211F]">Telephone</p>
                <a
                  href={`tel:${settings.phone.replace(/[^\d+]/g, '')}`}
                  className="text-[#7A1F3D] hover:underline mt-0.5 inline-block"
                >
                  {settings.phone}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <MessageCircle className="w-5 h-5 text-[#7A1F3D] mt-0.5 shrink-0" />
              <div>
                <p className="font-medium text-[#25211F]">WhatsApp Concierge</p>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#7A1F3D] hover:underline mt-0.5 inline-block"
                >
                  Message {settings.whatsapp}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <Mail className="w-5 h-5 text-[#7A1F3D] mt-0.5 shrink-0" />
              <div>
                <p className="font-medium text-[#25211F]">Email</p>
                <a
                  href={`mailto:${settings.email}`}
                  className="text-[#7A1F3D] hover:underline mt-0.5 inline-block break-all"
                >
                  {settings.email}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <Clock className="w-5 h-5 text-[#7A1F3D] mt-0.5 shrink-0" />
              <div>
                <p className="font-medium text-[#25211F]">Opening Hours</p>
                <p className="text-[#5C534E] mt-0.5">{settings.openingHours}</p>
              </div>
            </div>

            {(settings.instagramUrl || settings.facebookUrl) && (
              <div className="pt-3 border-t border-[#E8D8CD] flex flex-wrap items-center gap-4">
                {settings.instagramUrl && (
                  <a
                    href={settings.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-xs font-medium text-[#25211F] hover:text-[#7A1F3D]"
                  >
                    <Instagram className="w-4 h-4 text-[#7A1F3D]" />
                    Instagram
                  </a>
                )}
                {settings.facebookUrl && (
                  <a
                    href={settings.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-xs font-medium text-[#25211F] hover:text-[#7A1F3D]"
                  >
                    <Facebook className="w-4 h-4 text-[#7A1F3D]" />
                    Facebook
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Google Maps Platform Map */}
          <div className="bg-white border border-[#E8D8CD] rounded-2xl overflow-hidden">
            <div className="h-[360px] w-full">
              {MAPS_API_KEY ? (
                <APIProvider apiKey={MAPS_API_KEY} libraries={['marker']}>
                  <GoogleMap
                    key={`${settings.mapLat},${settings.mapLng}`}
                    mapId="DEMO_MAP_ID"
                    defaultCenter={{ lat: settings.mapLat, lng: settings.mapLng }}
                    defaultZoom={14}
                    gestureHandling="cooperative"
                    internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                  >
                    <StudioLocationPin
                      lat={settings.mapLat}
                      lng={settings.mapLng}
                      businessName={settings.businessName}
                      addressLine={settings.addressLine}
                      location={settings.location}
                    />
                  </GoogleMap>
                </APIProvider>
              ) : (
                <div className="h-full w-full flex flex-col items-center justify-center bg-[#F3EDE3] p-6 text-center text-sm text-[#5C534E]">
                  <MapPin className="w-6 h-6 text-[#7A1F3D] mb-2" />
                  <p className="font-medium text-[#25211F]">{settings.businessName}</p>
                  <p className="mt-1">
                    {settings.addressLine}, {settings.location}
                  </p>
                </div>
              )}
            </div>
            <div className="px-5 py-3 border-t border-[#E8D8CD] text-xs text-[#5C534E] flex items-center justify-between">
              <span>Studio coordinates editable in Admin Studio</span>
              <span className="tabular-nums font-mono">
                {settings.mapLat.toFixed(4)}, {settings.mapLng.toFixed(4)}
              </span>
            </div>
          </div>
        </div>

        {/* Inquiry Form */}
        <div className="lg:col-span-6">
          <div className="bg-white border border-[#E8D8CD] rounded-2xl p-7 sm:p-9 space-y-6">
            <div>
              <h2 className="font-display text-3xl font-medium text-[#25211F]">
                Send an Inquiry
              </h2>
              <p className="text-sm text-[#5C534E] mt-1">
                Messages go directly to our studio inbox in Admin Studio.
              </p>
            </div>

            {sent ? (
              <div className="bg-[#FAF7F2] border border-[#E8D8CD] rounded-xl p-6 space-y-3">
                <div className="flex items-center gap-2 text-[#7A1F3D] font-medium text-sm">
                  <CheckCircle2 className="w-5 h-5" />
                  <span>Message Received</span>
                </div>
                <p className="text-sm text-[#5C534E]">
                  Thank you for reaching out. Our studio team will reply to you shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setSent(false)}
                  className="text-xs font-medium text-[#7A1F3D] hover:underline cursor-pointer"
                >
                  Send another message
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
                    <label htmlFor="in-name" className="block text-xs font-medium text-[#25211F] mb-1.5">
                      Your Name *
                    </label>
                    <input
                      id="in-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Full name"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D8CD] bg-[#FAF7F2]/50 text-sm text-[#25211F] focus:outline-none focus:border-[#7A1F3D]"
                    />
                  </div>
                  <div>
                    <label htmlFor="in-phone" className="block text-xs font-medium text-[#25211F] mb-1.5">
                      Phone Number
                    </label>
                    <input
                      id="in-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Optional"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D8CD] bg-[#FAF7F2]/50 text-sm text-[#25211F] focus:outline-none focus:border-[#7A1F3D]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="in-email" className="block text-xs font-medium text-[#25211F] mb-1.5">
                    Email Address *
                  </label>
                  <input
                    id="in-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D8CD] bg-[#FAF7F2]/50 text-sm text-[#25211F] focus:outline-none focus:border-[#7A1F3D]"
                  />
                </div>

                <div>
                  <label htmlFor="in-subject" className="block text-xs font-medium text-[#25211F] mb-1.5">
                    Subject *
                  </label>
                  <input
                    id="in-subject"
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Bridal booking, group event, or general question"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D8CD] bg-[#FAF7F2]/50 text-sm text-[#25211F] focus:outline-none focus:border-[#7A1F3D]"
                  />
                </div>

                <div>
                  <label htmlFor="in-message" className="block text-xs font-medium text-[#25211F] mb-1.5">
                    Message *
                  </label>
                  <textarea
                    id="in-message"
                    rows={4}
                    required
                    maxLength={1000}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="How can our nail studio assist you?"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E8D8CD] bg-[#FAF7F2]/50 text-sm text-[#25211F] focus:outline-none focus:border-[#7A1F3D]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 px-6 rounded-lg bg-[#7A1F3D] text-white text-sm font-medium hover:bg-[#5F162E] transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? 'Sending Message...' : 'Send Message'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
