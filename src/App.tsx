import { useEffect, useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { SalonProvider, useSalon } from './context/SalonContext';
import { usePathname } from './lib/router';
import { AboutPage } from './pages/AboutPage';
import { AdminPage } from './pages/AdminPage';
import { BookingPage } from './pages/BookingPage';
import { ContactPage } from './pages/ContactPage';
import { CoursesPage } from './pages/CoursesPage';
import { GalleryPage } from './pages/GalleryPage';
import { HomePage } from './pages/HomePage';
import { NotFoundPage, PrivacyPolicyPage, TermsPage } from './pages/LegalPages';
import { PricingPage } from './pages/PricingPage';
import { ServicesPage } from './pages/ServicesPage';
import { TestimonialsPage } from './pages/TestimonialsPage';

function AppShell() {
  const { pathname } = usePathname();
  const { settings } = useSalon();
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  useEffect(() => {
    const onQuota = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuota);
  }, []);

  useEffect(() => {
    const routeTitles: Record<string, string> = {
      '/': `${settings.businessName} — Luxury Nail Care & Bespoke Artistry`,
      '/about': `About Us — ${settings.businessName}`,
      '/services': `Nail Services — ${settings.businessName}`,
      '/pricing': `Service Pricing — ${settings.businessName}`,
      '/gallery': `Nail Art Gallery — ${settings.businessName}`,
      '/book': `Book Appointment — ${settings.businessName}`,
      '/courses': `Nail Courses & Training — ${settings.businessName}`,
      '/testimonials': `Client Testimonials — ${settings.businessName}`,
      '/contact': `Contact Us — ${settings.businessName}`,
      '/privacy-policy': `Privacy Policy — ${settings.businessName}`,
      '/terms-and-conditions': `Terms & Conditions — ${settings.businessName}`,
      '/admin': `Admin Studio — ${settings.businessName}`,
    };
    document.title = routeTitles[pathname] || `Page Not Found — ${settings.businessName}`;
  }, [pathname, settings.businessName]);

  const renderPage = () => {
    switch (pathname) {
      case '/':
        return <HomePage />;
      case '/about':
        return <AboutPage />;
      case '/services':
        return <ServicesPage />;
      case '/pricing':
        return <PricingPage />;
      case '/gallery':
        return <GalleryPage />;
      case '/book':
        return <BookingPage />;
      case '/courses':
        return <CoursesPage />;
      case '/testimonials':
        return <TestimonialsPage />;
      case '/contact':
        return <ContactPage />;
      case '/privacy-policy':
        return <PrivacyPolicyPage />;
      case '/terms-and-conditions':
        return <TermsPage />;
      case '/admin':
        return <AdminPage />;
      default:
        return <NotFoundPage />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#25211F]">
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}
      <Navbar />
      <main className="flex-1">{renderPage()}</main>
      <Footer />
      {pathname !== '/admin' && <FloatingWhatsApp />}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <SalonProvider>
        <AppShell />
      </SalonProvider>
    </ErrorBoundary>
  );
}
