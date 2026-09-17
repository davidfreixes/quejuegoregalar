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

# Disallow y noindex NO se combinan: son alternativas excluyentes.
#
# Disallow impide RASTREAR; noindex impide INDEXAR, y para obedecerlo el
# rastreador necesita poder pedir la página y leer la cabecera. Si se aplican los
# dos a la misma ruta, gana el Disallow, la cabecera no llega a leerse nunca y
# Google puede acabar indexando la URL a secas -sin título ni descripción, solo
# el enlace- que es justo el resultado que se quería evitar.
#
# Por eso aquí solo se bloquea lo que no debe rastrearse en absoluto. Las rutas
# que deben quedar fuera del índice se gestionan con X-Robots-Tag en
# next.config.ts, y las variantes con query string, con la canónica.

# Endpoints de API: no son contenido y no hay nada que indexar.
Disallow: /api/

# Panel de administración. No necesita noindex: el proxy redirige a /login a
# quien no tenga sesión, así que un rastreador nunca recibe contenido.
Disallow: /app/

# /login, /products y /results NO se bloquean aquí a propósito: llevan
# X-Robots-Tag: noindex en next.config.ts y hay que dejar que se lea.
#
# /chat?context=... tampoco: esas variantes son los CTA internos de la portada,
# las guías y los tops, y bloquearlas cortaba el rastreo de enlaces que el resto
# del trabajo de SEO quería que se siguieran. El contenido duplicado ya lo
# resuelve PageHead, que construye la canónica con router.pathname y deja fuera
# la query string, así que todas apuntan a /chat.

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
