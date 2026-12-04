import { Check } from 'lucide-react';
import { useSalon } from '../context/SalonContext';
import { navigate } from '../lib/router';
import { ServiceCategory } from '../types/salon';

const CATEGORIES: ServiceCategory[] = ['Extensions', 'Natural Care', 'Spa Pedicure', 'Nail Art'];

export function PricingPage() {
  const { services } = useSalon();
  const activeServices = services.filter((s) => s.active);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-8 py-16 sm:py-20 space-y-14">
      <div className="text-center max-w-2xl mx-auto">
        <p className="text-xs text-[#7A1F3D] font-medium tracking-wider uppercase mb-2">
          Transparent Menu
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-medium text-[#25211F]">
          Service Pricing Menu
        </h1>
        <p className="text-base text-[#5C534E] mt-3 leading-relaxed">
          Every appointment includes personalized shape consultation and cuticle care. Starting
          prices adjust live from our studio menu.
        </p>
      </div>

      <div className="space-y-12">
        {CATEGORIES.map((category) => {
          const items = activeServices.filter((s) => s.category === category);
          if (items.length === 0) return null;
          return (
            <section key={category} className="space-y-5">
              <div className="border-b border-[#25211F]/15 pb-3 flex items-baseline justify-between">
                <h2 className="font-display text-3xl font-medium text-[#25211F]">{category}</h2>
                <span className="text-xs text-[#5C534E] tabular-nums">
                  {items.length} treatments
                </span>
              </div>

              <div className="divide-y divide-[#E8D8CD] bg-white border border-[#E8D8CD] rounded-2xl">
                {items.map((svc) => (
                  <div
                    key={svc.id}
                    className="p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-6"
                  >
                    <div className="space-y-2 max-w-2xl">
                      <div className="flex flex-wrap items-baseline gap-3">
                        <h3 className="font-display text-2xl font-medium text-[#25211F]">
                          {svc.title}
                        </h3>
                        <span className="text-xs text-[#5C534E] tabular-nums">
                          · {svc.durationMinutes} min
                        </span>
                      </div>
                      <p className="text-sm text-[#5C534E] leading-relaxed">{svc.description}</p>
                      {svc.included.length > 0 && (
                        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1 pt-2">
                          {svc.included.map((inc, idx) => (
                            <li
                              key={idx}
                              className="text-xs text-[#5C534E] flex items-center gap-1.5"
                            >
                              <Check className="w-3.5 h-3.5 text-[#7A1F3D] shrink-0" />
                              <span>{inc}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div className="flex md:flex-col items-center md:items-end justify-between gap-3 shrink-0">
                      <div className="md:text-right">
                        <span className="text-xs text-[#5C534E] block">Starting Price</span>
                        <span className="font-display text-3xl font-semibold text-[#7A1F3D] tabular-nums">
                          ${svc.startingPrice}
                        </span>
                      </div>
                      <a
                        href={`/book?service=${encodeURIComponent(svc.id)}`}
                        onClick={(e) => {
                          e.preventDefault();
                          navigate(`/book?service=${encodeURIComponent(svc.id)}`);
                        }}
                        className="px-5 py-2.5 rounded-lg bg-[#7A1F3D] text-white text-xs font-medium hover:bg-[#5F162E] transition-colors whitespace-nowrap shrink-0"
                      >
                        Book Appointment
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
