'use client';

import React from 'react';
import Image from 'next/image';

interface ArticleImageProps {
  src: string;
  alt: string;
  caption?: string;
  /** 'single' centrado, 'full' ancho completo, 'half' para grids */
  layout?: 'single' | 'full' | 'half';
  className?: string;
  /** Solo true si la imagen está above the fold; por defecto false (lazy load). */
  priority?: boolean;
}

/**
 * Imagen para artículos de guías. Usa fotos de /img/products/.
 * Alt descriptivo para SEO (ver docs/SEO_ESTRATEGIA_CONTENIDOS.md §8).
 * Below the fold: priority=false (lazy). Above the fold: priority=true.
 */
export default function ArticleImage({
  src,
  alt,
  caption,
  layout = 'single',
  className = '',
  priority = false,
}: ArticleImageProps) {
  const wrapperClass =
    layout === 'full'
      ? 'w-full'
      : layout === 'half'
        ? 'w-full max-w-[320px] mx-auto'
        : 'w-full max-w-[360px] mx-auto';

  return (
    <figure className={`my-10 ${wrapperClass} ${className}`}>
      <div
        className={`relative overflow-hidden rounded-xl shadow-lg ${
          layout === 'full' ? 'aspect-[16/10] w-full' : 'aspect-square w-full'
        }`}
      >
        <Image
          src={src}
          alt={alt}
          fill
          priority={priority}
          loading={priority ? 'eager' : 'lazy'}
          sizes={
            layout === 'full'
              ? '(max-width: 1024px) 100vw, 960px'
              : layout === 'half'
                ? '320px'
                : '360px'
          }
          className="object-contain"
        />
      </div>
      {caption && (
        <figcaption className="mt-2 text-sm text-slate-500 text-center">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
