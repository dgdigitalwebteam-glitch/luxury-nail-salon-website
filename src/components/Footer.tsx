import { Instagram, Facebook, MapPin, Phone, Mail, Clock } from 'lucide-react';
import { useSalon } from '../context/SalonContext';
import { navigate } from '../lib/router';

export function Footer() {
  const { settings, services } = useSalon();
  const year = new Date().getFullYear();

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    navigate(href);
  };

  return (
    <footer className="bg-[#25211F] text-[#FAF7F2] border-t border-[#3A332F]">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
        {/* Brand Column */}
        <div className="space-y-4">
          <a
            href="/"
            onClick={(e) => handleLink(e, '/')}
            className="font-display text-2xl font-semibold tracking-tight text-[#FAF7F2] block"
          >
            {settings.businessName}
          </a>
          <p className="text-sm text-[#E8D8CD]/80 leading-relaxed max-w-xs">
            Luxury nail care, restorative natural-nail rituals, and bespoke nail artistry tailored
            around calm hospitality.
          </p>
          <div className="flex items-center gap-3 pt-2">
            {settings.instagramUrl ? (
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="w-10 h-10 rounded-lg border border-[#E8D8CD]/20 flex items-center justify-center text-[#E8D8CD] hover:border-[#C7A77B] hover:text-white transition-colors"
              >
                <Instagram className="w-4 h-4" />
              </a>
            ) : (
              <a
                href="/contact"
                onClick={(e) => handleLink(e, '/contact')}
                aria-label="Add Instagram link in Contact or Admin"
                className="w-10 h-10 rounded-lg border border-[#E8D8CD]/20 flex items-center justify-center text-[#E8D8CD]/70 hover:border-[#C7A77B] hover:text-white transition-colors"
              >
                <Instagram className="w-4 h-4" />
              </a>
            )}
            {settings.facebookUrl ? (
              <a
                href={settings.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="w-10 h-10 rounded-lg border border-[#E8D8CD]/20 flex items-center justify-center text-[#E8D8CD] hover:border-[#C7A77B] hover:text-white transition-colors"
              >
                <Facebook className="w-4 h-4" />
              </a>
            ) : (
              <a
                href="/contact"
                onClick={(e) => handleLink(e, '/contact')}
                aria-label="Add Facebook link in Contact or Admin"
                className="w-10 h-10 rounded-lg border border-[#E8D8CD]/20 flex items-center justify-center text-[#E8D8CD]/70 hover:border-[#C7A77B] hover:text-white transition-colors"
              >
                <Facebook className="w-4 h-4" />
              </a>
            )}
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="font-display text-lg font-medium text-[#C7A77B] mb-4">Studio</h3>
          <ul className="space-y-2.5 text-sm text-[#E8D8CD]/85">
            <li>
              <a href="/" onClick={(e) => handleLink(e, '/')} className="hover:text-white transition-colors">
                Home
              </a>
            </li>
            <li>
              <a href="/about" onClick={(e) => handleLink(e, '/about')} className="hover:text-white transition-colors">
                About Us
              </a>
            </li>
            <li>
              <a href="/gallery" onClick={(e) => handleLink(e, '/gallery')} className="hover:text-white transition-colors">
                Nail Art Gallery
              </a>
            </li>
            <li>
              <a href="/courses" onClick={(e) => handleLink(e, '/courses')} className="hover:text-white transition-colors">
                Nail Courses &amp; Training
              </a>
            </li>
            <li>
              <a href="/testimonials" onClick={(e) => handleLink(e, '/testimonials')} className="hover:text-white transition-colors">
                Client Testimonials
              </a>
            </li>
            <li>
              <a href="/book" onClick={(e) => handleLink(e, '/book')} className="hover:text-white transition-colors">
                Book Appointment
              </a>
            </li>
            <li>
              <a href="/admin" onClick={(e) => handleLink(e, '/admin')} className="hover:text-white transition-colors">
                Admin Studio
              </a>
            </li>
          </ul>
        </div>

        {/* Services */}
        <div>
          <h3 className="font-display text-lg font-medium text-[#C7A77B] mb-4">Treatments</h3>
          <ul className="space-y-2.5 text-sm text-[#E8D8CD]/85">
            {services.slice(0, 6).map((svc) => (
              <li key={svc.id}>
                <a
                  href={`/book?service=${encodeURIComponent(svc.id)}`}
                  onClick={(e) => handleLink(e, `/book?service=${encodeURIComponent(svc.id)}`)}
                  className="hover:text-white transition-colors"
                >
                  {svc.title}
                </a>
              </li>
            ))}
            <li>
              <a href="/pricing" onClick={(e) => handleLink(e, '/pricing')} className="text-[#C7A77B] hover:text-white transition-colors">
                View Full Pricing Menu
              </a>
            </li>
          </ul>
        </div>

        {/* Contact & Hours */}
        <div className="space-y-3">
          <h3 className="font-display text-lg font-medium text-[#C7A77B] mb-4">Visit &amp; Hours</h3>
          <div className="flex items-start gap-2.5 text-sm text-[#E8D8CD]/85">
            <MapPin className="w-4 h-4 mt-0.5 text-[#C7A77B] shrink-0" aria-hidden="true" />
            <span>
              {settings.addressLine}, {settings.location}
            </span>
          </div>
          <div className="flex items-center gap-2.5 text-sm text-[#E8D8CD]/85">
            <Phone className="w-4 h-4 text-[#C7A77B] shrink-0" aria-hidden="true" />
            <a href={`tel:${settings.phone.replace(/[^\d+]/g, '')}`} className="hover:text-white transition-colors">
              {settings.phone}
            </a>
          </div>
          <div className="flex items-center gap-2.5 text-sm text-[#E8D8CD]/85">
            <Mail className="w-4 h-4 text-[#C7A77B] shrink-0" aria-hidden="true" />
            <a href={`mailto:${settings.email}`} className="hover:text-white transition-colors break-all">
              {settings.email}
            </a>
          </div>
          <div className="flex items-start gap-2.5 text-sm text-[#E8D8CD]/85 pt-1">
            <Clock className="w-4 h-4 mt-0.5 text-[#C7A77B] shrink-0" aria-hidden="true" />
            <span>{settings.openingHours}</span>
          </div>
        </div>
      </div>

      {/* Bottom Legal Bar */}
      <div className="border-t border-[#3A332F]">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#E8D8CD]/70">
          <p>
            © {year} {settings.businessName}. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <a
              href="/privacy-policy"
              onClick={(e) => handleLink(e, '/privacy-policy')}
              className="hover:text-white transition-colors"
            >
              Privacy Policy
            </a>
            <a
              href="/terms-and-conditions"
              onClick={(e) => handleLink(e, '/terms-and-conditions')}
              className="hover:text-white transition-colors"
            >
              Terms &amp; Conditions
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
