import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Instagram, X } from 'lucide-react';
import { SalonImage } from '../components/SalonImage';
import { useSalon } from '../context/SalonContext';
import { GALLERY_CATEGORIES, GalleryCategory } from '../types/salon';

export function GalleryPage() {
  const { gallery, settings } = useSalon();
  const [selectedCategory, setSelectedCategory] = useState<'All' | GalleryCategory>('All');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const filtered =
    selectedCategory === 'All'
      ? gallery
      : gallery.filter((item) => item.category === selectedCategory);

  const lightboxItem = lightboxIdx !== null ? filtered[lightboxIdx] ?? null : null;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (lightboxIdx === null || filtered.length === 0) return;
      if (e.key === 'ArrowRight') {
        setLightboxIdx((prev) => (prev !== null ? (prev + 1) % filtered.length : null));
      } else if (e.key === 'ArrowLeft') {
        setLightboxIdx((prev) =>
          prev !== null ? (prev - 1 + filtered.length) % filtered.length : null,
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIdx, filtered.length]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-16 sm:py-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div className="max-w-2xl">
          <p className="text-xs text-[#7A1F3D] font-medium tracking-wider uppercase mb-2">
            Editorial Portfolio
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-medium text-[#25211F]">
            Nail Art Gallery
          </h1>
          <p className="text-base text-[#5C534E] mt-3 leading-relaxed">
            Explore bridal 3D pearl styling, velvet cat-eye finishes, glazed pink chrome, marble
            extensions, and micro-French artistry. Initial looks are replaceable editorial
            placeholders editable in Admin Studio.
          </p>
        </div>

        {settings.instagramUrl ? (
          <a
            href={settings.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[#E8D8CD] bg-white text-sm font-medium text-[#25211F] hover:bg-[#F3EDE3] transition-colors whitespace-nowrap shrink-0"
          >
            <Instagram className="w-4 h-4 text-[#7A1F3D]" />
            Follow Instagram Feed
          </a>
        ) : null}
      </div>

      {/* Category Filters */}
      <div className="flex flex-wrap items-center gap-2 mb-10">
        <button
          type="button"
          onClick={() => {
            setSelectedCategory('All');
            setLightboxIdx(null);
          }}
          className={`px-4 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            selectedCategory === 'All'
              ? 'bg-[#7A1F3D] text-white'
              : 'bg-white border border-[#E8D8CD] text-[#25211F] hover:bg-[#F3EDE3]'
          }`}
        >
          All Designs
        </button>
        {GALLERY_CATEGORIES.map((category) => (
          <button
            key={category}
            type="button"
            onClick={() => {
              setSelectedCategory(category);
              setLightboxIdx(null);
            }}
            className={`px-4 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              selectedCategory === category
                ? 'bg-[#7A1F3D] text-white'
                : 'bg-white border border-[#E8D8CD] text-[#25211F] hover:bg-[#F3EDE3]'
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {/* Magazine Masonry Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-[#E8D8CD] rounded-2xl p-12 text-center text-sm text-[#5C534E]">
          No designs in this category yet. Upload new looks from the Admin Studio.
        </div>
      ) : (
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-7 space-y-7">
          {filtered.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setLightboxIdx(idx)}
              className="break-inside-avoid w-full text-left bg-white border border-[#E8D8CD] rounded-2xl overflow-hidden group cursor-pointer block transition-transform duration-200 hover:-translate-y-0.5"
            >
              <div
                className={`bg-[#F3EDE3] overflow-hidden ${
                  idx % 3 === 0 ? 'aspect-[3/4]' : idx % 3 === 1 ? 'aspect-[4/3]' : 'aspect-[4/5]'
                }`}
              >
                <SalonImage
                  src={item.imageUrl}
                  alt={item.title}
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>
              <div className="p-5">
                <div className="flex items-center gap-2 text-xs text-[#5C534E]">
                  <span>{item.category}</span>
                  {item.isPlaceholder && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>Editorial Placeholder</span>
                    </>
                  )}
                </div>
                <h2 className="font-display text-xl font-medium text-[#25211F] mt-1">
                  {item.title}
                </h2>
                {item.caption && (
                  <p className="text-xs text-[#5C534E] mt-1.5 leading-relaxed">{item.caption}</p>
                )}
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Full-Screen Lightbox Preview with Prev/Next */}
      {lightboxItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightboxItem.title}
          onClick={() => setLightboxIdx(null)}
          className="fixed inset-0 z-50 bg-[#25211F]/92 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-3xl w-full bg-[#FAF7F2] rounded-2xl overflow-hidden border border-[#E8D8CD]"
          >
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              aria-label="Close image preview"
              className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-white/95 text-[#25211F] flex items-center justify-center hover:bg-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {filtered.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIdx((prev) =>
                      prev !== null ? (prev - 1 + filtered.length) % filtered.length : 0,
                    )
                  }
                  aria-label="Previous design"
                  className="absolute left-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white/90 text-[#25211F] flex items-center justify-center hover:bg-white cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIdx((prev) => (prev !== null ? (prev + 1) % filtered.length : 0))
                  }
                  aria-label="Next design"
                  className="absolute right-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white/90 text-[#25211F] flex items-center justify-center hover:bg-white cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}

            <div className="h-[62vh] bg-[#F3EDE3] overflow-hidden flex items-center justify-center">
              <SalonImage
                src={lightboxItem.imageUrl}
                alt={lightboxItem.title}
                sizes="90vw"
                className="w-full h-full object-contain"
                priority
              />
            </div>
            <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs text-[#7A1F3D] font-medium">
                  {lightboxItem.category}
                  {lightboxItem.isPlaceholder ? ' · Replaceable Editorial Placeholder' : ''}
                </p>
                <h3 className="font-display text-2xl font-medium text-[#25211F] mt-1">
                  {lightboxItem.title}
                </h3>
                {lightboxItem.caption && (
                  <p className="text-sm text-[#5C534E] mt-1">{lightboxItem.caption}</p>
                )}
              </div>
              <span className="text-xs text-[#5C534E] tabular-nums shrink-0">
                {(lightboxIdx ?? 0) + 1} / {filtered.length}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
