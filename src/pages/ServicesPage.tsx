import { useState } from 'react';
import { ArrowRight, Clock } from 'lucide-react';
import { SalonImage } from '../components/SalonImage';
import { useSalon } from '../context/SalonContext';
import { SALON_IMAGES } from '../data/defaults';
import { navigate } from '../lib/router';
import { ServiceCategory } from '../types/salon';

const SERVICE_FILTERS: ('All' | ServiceCategory)[] = [
  'All',
  'Extensions',
  'Natural Care',
  'Spa Pedicure',
  'Nail Art',
];

export function ServicesPage() {
  const { services } = useSalon();
  const [filter, setFilter] = useState<'All' | ServiceCategory>('All');

  const activeServices = services.filter((s) => s.active);
  const filtered =
    filter === 'All' ? activeServices : activeServices.filter((s) => s.category === filter);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-16 sm:py-20 space-y-14">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-7">
          <p className="text-xs text-[#7A1F3D] font-medium tracking-wider uppercase mb-2">
            Treatment Menu
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-medium text-[#25211F]">
            Luxury Nail Services
          </h1>
          <p className="text-base text-[#5C534E] mt-3 leading-relaxed max-w-2xl">
            From featherlight Gel-X extensions and restorative BIAB overlays to serene botanical spa
            pedicures, velvet cat-eye finishes, and hand-painted bridal artistry.
          </p>
        </div>

        <div className="lg:col-span-5 grid grid-cols-2 gap-4">
          <div className="rounded-2xl overflow-hidden border border-[#E8D8CD] aspect-[4/3] bg-[#F3EDE3]">
            <SalonImage
              src={SALON_IMAGES.bridalPearl3d}
              alt="Bridal 3D micro-pearl nail styling"
              sizes="(max-width: 1024px) 50vw, 22vw"
              className="w-full h-full object-cover"
              priority
            />
          </div>
          <div className="rounded-2xl overflow-hidden border border-[#E8D8CD] aspect-[4/3] bg-[#F3EDE3]">
            <SalonImage
              src={SALON_IMAGES.catEyeBurgundy}
              alt="Deep burgundy velvet cat-eye gel manicure"
              sizes="(max-width: 1024px) 50vw, 22vw"
              className="w-full h-full object-cover"
              priority
            />
          </div>
        </div>
      </div>

      {/* Interactive Category Filter */}
      <div className="flex flex-wrap items-center gap-2">
        {SERVICE_FILTERS.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilter(cat)}
            className={`px-4 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              filter === cat
                ? 'bg-[#7A1F3D] text-white'
                : 'bg-white border border-[#E8D8CD] text-[#25211F] hover:bg-[#F3EDE3]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
        {filtered.map((svc) => (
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
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Clock className="w-3.5 h-3.5 text-[#7A1F3D]" />
                    {svc.durationMinutes} min
                  </span>
                </div>
                <h2 className="font-display text-2xl font-medium text-[#25211F]">{svc.title}</h2>
                <p className="text-sm text-[#5C534E] mt-2 leading-relaxed">{svc.description}</p>
              </div>
              <div className="pt-4 border-t border-[#E8D8CD] flex items-center justify-between gap-4">
                <div>
                  <span className="text-xs text-[#5C534E] block">Starting at</span>
                  <span className="text-base font-semibold text-[#25211F] tabular-nums">
                    ${svc.startingPrice}
                  </span>
                </div>
                <a
                  href={`/book?service=${encodeURIComponent(svc.id)}`}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(`/book?service=${encodeURIComponent(svc.id)}`);
                  }}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-[#7A1F3D] text-white text-xs font-medium hover:bg-[#5F162E] transition-colors whitespace-nowrap shrink-0"
                >
                  Book Now
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
