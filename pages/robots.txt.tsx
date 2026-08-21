import { GetServerSideProps } from 'next';
import { getSiteDomain } from '@lib/seo';

function generateRobotsTxt() {
  const baseUrl = getSiteDomain();

  return `# https://quejuegoregalar.com/robots.txt
#
# Se ha eliminado la lista de crawlers obsoletos (Teleport, WebZIP, MSIECrawler,
# CNCDialer...): eran 50 líneas bloqueando agentes de hace veinte años, mientras
# no había ningún Disallow para las rutas que sí conviene excluir.

User-agent: *
Allow: /

# Endpoints de API: no son contenido.
Disallow: /api/

# Panel de administración y su acceso.
Disallow: /app/
Disallow: /login

# Páginas que dependen de sessionStorage: un rastreador solo vería el estado
# vacío. Se refuerza con la cabecera X-Robots-Tag en next.config.ts.
Disallow: /products
Disallow: /results

# No hay parámetros de URL que generen contenido distinto, así que se evita que
# se rastreen variantes con query string del recomendador.
Disallow: /chat?

Sitemap: ${baseUrl}/sitemap.xml
`;
}

const RobotsTxt = () => {
  // getServerSideProps will do the heavy lifting
  return null;
};

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  const robotsTxt = generateRobotsTxt();

  res.setHeader('Content-Type', 'text/plain');
  res.write(robotsTxt);
  res.end();

  return {
    props: {},
  };
};

export default RobotsTxt;
