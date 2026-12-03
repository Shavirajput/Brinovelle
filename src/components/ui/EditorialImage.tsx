import { useState } from 'react';
import { BrinovelleMark } from '../layout/BrinovelleMark';

interface EditorialImageProps {
  src: string;
  alt: string;
  className?: string;
  eager?: boolean;
  fallbackTitle?: string;
}

export function EditorialImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  eager = false,
  fallbackTitle = 'Brinovelle London',
}: EditorialImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="w-full h-full bg-[#EFE9DF] border border-[#B8AA9D]/50 flex flex-col items-center justify-center p-6 text-center text-[#191719]"
      >
        <BrinovelleMark className="w-8 h-8 text-[#5A1F2B] mb-3" />
        <span className="font-editorial text-lg tracking-wide">{fallbackTitle}</span>
        <span className="mt-1 text-xs text-[#524B4C]">Illustrative garment study</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding={eager ? 'sync' : 'async'}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
