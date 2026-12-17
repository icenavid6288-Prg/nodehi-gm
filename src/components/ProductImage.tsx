import React, { useState, useEffect } from 'react';
import {
  Snowflake,
  WashingMachine,
  Sparkles,
  Tv,
  Wind,
  Coffee,
  Package,
  Flame,
} from 'lucide-react';
import { isRealProductPhoto, normalizePublicMediaUrl } from '../lib/siteConfig';

interface ProductImageProps {
  src?: string | null;
  alt: string;
  brandName?: string;
  categorySlug?: string;
  categoryName?: string;
  className?: string;
  compact?: boolean;
}

function getCategoryIcon(categorySlug?: string) {
  switch (categorySlug) {
    case 'refrigerator':
      return Snowflake;
    case 'washer':
      return WashingMachine;
    case 'dishwasher':
      return Sparkles;
    case 'tv':
      return Tv;
    case 'air-conditioner':
      return Wind;
    case 'small-appliance':
      return Coffee;
    case 'oven':
      return Flame;
    default:
      return Package;
  }
}

export const ProductImage: React.FC<ProductImageProps> = ({
  src,
  alt,
  brandName,
  categorySlug,
  categoryName,
  className = 'w-full h-full object-contain',
  compact = false,
}) => {
  const normalizedSrc = normalizePublicMediaUrl(src);
  const canRenderPhoto = isRealProductPhoto(normalizedSrc);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [normalizedSrc]);

  if (canRenderPhoto && !imgFailed) {
    return (
      <img
        src={normalizedSrc}
        alt={alt}
        loading="lazy"
        onError={() => setImgFailed(true)}
        className={className}
      />
    );
  }

  const Icon = getCategoryIcon(categorySlug);

  if (compact) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="w-full h-full rounded-lg bg-gradient-to-br from-primary/5 via-slate-100 to-secondary/10 border border-slate-200/70 flex flex-col items-center justify-center p-1.5 text-center select-none"
      >
        <Icon className="w-5 h-5 text-primary/80 shrink-0" />
        {brandName && (
          <span className="text-[9px] font-bold text-slate-600 truncate max-w-full mt-0.5">
            {brandName}
          </span>
        )}
      </div>
    );
  }

  return (
    <div
      role="img"
      aria-label={alt}
      className="w-full h-full rounded-xl bg-gradient-to-br from-primary/[0.04] via-slate-50 to-secondary/[0.10] border border-slate-200/70 flex flex-col items-center justify-center p-3 sm:p-4 text-center select-none"
    >
      <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-2xl bg-white shadow-xs border border-slate-200/80 flex items-center justify-center mb-2 text-primary">
        <Icon className="w-6 h-6 sm:w-7 sm:h-7 text-secondary" />
      </div>
      {(brandName || categoryName) && (
        <span className="text-[10px] font-bold text-secondary-dark mb-0.5 truncate max-w-full">
          {[brandName, categoryName].filter(Boolean).join(' · ')}
        </span>
      )}
      <span className="text-[11px] sm:text-xs font-extrabold text-primary line-clamp-2 leading-snug max-w-[95%]">
        {alt}
      </span>
    </div>
  );
};
