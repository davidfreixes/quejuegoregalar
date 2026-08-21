import Head from 'next/head';
import { useRouter } from 'next/router';
import { generateNextSeo } from 'next-seo/pages';
import { getSiteDomain, getSiteName } from '@lib/seo';
import { buildPageSchemaGraph } from '@lib/utils/page-schema';

export interface OpenGraphImage {
    url?: string;
    width?: number;
    height?: number;
    alt?: string;
    type?: string;
}

/** Schema completo con @graph para una sola inyección por página. */
export interface PageSchemaGraph {
    '@context': string;
    '@graph': object[];
}

export interface BreadcrumbItem {
    name: string;
    url: string;
}

interface PageHeadProps {
    title: string;
    description?: string;
    fullUrl?: string;
    openGraphImage?: OpenGraphImage;
    /** URL absoluta de imagen principal para WebPage/ImageObject schema (ej. hero u OG). */
    primaryImageUrl?: string;
    domain?: string;
    noindex?: boolean;
    nofollow?: boolean;
    keywords?: string;
    /** Schema ya construido (ej. home con SoftwareApplication, FAQ, HowTo). Si se pasa, se usa este y no se construye por defecto. */
    pageSchema?: PageSchemaGraph;
    /** Items para BreadcrumbList en el graph (guías, top-10, etc.). */
    breadcrumbItems?: BreadcrumbItem[];
}

const PageHead = ({
    title,
    description = 'Encuentra el juego de mesa perfecto para regalar usando inteligencia artificial. Recomendaciones personalizadas basadas en edad, gustos y preferencias.',
    fullUrl,
    openGraphImage,
    primaryImageUrl,
    domain,
    noindex = false,
    nofollow = false,
    keywords,
    pageSchema,
    breadcrumbItems,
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
                // La prop `keywords` se acepta todavía para no tocar las 20
                // llamadas que la pasan, pero ya no se emite: la meta keywords
                // no la usa ningún buscador.
                additionalMetaTags: [],
            })}

            {/* Structured Data: un solo script con @graph por página */}
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify(
                        pageSchema ?? buildPageSchemaGraph({
                            baseUrl: siteDomain,
                            siteName,
                            pageUrl: canonicalUrl,
                            title,
                            description,
                            primaryImageUrl,
                            breadcrumbItems,
                        })
                    ),
                }}
            />
        </Head>
    );
};

export default PageHead;
