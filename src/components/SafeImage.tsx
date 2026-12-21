import { Leaf, User } from 'lucide-react';
import { useState } from 'react';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  variant?: 'food' | 'avatar';
}

export function SafeImage({ src, alt, className = '', variant = 'food' }: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    if (variant === 'avatar') {
      return (
        <div
          className={`flex items-center justify-center bg-light-primary-container dark:bg-dark-primary-container text-light-primary dark:text-dark-primary ${className}`}
          aria-label={alt}
        >
          <User className="w-1/2 h-1/2" aria-hidden="true" />
        </div>
      );
    }
    return (
      <div
        className={`flex flex-col items-center justify-center gap-1 bg-gradient-to-br from-light-primary-container to-light-surface-container dark:from-dark-primary-container dark:to-dark-surface-container text-light-primary dark:text-dark-primary ${className}`}
        aria-label={alt}
      >
        <Leaf className="w-6 h-6 opacity-80" aria-hidden="true" />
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
