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
}

/**
 * Imagen para artículos de guías. Usa fotos de /img/products/.
 * Alt descriptivo para SEO (ver docs/SEO_ESTRATEGIA_CONTENIDOS.md §8).
 */
export default function ArticleImage({
  src,
  alt,
  caption,
  layout = 'single',
  className = '',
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
          sizes={
            layout === 'full'
              ? '(max-width: 1024px) 100vw, 960px'
              : layout === 'half'
                ? '(max-width: 640px) 100vw, 320px'
                : '(max-width: 640px) 100vw, 360px'
          }
          className="object-cover"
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
