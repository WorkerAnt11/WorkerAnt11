import { useState } from 'react';
import { Sprout } from 'lucide-react';

interface PlantImageProps {
  src?: string;
  alt: string;
  className?: string;
  compact?: boolean;
}

export function PlantImage({ src, alt, className = '', compact = false }: PlantImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-[#ECEFE9] text-[#4C6456] select-none ${className}`}
      >
        <Sprout className={compact ? 'w-5 h-5' : 'w-8 h-8'} strokeWidth={1.6} />
        {!compact && (
          <span className="mt-2 px-3 text-center text-xs font-medium text-[#52655A] truncate max-w-full">
            {alt}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}
