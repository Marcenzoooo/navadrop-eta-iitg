import { useState } from 'react';
import { MapPin } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackLabel = 'NavaDrop Preview',
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 rounded-xl bg-gradient-to-br from-amber-tint to-light-surface-container text-light-on-surface-variant p-4 ${className}`}
        role="img"
        aria-label={alt}
      >
        <MapPin className="w-8 h-8 text-sunset-orange" aria-hidden="true" />
        <span className="font-label text-xs font-semibold text-deep-charcoal text-center">
          {fallbackLabel}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
