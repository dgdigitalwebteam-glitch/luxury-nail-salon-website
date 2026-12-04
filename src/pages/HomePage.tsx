import { motion } from 'motion/react';
import { ArrowRight, Calendar, Instagram, ShieldCheck, Sparkles } from 'lucide-react';
import { BookingWidget } from '../components/BookingWidget';
import { SalonImage } from '../components/SalonImage';
import { useSalon } from '../context/SalonContext';
import { SALON_IMAGES } from '../data/defaults';
import { navigate } from '../lib/router';

export function HomePage() {
  const { settings, services, gallery, testimonials } = useSalon();
  const featuredServices = services.filter((s) => s.active && s.featured).slice(0, 6);
  const previewGallery = gallery.slice(0, 6);
  const previewTestimonials = testimonials.filter((t) => t.published).slice(0, 3);

  return (
    <div>
      {/* Hero Section — Large Beauty Photography Split */}
      <section className="relative bg-[#FAF7F2] border-b border-[#E8D8CD]">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            {/* Editorial Copy Column */}
            <div className="lg:col-span-5 flex flex-col justify-center space-y-6">
              <div className="flex items-center gap-2 text-xs text-[#7A1F3D] font-medium tracking-wider uppercase">
                <span>{settings.businessName}</span>
                <span aria-hidden="true">·</span>
                <span>{settings.location}</span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-medium text-[#25211F] leading-[1.06] tracking-tight">
                {settings.heroHeadline}
              </h1>

              <p className="text-base sm:text-lg text-[#5C534E] leading-relaxed max-w-xl">
                {settings.heroSubheading}
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <a
                  href="/book"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/book');
                  }}
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-lg bg-[#7A1F3D] text-white text-sm font-medium hover:bg-[#5F162E] transition-colors whitespace-nowrap shrink-0"
                >
                  Book Your Appointment
                  <ArrowRight className="w-4 h-4" />
                </a>
                <a
                  href="/services"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/services');
                  }}
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-lg border border-[#25211F]/25 text-[#25211F] text-sm font-medium hover:bg-[#F3EDE3] transition-colors whitespace-nowrap shrink-0"
                >
                  Explore Our Services
                </a>
              </div>

              {/* Verified Studio Standards Strip */}
              <div className="pt-6 border-t border-[#E8D8CD] grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-[#5C534E]">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#7A1F3D] shrink-0" aria-hidden="true" />
                  <span>Autoclave Tool Sterilization</span>
                </div>
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#7A1F3D] shrink-0" aria-hidden="true" />
                  <span>HEMA-Conscious Gel Formulas</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[#7A1F3D] shrink-0" aria-hidden="true" />
                  <span>Private 1-on-1 Studio Sessions</span>
                </div>
              </div>
            </div>

            {/* Hero Beauty Photography + Floating Quick Booking Card */}
            <div className="lg:col-span-7 relative flex flex-col">
              <div className="relative rounded-2xl overflow-hidden border border-[#E8D8CD] bg-[#F3EDE3] aspect-[4/3] sm:aspect-[16/10] lg:aspect-auto lg:min-h-[540px] lg:h-full">
                <SalonImage
                  src={SALON_IMAGES.heroBlush}
                  alt="Close-up luxury editorial manicure with sheer nude-pink gel almond nails and fine gold line art"
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  className="w-full h-full object-cover object-center"
                  priority
                />
                <div className="hidden sm:block absolute bottom-5 left-5 right-5 bg-[#FAF7F2]/95 backdrop-blur-md border border-[#E8D8CD] rounded-xl p-5 shadow-sm">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs text-[#7A1F3D] font-medium">Studio Reservations</p>
                      <p className="font-display text-xl text-[#25211F] mt-0.5">
                        Reserve your manicure, Gel-X, or spa pedicure
                      </p>
                      <p className="text-xs text-[#5C534E] mt-1">{settings.openingHours}</p>
                    </div>
                    <a
                      href="/book"
                      onClick={(e) => {
                        e.preventDefault();
                        navigate('/book');
                      }}
                      className="px-5 py-2.5 rounded-lg bg-[#7A1F3D] text-white text-xs font-medium hover:bg-[#5F162E] transition-colors whitespace-nowrap shrink-0"
                    >
                      Book Now
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Services Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 py-20">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12"
        >
          <div>
            <p className="text-xs text-[#7A1F3D] font-medium tracking-wider uppercase mb-2">
              Curated Treatments
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#25211F]">
              Signature Nail Care &amp; Artistry
            </h2>
          </div>
          <a
            href="/services"
            onClick={(e) => {
              e.preventDefault();
              navigate('/services');
            }}
            className="text-sm font-medium text-[#7A1F3D] hover:underline inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            View All {services.filter((s) => s.active).length} Services
            <ArrowRight className="w-4 h-4" />
          </a>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {featuredServices.map((svc) => (
            <article
              key={svc.id}
              className="group bg-white border border-[#E8D8CD] rounded-2xl overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5"
            >
              <div className="aspect-[4/3] bg-[#F3EDE3] overflow-hidden">
                <SalonImage
                  src={svc.imageUrl}
                  alt={svc.title}
                  sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center gap-2 text-xs text-[#5C534E] mb-2">
                    <span>{svc.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{svc.durationMinutes} min</span>
                  </div>
                  <h3 className="font-display text-2xl font-medium text-[#25211F]">{svc.title}</h3>
                  <p className="text-sm text-[#5C534E] mt-2 leading-relaxed line-clamp-3">
                    {svc.description}
                  </p>
                </div>
                <div className="pt-4 border-t border-[#E8D8CD] flex items-center justify-between gap-4">
                  <span className="text-sm font-medium text-[#25211F] tabular-nums">
                    From ${svc.startingPrice}
                  </span>
                  <a
                    href={`/book?service=${encodeURIComponent(svc.id)}`}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(`/book?service=${encodeURIComponent(svc.id)}`);
                    }}
                    className="px-4 py-2 rounded-lg bg-[#7A1F3D] text-white text-xs font-medium hover:bg-[#5F162E] transition-colors whitespace-nowrap shrink-0"
                  >
                    Book Now
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Luxury Salon Interior & Experience Showcase */}
      <section className="bg-[#F3EDE3]/60 border-y border-[#E8D8CD]">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-20 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-[#E8D8CD] aspect-[4/3] lg:aspect-auto lg:h-full">
              <SalonImage
                src={SALON_IMAGES.interiorAtelier}
                alt="Luxury nail salon manicure tables with travertine stone and velvet seating"
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
              <p className="text-xs text-[#7A1F3D] font-medium tracking-wider uppercase">
                The Atelier Space
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#25211F]">
                Unhurried Craftsmanship, Restorative Hygiene
              </h2>
              <p className="text-sm sm:text-base text-[#5C534E] leading-relaxed">
                {settings.aboutStory}
              </p>
              <p className="text-sm text-[#5C534E] leading-relaxed">
                {settings.hygienePhilosophy}
              </p>
              <div className="pt-2 flex flex-wrap gap-4">
                <a
                  href="/about"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/about');
                  }}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-[#25211F]/25 text-[#25211F] text-sm font-medium hover:bg-white transition-colors whitespace-nowrap shrink-0"
                >
                  Tour Our Studio
                </a>
                <a
                  href="/courses"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/courses');
                  }}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg text-[#7A1F3D] text-sm font-medium hover:underline whitespace-nowrap shrink-0"
                >
                  Explore Nail Training Academy
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>

          {/* Secondary Interior & Pedicure Suite Showcase */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
            <div className="md:col-span-8 rounded-2xl overflow-hidden border border-[#E8D8CD] aspect-[16/10] bg-[#FAF7F2]">
              <SalonImage
                src={SALON_IMAGES.interiorPedicureLounge}
                alt="Luxury spa pedicure chairs, travertine reception counter, and arched nail polish library"
                sizes="(max-width: 768px) 100vw, 66vw"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="md:col-span-4 rounded-2xl overflow-hidden border border-[#E8D8CD] aspect-[4/3] md:aspect-auto bg-[#FAF7F2]">
              <SalonImage
                src={SALON_IMAGES.luxuryPedicure}
                alt="Botanical floral spa pedicure basin ritual on warm travertine"
                sizes="(max-width: 768px) 100vw, 33vw"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Nail Art Portfolio Preview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs text-[#7A1F3D] font-medium tracking-wider uppercase mb-2">
              Visual Portfolio
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#25211F]">
              Nail Artistry &amp; Design Inspiration
            </h2>
            <p className="text-xs text-[#5C534E] mt-2">
              Editorial placeholder showcase — replaceable with your salon&apos;s photography in
              Admin Studio.
            </p>
          </div>
          <div className="flex items-center gap-4">
            {settings.instagramUrl && (
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#25211F] hover:text-[#7A1F3D] whitespace-nowrap shrink-0"
              >
                <Instagram className="w-4 h-4" />
                Follow on Instagram
              </a>
            )}
            <a
              href="/gallery"
              onClick={(e) => {
                e.preventDefault();
                navigate('/gallery');
              }}
              className="text-sm font-medium text-[#7A1F3D] hover:underline inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              Open Full Gallery
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {previewGallery.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate('/gallery')}
              className="group text-left bg-white border border-[#E8D8CD] rounded-2xl overflow-hidden cursor-pointer flex flex-col"
            >
              <div className="aspect-[4/3] bg-[#F3EDE3] overflow-hidden">
                <SalonImage
                  src={item.imageUrl}
                  alt={item.title}
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>
              <div className="p-5">
                <p className="text-xs text-[#5C534E]">{item.category}</p>
                <h3 className="font-display text-xl font-medium text-[#25211F] mt-0.5">
                  {item.title}
                </h3>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Testimonials & Direct Reservation Split */}
      <section className="bg-[#F3EDE3]/50 border-t border-[#E8D8CD]">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="text-xs text-[#7A1F3D] font-medium tracking-wider uppercase mb-2">
                Client Reflections
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#25211F]">
                Words From Our Guests
              </h2>
              <p className="text-xs text-[#5C534E] mt-2">
                Sample placeholders are clearly marked until verified client reviews are published.
              </p>
            </div>

            <div className="space-y-4">
              {previewTestimonials.map((t) => (
                <div
                  key={t.id}
                  className="bg-white border border-[#E8D8CD] rounded-xl p-5 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs text-[#5C534E]">
                    <span>
                      {t.customerName} · {t.serviceTag || 'Studio Guest'}
                    </span>
                    <span className="tabular-nums text-[#7A1F3D] font-medium">
                      {t.rating}/5 {t.isSamplePlaceholder ? '· Sample Placeholder' : ''}
                    </span>
                  </div>
                  <p className="text-sm text-[#25211F] leading-relaxed">&ldquo;{t.review}&rdquo;</p>
                </div>
              ))}
            </div>

            <a
              href="/testimonials"
              onClick={(e) => {
                e.preventDefault();
                navigate('/testimonials');
              }}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#7A1F3D] hover:underline"
            >
              View All Reviews
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>

          <div className="lg:col-span-7">
            <BookingWidget compact />
          </div>
        </div>
      </section>
    </div>
  );
}
