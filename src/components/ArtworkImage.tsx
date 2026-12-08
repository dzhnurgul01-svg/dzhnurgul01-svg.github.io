import { useState } from 'react';
import { Frame } from 'lucide-react';

interface ArtworkImageProps {
  src: string;
  alt: string;
  title: string;
  className?: string;
}

export function ArtworkImage({ src, alt, title, className = '' }: ArtworkImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`w-full h-full bg-gradient-to-br from-[#F2F1EC] via-[#EAE7DF] to-[#DFDBD0] flex flex-col items-center justify-center p-6 text-center text-[#52525B] ${className}`}
      >
        <Frame className="w-8 h-8 mb-3 stroke-[1.25] text-[#71717A]" />
        <span className="font-serif text-lg text-[#18181B]">{title}</span>
        <span className="text-xs text-[#71717A] mt-1">Войлок ручной работы · Elvit</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
