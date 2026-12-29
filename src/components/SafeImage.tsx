import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';

/** Small version of a bundled photo. Other addresses (uploads, links) are returned unchanged. */
export function getThumbUrl(src: string): string {
  return src.replace(/^\/src\/assets\/images\/(?!thumbs\/)/, '/src/assets/images/thumbs/');
}

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  fallbackUrl?: string | null;
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackTitle,
  fallbackUrl = null,
}: SafeImageProps) {
  const [stage, setStage] = useState<'primary' | 'fallback' | 'placeholder'>('primary');

  useEffect(() => {
    setStage('primary');
  }, [src, fallbackUrl]);

  const resolvedSrc =
    stage === 'primary'
      ? src
      : stage === 'fallback' && fallbackUrl
        ? fallbackUrl
        : '';

  if (stage === 'placeholder' || !resolvedSrc) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#F2E8E4] via-[#E8D5D0] to-[#DFC5C1] text-[#80636A] p-4 text-center ${className}`}
      >
        <Sparkles className="w-5 h-5 mb-2 opacity-70" strokeWidth={1.5} aria-hidden="true" />
        {fallbackTitle && (
          <span className="font-serif text-base text-[#383331] leading-snug">{fallbackTitle}</span>
        )}
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => {
        if (stage === 'primary' && fallbackUrl && fallbackUrl !== src) {
          setStage('fallback');
        } else {
          setStage('placeholder');
        }
      }}
      className={className}
    />
  );
}
