/**
 * Página de prueba para verificar que las imágenes y enlaces funcionen correctamente
 * No indexar en buscadores.
 */

'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import PageHead from '@client/general/components/page-head';
import { PRODUCTS_DATABASE } from '@lib/products-database';
import { addAffiliateTag } from '@lib/products-database';
import { ENV_CONFIG } from '@lib/env.config';

export default function TestImagesPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Tomar los primeros 5 productos para probar
    const testProducts = PRODUCTS_DATABASE.slice(0, 5).map((product) => {
      const affiliateTag = ENV_CONFIG.AMAZON_PARTNER_TAG || '';
      return {
        ...product,
        amazonUrl: addAffiliateTag(product.amazonUrl, affiliateTag),
      };
    });
    setProducts(testProducts);
    setLoading(false);
  }, []);

  if (loading) {
    return <div className="p-8">Cargando...</div>;
  }

  return (
    <>
      <PageHead
        title="Test imágenes"
        description="Página de prueba interna."
        noindex
        nofollow
      />
      <div className="min-h-screen bg-gray-50 p-8">
        <h1 className="text-3xl font-bold mb-8">Prueba de Imágenes y Enlaces</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map((product, index) => (
          <div key={index} className="bg-white rounded-lg shadow-md p-4">
            <h2 className="text-xl font-semibold mb-2">{product.gameName}</h2>
            
            {/* Imagen */}
            <div className="mb-4">
              <p className="text-sm text-gray-600 mb-2">Imagen URL: {product.imageUrl?.substring(0, 60)}...</p>
              <div className="w-full h-48 bg-gray-100 flex items-center justify-center relative">
                {product.imageUrl ? (
                  <Image
                    src={product.imageUrl}
                    alt={product.title}
                    width={200}
                    height={200}
                    className="max-w-full max-h-full object-contain"
                    unoptimized={true}
                    onError={(e) => {
                      console.error('Error loading image:', product.imageUrl);
                    }}
                    onLoad={() => {
                      console.log('Image loaded successfully:', product.gameName);
                    }}
                  />
                ) : (
                  <div className="text-gray-400">Sin imagen</div>
                )}
              </div>
            </div>
            
            {/* Enlace */}
            <div className="mb-4">
              <p className="text-sm text-gray-600 mb-2">Amazon URL: {product.amazonUrl?.substring(0, 60)}...</p>
              <a
                href={product.amazonUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full text-center px-4 py-2 bg-orange-500 text-white rounded hover:bg-orange-600"
              >
                Ver en Amazon
              </a>
            </div>
            
            {/* Info adicional */}
            <div className="text-sm text-gray-600">
              <p>ASIN: {product.asin}</p>
              <p>Precio: {product.price || 'N/A'}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
    </>
  );
}

