import { useState } from 'react';
import { Shirt } from 'lucide-react';
import { ImageCropPreset } from '../types/store';

interface ProductImageProps {
  src: string;
  alt: string;
  crop?: ImageCropPreset;
  className?: string;
  imgClassName?: string;
}

export function ProductImage({
  src,
  alt,
  crop = 'center',
  className = '',
  imgClassName = '',
}: ProductImageProps) {
  const [failed, setFailed] = useState(false);

  const cropClass =
    crop === 'mint'
      ? 'object-cover object-[12%_30%] scale-[1.55] origin-[0%_26%]'
      : crop === 'top'
        ? 'object-cover object-top'
        : 'object-cover object-center';

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#F0EFED] text-[#78716C] ${className}`}
        role="img"
        aria-label={alt}
      >
        <Shirt className="h-8 w-8 stroke-[1.25] mb-2 text-[#A0714F]/70" />
        <span className="text-xs px-4 text-center leading-relaxed line-clamp-2">{alt}</span>
      </div>
    );
  }

  return (
    <div className={`overflow-hidden bg-[#F0EFED] ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`h-full w-full transition-transform duration-300 ease-out ${cropClass} ${imgClassName}`}
      />
    </div>
  );
}
