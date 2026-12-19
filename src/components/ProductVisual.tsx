import {useState} from 'react';
import {ImageOff} from 'lucide-react';
import {Product} from '../types/store';

interface ProductVisualProps {
  product: Product;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
}

export function ProductVisual({
  product,
  className = '',
  imgClassName = '',
  priority = false,
}: ProductVisualProps) {
  const [imageError, setImageError] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  if (product.imageUrl && !imageError) {
    return (
      <div className={`relative overflow-hidden bg-[#E5D7BE] ${className}`}>
        <img
          src={product.imageUrl}
          alt={product.name}
          loading={priority ? 'eager' : 'lazy'}
          referrerPolicy="no-referrer"
          onLoad={() => setImageLoaded(true)}
          onError={() => setImageError(true)}
          className={`w-full h-full object-cover object-center transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            imageLoaded || priority ? 'opacity-100' : 'opacity-0'
          } ${imgClassName}`}
        />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden flex flex-col items-center justify-center gap-2 bg-[#E5D7BE] text-[#755847] px-4 text-center ${className}`}
      role="img"
      aria-label={product.name}
    >
      <ImageOff className="w-6 h-6 opacity-60" aria-hidden="true" />
      <span className="text-xs font-medium line-clamp-2">{product.name}</span>
    </div>
  );
}
