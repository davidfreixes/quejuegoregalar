/**
 * FAQ ampliado para SEO: 15 preguntas con intención comercial e informativa.
 * Sincronizado con generateFAQPageJsonLd (JSON-LD FAQPage) para rich snippets.
 * Ver docs/SEO_ESTRATEGIA_CONTENIDOS.md sección 4.
 */
export interface FAQItem {
  question: string;
  answer: string;
}

export const faqs: FAQItem[] = [
  {
    question: '¿Qué juego de mesa regalar?',
    answer:
      'QueJuegoRegalar te ayuda a encontrar el juego perfecto para regalar. Responde 5 preguntas sobre la persona, edad, número de jugadores y preferencias. Nuestra IA analiza miles de juegos de BoardGameGeek y te da recomendaciones personalizadas en menos de 60 segundos, sin necesidad de saber nada sobre juegos de mesa.',
  },
  {
    question: '¿Cuál es el mejor juego de mesa para regalar?',
    answer:
      'No hay un "mejor juego" universal; depende de la persona, edad y preferencias. QueJuegoRegalar te ayuda a encontrar el mejor juego específico para cada situación. Solo recomendamos juegos con ratings altos verificados en BoardGameGeek, garantizando calidad probada por miles de jugadores.',
  },
  {
    question: '¿Qué juego de mesa regalar a un niño?',
    answer:
      'Para niños, recomendamos juegos adaptados a su edad y nivel. La herramienta pregunta la edad del niño y genera recomendaciones apropiadas. Todos los juegos recomendados tienen ratings verificados de BoardGameGeek y están disponibles en Amazon España.',
  },
  {
    question: '¿Qué juego de mesa regalar a una pareja?',
    answer:
      'Para parejas hay excelentes opciones para dos jugadores. La IA considera número de jugadores, duración preferida y tipo de juego (estrategia, cooperativo, etc.) para recomendar los mejores títulos. El proceso toma menos de 60 segundos y es gratuito.',
  },
  {
    question: '¿Qué juego de mesa regalar en Navidad?',
    answer:
      'QueJuegoRegalar funciona para Navidad, Reyes, cumpleaños, aniversarios o cualquier ocasión. La herramienta se adapta a distintas edades, grupos y niveles. Responde 5 preguntas y obtendrás recomendaciones personalizadas en menos de un minuto.',
  },
  {
    question: '¿Dónde comprar juegos de mesa baratos?',
    answer:
      'Cada recomendación incluye enlaces directos a Amazon España para comprar los juegos al mejor precio. Los enlaces son de afiliados y ayudan a mantener el servicio gratuito. Los juegos recomendados están disponibles para compra inmediata con entrega rápida.',
  },
  {
    question: '¿Cómo elegir un juego de mesa?',
    answer:
      'Elegir un juego de mesa puede ser abrumador. QueJuegoRegalar lo simplifica: responde preguntas sobre edad, número de jugadores, duración y preferencias. La IA analiza la base de datos de BoardGameGeek y te devuelve las mejores opciones personalizadas.',
  },
  {
    question: '¿Qué juegos de mesa son los más populares?',
    answer:
      'Los más populares varían según categorías y preferencias. Accedemos a los rankings oficiales de BoardGameGeek. Puedes ver los tops por categoría (familia, estrategia, party, etc.) en nuestra plataforma.',
  },
  {
    question: '¿Es gratis usar QueJuegoRegalar?',
    answer:
      'Sí. QueJuegoRegalar es completamente gratuito. No hay costes ocultos ni suscripciones. Puedes usar la herramienta todas las veces que quieras. El servicio se mantiene gracias a enlaces de afiliado a Amazon.',
  },
  {
    question: '¿Cuánto tiempo tarda en dar recomendaciones?',
    answer:
      'Menos de 60 segundos. Responder las 5 preguntas lleva unos 30-45 segundos, y la IA genera las recomendaciones en tiempo real. En menos de un minuto tendrás una lista de juegos con toda la información necesaria.',
  },
  {
    question: '¿Los juegos están disponibles en Amazon?',
    answer:
      'Sí. Todas las recomendaciones enlazan a Amazon España. Puedes comprar directamente, ver precio y disponibilidad. Usamos enlaces de afiliado; a ti no te cuesta más.',
  },
  {
    question: '¿Puedo usar la herramienta para regalos de empresa o eventos?',
    answer:
      'Sí. Sirve para regalos corporativos, eventos o sorteos. Indica número de jugadores, edades y tipo de partida para obtener ideas de juegos de mesa adecuados.',
  },
  {
    question: '¿Qué diferencia a QueJuegoRegalar de otras guías?',
    answer:
      'Combinamos IA con la base de datos de BoardGameGeek. Las recomendaciones son personalizadas (edad, jugadores, preferencias), actualizadas y enlazadas a Amazon para comprar al momento. Todo en menos de un minuto y gratis.',
  },
  {
    question: '¿Hay juegos de mesa para principiantes?',
    answer:
      'Sí. La herramienta permite indicar nivel de experiencia. Para principiantes recomendamos juegos bien valorados, fáciles de explicar y que enganchen desde la primera partida.',
  },
  {
    question: '¿Recomendáis juegos de mesa para dos jugadores?',
    answer:
      'Sí. Puedes filtrar por 2 jugadores. Hay muchas opciones para parejas o para jugar en casa a dúo, desde cooperativos hasta estrategia.',
  },
];
