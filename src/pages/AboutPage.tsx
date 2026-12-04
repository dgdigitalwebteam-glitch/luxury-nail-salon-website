import { ArrowRight, Check } from 'lucide-react';
import { SalonImage } from '../components/SalonImage';
import { useSalon } from '../context/SalonContext';
import { SALON_IMAGES } from '../data/defaults';
import { navigate } from '../lib/router';

export function AboutPage() {
  const { settings } = useSalon();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-16 sm:py-20 space-y-20">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
          <p className="text-xs text-[#7A1F3D] font-medium tracking-wider uppercase">
            About {settings.businessName}
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-medium text-[#25211F]">
            Crafted Around Natural Nail Health &amp; Calm Hospitality
          </h1>
          <p className="text-base text-[#5C534E] leading-relaxed">{settings.aboutStory}</p>
          <div className="pt-3 border-t border-[#E8D8CD] space-y-2 text-sm text-[#25211F]">
            <p>
              <span className="text-[#5C534E]">Founder &amp; Lead Nail Artist:</span>{' '}
              <span className="font-medium">{settings.ownerName}</span>
            </p>
            <p>
              <span className="text-[#5C534E]">Studio Location:</span>{' '}
              <span className="font-medium">{settings.location}</span>
            </p>
          </div>
        </div>

        <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-[#E8D8CD] aspect-[4/3] lg:aspect-auto lg:h-full">
          <SalonImage
            src={SALON_IMAGES.interiorAtelier}
            alt="Luxury nail atelier interior with travertine manicure tables"
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="w-full h-full object-cover"
            priority
          />
        </div>
      </div>

      {/* Studio Spaces Visual Showcase */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <p className="text-xs text-[#7A1F3D] font-medium tracking-wider uppercase">
              Inside The Studio
            </p>
            <h2 className="font-display text-3xl font-medium text-[#25211F] mt-1">
              Sanctuary Architecture &amp; Treatment Suites
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
          <div className="md:col-span-7 rounded-2xl overflow-hidden border border-[#E8D8CD] aspect-[4/3] bg-[#F3EDE3]">
            <SalonImage
              src={SALON_IMAGES.interiorPedicureLounge}
              alt="Pedicure chairs, curated polish display niches, and travertine reception"
              sizes="(max-width: 768px) 100vw, 58vw"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="md:col-span-5 rounded-2xl overflow-hidden border border-[#E8D8CD] aspect-[4/3] md:aspect-auto bg-[#F3EDE3]">
            <SalonImage
              src={SALON_IMAGES.heroManicure}
              alt="Clean natural nail care finish on sunlit travertine"
              sizes="(max-width: 768px) 100vw, 42vw"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-white border border-[#E8D8CD] rounded-2xl p-8 space-y-3">
          <p className="text-xs text-[#7A1F3D] font-medium">01. Nail Artistry Philosophy</p>
          <h2 className="font-display text-2xl font-medium text-[#25211F]">
            Precision Before Polish
          </h2>
          <p className="text-sm text-[#5C534E] leading-relaxed">
            Every set starts with respectful cuticle refinement and balanced nail architecture so
            enhancements wear cleanly without compromising your natural nail plate.
          </p>
        </div>

        <div className="bg-white border border-[#E8D8CD] rounded-2xl p-8 space-y-3">
          <p className="text-xs text-[#7A1F3D] font-medium">02. Hygiene &amp; Customer Care</p>
          <h2 className="font-display text-2xl font-medium text-[#25211F]">
            Clinical-Grade Sterilization
          </h2>
          <p className="text-sm text-[#5C534E] leading-relaxed">{settings.hygienePhilosophy}</p>
        </div>

        <div className="bg-white border border-[#E8D8CD] rounded-2xl p-8 space-y-3">
          <p className="text-xs text-[#7A1F3D] font-medium">03. Professional Approach</p>
          <h2 className="font-display text-2xl font-medium text-[#25211F]">
            Tailored Consultations
          </h2>
          <ul className="space-y-2 text-sm text-[#5C534E] pt-1">
            <li className="flex items-start gap-2">
              <Check className="w-4 h-4 text-[#7A1F3D] mt-0.5 shrink-0" />
              <span>Shape &amp; shade guidance matched to your hands</span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="w-4 h-4 text-[#7A1F3D] mt-0.5 shrink-0" />
              <span>Quiet, appointment-only studio seating</span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="w-4 h-4 text-[#7A1F3D] mt-0.5 shrink-0" />
              <span>Transparent service pricing &amp; aftercare advice</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="bg-[#25211F] text-[#FAF7F2] rounded-2xl p-8 sm:p-12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <h2 className="font-display text-3xl font-medium">Experience the Atelier</h2>
          <p className="text-sm text-[#E8D8CD]/85 mt-2 max-w-xl">
            Book a private manicure, structured overlay, or bespoke nail artistry session at your
            convenience.
          </p>
        </div>
        <a
          href="/book"
          onClick={(e) => {
            e.preventDefault();
            navigate('/book');
          }}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#7A1F3D] text-white text-sm font-medium hover:bg-[#5F162E] transition-colors whitespace-nowrap shrink-0"
        >
          Book Your Appointment
          <ArrowRight className="w-4 h-4" />
        </a>
      </div>
    </div>
  );
}
