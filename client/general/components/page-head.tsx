import Head from 'next/head';
import { useRouter } from 'next/router';
import { generateNextSeo } from 'next-seo/pages';
import { getSiteDomain, getSiteName } from '@lib/seo';

export interface OpenGraphImage {
    url?: string;
    width?: number;
    height?: number;
    alt?: string;
    type?: string;
}

interface PageHeadProps {
    title: string;
    description?: string;
    fullUrl?: string;
    openGraphImage?: OpenGraphImage;
    domain?: string;
    noindex?: boolean;
    nofollow?: boolean;
    keywords?: string;
}

const PageHead = ({
    title,
    description = 'Encuentra el juego de mesa perfecto para regalar usando inteligencia artificial. Recomendaciones personalizadas basadas en edad, gustos y preferencias.',
    fullUrl,
    openGraphImage,
    domain,
    noindex = false,
    nofollow = false,
    keywords,
}: PageHeadProps) => {
    const router = useRouter();
    const siteDomain = domain || getSiteDomain();
    const siteName = getSiteName();

    // Construir la URL completa si no se proporciona
    // Normalizar la URL canónica:
    // - Usar router.pathname en lugar de router.asPath para evitar query strings
    // - Para la página principal, usar URL sin trailing slash
    // - Eliminar trailing slashes de otras rutas también
    let canonicalPath = fullUrl;
    if (!canonicalPath) {
        const pathname = router.pathname || router.asPath.split('?')[0];
        // Normalizar: eliminar trailing slash excepto para rutas que no sean la raíz
        const normalizedPath = pathname === '/' ? '' : pathname.replace(/\/$/, '');
        canonicalPath = `${siteDomain}${normalizedPath}`;
    }
    const canonicalUrl = canonicalPath;

    // Construir la URL de la imagen Open Graph
    const ogImageUrl = openGraphImage?.url
        ? `${siteDomain}${openGraphImage.url.startsWith('/') ? openGraphImage.url : `/${openGraphImage.url}`}`
        : `${siteDomain}/img/og-image.jpg`;

    return (
        <Head>
            {generateNextSeo({
                title,
                description,
                canonical: canonicalUrl,
                noindex,
                nofollow,
                openGraph: {
                    url: canonicalUrl,
                    title: title,
                    description: description,
                    images: [
                        {
                            url: ogImageUrl,
                            width: openGraphImage?.width ?? 1200,
                            height: openGraphImage?.height ?? 630,
                            alt: openGraphImage?.alt ?? title,
                            type: openGraphImage?.type ?? 'image/jpeg',
                        },
                    ],
                    siteName: siteName,
                    locale: 'es_ES',
                },
                twitter: {
                    handle: '@quejuegoregalar',
                    site: '@quejuegoregalar',
                    cardType: 'summary_large_image',
                },
                additionalMetaTags: keywords ? [
                    {
                        name: 'keywords',
                        content: keywords,
                    },
                ] : [],
            })}

            {/* Structured Data - WebSite */}
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify({
                        '@context': 'https://schema.org',
                        '@type': 'WebSite',
                        url: siteDomain,
                        name: siteName,
                        publisher: {
                            '@type': 'Organization',
                            name: siteName,
                            url: siteDomain,
                        },
                        description: 'Plataforma de recomendación de juegos de mesa usando IA para ayudar a encontrar el regalo perfecto.',
                        inLanguage: 'es-ES',
                    }),
                }}
            />
            {/* Structured Data - WebPage */}
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify({
                        '@context': 'https://schema.org',
                        '@type': 'WebPage',
                        url: canonicalUrl,
                        name: title,
                        isPartOf: {
                            '@type': 'WebSite',
                            url: siteDomain,
                            name: siteName,
                        },
                        description: description,
                    }),
                }}
            />
        </Head>
    );
};

export default PageHead;
