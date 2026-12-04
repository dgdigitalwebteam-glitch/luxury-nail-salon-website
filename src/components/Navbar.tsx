import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useSalon } from '../context/SalonContext';
import { navigate, usePathname } from '../lib/router';

const PRIMARY_NAV = [
  { label: 'Services', href: '/services' },
  { label: 'Pricing', href: '/pricing' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'Courses', href: '/courses' },
  { label: 'Contact', href: '/contact' },
];

const MOBILE_EXTRA_NAV = [
  { label: 'Home', href: '/' },
  { label: 'About Us', href: '/about' },
  { label: 'Testimonials', href: '/testimonials' },
  { label: 'Admin Studio', href: '/admin' },
];

export function Navbar() {
  const { settings } = useSalon();
  const { pathname } = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMobileOpen(false);
    navigate(href);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAF7F2]/95 backdrop-blur-md border-b border-[#E8D8CD]">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="/"
          onClick={(e) => handleLink(e, '/')}
          className="font-display text-2xl font-semibold tracking-tight text-[#25211F] whitespace-nowrap shrink-0 truncate max-w-[200px] sm:max-w-[260px]"
        >
          {settings.businessName}
        </a>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-7">
          {PRIMARY_NAV.map((item) => {
            const active = pathname === item.href;
            return (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => handleLink(e, item.href)}
                className={`text-sm font-medium whitespace-nowrap shrink-0 pb-0.5 transition-colors border-b ${
                  active
                    ? 'text-[#7A1F3D] border-[#7A1F3D]'
                    : 'text-[#5C534E] border-transparent hover:text-[#25211F] hover:border-[#C7A77B]'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: 1 Primary CTA + Mobile Menu Toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="/book"
            onClick={(e) => handleLink(e, '/book')}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-[#7A1F3D] text-white text-sm font-medium hover:bg-[#5F162E] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7A1F3D]"
          >
            Book Now
          </a>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#E8D8CD] text-[#25211F] hover:bg-[#F3EDE3] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#FAF7F2] border-t border-[#E8D8CD] px-6 py-5 space-y-4">
          <nav aria-label="Mobile navigation" className="grid grid-cols-2 gap-3">
            {[...MOBILE_EXTRA_NAV.slice(0, 1), ...PRIMARY_NAV, ...MOBILE_EXTRA_NAV.slice(1)].map(
              (item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => handleLink(e, item.href)}
                  className={`py-2.5 px-3 rounded-lg text-sm font-medium transition-colors ${
                    pathname === item.href
                      ? 'bg-[#7A1F3D]/10 text-[#7A1F3D]'
                      : 'text-[#25211F] hover:bg-[#F3EDE3]'
                  }`}
                >
                  {item.label}
                </a>
              ),
            )}
          </nav>
          <a
            href="/book"
            onClick={(e) => handleLink(e, '/book')}
            className="block w-full text-center py-3 px-4 rounded-lg bg-[#7A1F3D] text-white text-sm font-medium hover:bg-[#5F162E] transition-colors"
          >
            Book Your Appointment
          </a>
        </div>
      )}
    </header>
  );
}
