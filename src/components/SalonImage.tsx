import { useState } from 'react';
import { Sparkles } from 'lucide-react';

interface SalonImageProps {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
}

export function SalonImage({
  src,
  alt,
  className = '',
  sizes = '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw',
  priority = false,
}: SalonImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#F3EDE3] via-[#E8D8CD]/70 to-[#FAF7F2] text-[#7A1F3D]/70 p-6 text-center ${className}`}
      >
        <Sparkles className="w-6 h-6 mb-2 opacity-70" aria-hidden="true" />
        <span className="font-display text-lg text-[#25211F]">{alt}</span>
      </div>
    );
  }

  const isLocalAsset = src.startsWith('/src/assets/images/') && src.endsWith('.jpg');
  const basePath = isLocalAsset ? src.slice(0, -4) : null;

  return (
    <picture className="block w-full h-full">
      {basePath && (
        <source
          type="image/webp"
          srcSet={`${basePath}-sm.webp 800w, ${basePath}.webp 1600w`}
          sizes={sizes}
        />
      )}
      <img
        src={src}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        fetchPriority={priority ? 'high' : 'auto'}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={className}
      />
    </picture>
  );
}
