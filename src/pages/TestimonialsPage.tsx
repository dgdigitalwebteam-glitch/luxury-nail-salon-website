import { Star, Info } from 'lucide-react';
import { useSalon } from '../context/SalonContext';
import { navigate } from '../lib/router';

export function TestimonialsPage() {
  const { testimonials } = useSalon();
  const visible = testimonials.filter((t) => t.published);
  const hasPlaceholders = visible.some((t) => t.isSamplePlaceholder);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-8 py-16 sm:py-20 space-y-12">
      <div className="max-w-2xl">
        <p className="text-xs text-[#7A1F3D] font-medium tracking-wider uppercase mb-2">
          Client Testimonials
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-medium text-[#25211F]">
          Guest Experiences
        </h1>
        <p className="text-base text-[#5C534E] mt-3 leading-relaxed">
          Verified studio reviews published by our guests. Sample entries are clearly marked until
          authentic reviews are added in Admin Studio.
        </p>
      </div>

      {hasPlaceholders && (
        <div className="bg-[#F3EDE3] border border-[#E8D8CD] rounded-xl p-4 flex items-start gap-3 text-xs text-[#5C534E]">
          <Info className="w-4 h-4 text-[#7A1F3D] shrink-0 mt-0.5" />
          <span>
            Entries labeled <strong>Sample Placeholder</strong> are editable templates. Sign in to
            the Admin Studio to replace them with real customer reviews.
          </span>
        </div>
      )}

      {visible.length === 0 ? (
        <div className="bg-white border border-[#E8D8CD] rounded-2xl p-12 text-center text-sm text-[#5C534E]">
          No client testimonials have been published yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {visible.map((t) => (
            <article
              key={t.id}
              className="bg-white border border-[#E8D8CD] rounded-2xl p-7 flex flex-col justify-between space-y-5"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1 text-[#C7A77B]" aria-label={`${t.rating} out of 5 stars`}>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${i < t.rating ? 'fill-[#C7A77B] text-[#C7A77B]' : 'text-[#E8D8CD]'}`}
                      />
                    ))}
                  </div>
                  {t.isSamplePlaceholder && (
                    <span className="text-xs text-[#7A1F3D] font-medium">Sample Placeholder</span>
                  )}
                </div>

                <p className="text-sm text-[#25211F] leading-relaxed">&ldquo;{t.review}&rdquo;</p>
              </div>

              <div className="pt-4 border-t border-[#E8D8CD] text-xs text-[#5C534E] flex items-center justify-between gap-2">
                <div>
                  <span className="font-medium text-[#25211F] block">{t.customerName}</span>
                  {t.serviceTag && <span>{t.serviceTag}</span>}
                </div>
                <span className="tabular-nums">{t.visitDate}</span>
              </div>
            </article>
          ))}
        </div>
      )}

      <div className="text-center pt-4">
        <a
          href="/book"
          onClick={(e) => {
            e.preventDefault();
            navigate('/book');
          }}
          className="inline-flex items-center justify-center px-7 py-3.5 rounded-lg bg-[#7A1F3D] text-white text-sm font-medium hover:bg-[#5F162E] transition-colors"
        >
          Book Your Studio Visit
        </a>
      </div>
    </div>
  );
}
