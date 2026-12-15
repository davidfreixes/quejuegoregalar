// Base de datos local de productos populares de juegos de mesa
// Puedes actualizar este archivo manualmente con productos reales de Amazon

export interface ProductData {
  gameName: string; // Nombre del juego (puede ser parcial para matching)
  asin: string; // ASIN de Amazon
  title: string; // Título corto para mostrar en el front
  description?: string; // Descripción completa para ayudar a la IA (no se muestra en el front)
  price?: string;
  imageUrl?: string;
  amazonUrl: string; // URL sin tag de afiliado (se agregará automáticamente)
  delivery?: string;
  rating?: number;
  reviewsCount?: number;

  // Características de filtrado
  ageRange: string[]; // ['2-4', '5-7', '8-11', '12+', 'familia']
  minPlayers: number;
  maxPlayers: number;
  minDuration: number; // minutos
  maxDuration: number; // minutos
  experienceLevel: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  feeling: string[]; // ['strategy', 'puzzle', 'competitive', 'cooperative', 'party']
  theme: string[]; // ['fantasy', 'sci-fi', 'adventure', 'mystery', 'nature', 'historical', 'sports']
  priceRange: '<20' | '20-30' | '30-45' | '45+';
}

// Base de datos de productos populares
export const PRODUCTS_DATABASE: ProductData[] = [
  {
    gameName: 'Catan',
    asin: 'B006CZ0LGA',
    title: 'Catan - Juego de Mesa (Nueva Portada 2025)',
    description:
      'Devir - Catan | Juego de Mesa de Estrategia y Comercio, 3-4 jugadores, Juego Clásico Familiar y con Amigos, Recursos y Negociación para Familia y Amigos, Nueva Portada 2025 (BGCATAN). Premio Spiel des Jahres 1995. Un juego que implica atención y estrategia. Duración aproximada de la partida 75 min. Recomendado para 3 o 4 jugadores. Edad recomendada +10 años.',
    price: '37.86€',
    imageUrl: '/img/products/catan.jpg',
    amazonUrl: 'https://amzn.to/4mBRshT',
    delivery: 'Entrega rápida',
    rating: 4.8,
    reviewsCount: 10160,
    ageRange: ['12+', 'familia'],
    minPlayers: 3,
    maxPlayers: 4,
    minDuration: 60,
    maxDuration: 90,
    experienceLevel: 'intermediate',
    feeling: ['strategy', 'competitive'], // Estrategia y planificación
    theme: ['historical'], // Época histórica/colonización
    priceRange: '30-45',
  },
  {
    gameName: 'Ticket to Ride',
    asin: 'B000809OAO',
    title: 'Ticket to Ride Europa - Juego de Mesa',
    description:
      'Days of Wonder - Ticket to Ride Europe Board Game. Edades 8+. Para 2 a 5 jugadores. Tiempo de juego promedio 30-60 minutos. Ticket to Ride Europa es un completo, nuevo juego y no requiere de la versión original. Premio Internacional de jugador ganador 2005 (Estrategia General - Multiplayer). Nominado en 2005 la selección de Viena Academia Game (Austria). 2006 Juego Familiar del Año en Noruega.',
    price: '46.90€',
    imageUrl: '/img/products/ticket-to-ride.jpg',
    amazonUrl: 'https://amzn.to/4tfPo1m',
    delivery: 'Entrega rápida',
    rating: 4.8,
    reviewsCount: 14223,
    ageRange: ['8-11', '12+', 'familia'],
    minPlayers: 2,
    maxPlayers: 5,
    minDuration: 30,
    maxDuration: 60,
    experienceLevel: 'beginner',
    feeling: ['strategy', 'competitive'],
    theme: ['historical'], // Época histórica/ferrocarriles
    priceRange: '45+',
  },
  {
    gameName: 'Azul',
    asin: 'B0CK5QLFXW',
    title: 'Azul Mini - Juego de Mesa Portátil',
    description:
      'Azul Mini juego de mesa, diversión portátil de colocación de azulejos, juego de estrategia para niños y adultos, a partir de 8 años, 2-4 jugadores, 30-45 minutos de tiempo de juego. Juego clásico, diversión portátil: disfruta del querido juego de colocación de azulejos Azul en una edición compacta y fácil de viajar. Azul Mini es portátil y rápido de configurar, perfecto para jugar en coches, trenes, aviones, junto a la piscina o mientras esperas en la fila. Estrategia de colocación de azulejos: compite por puntuaciones altas reclamando y organizando azulejos estratégicamente en tu tablero. Mini mosaicos artesanales: los coloridos mini azulejos cuentan con la misma gran sensación táctil de los componentes clásicos de Azul, ¡solo que más pequeños! Conveniente para viajar: las tablas de jugador cuentan con un rastreador de puntuación integrado.',
    price: '26.99€',
    imageUrl: '/img/products/azul.jpg',
    amazonUrl: 'https://amzn.to/41I7U6A',
    delivery: 'Entrega rápida',
    rating: 4.8,
    reviewsCount: 800,
    ageRange: ['8-11', '12+', 'familia'],
    minPlayers: 2,
    maxPlayers: 4,
    minDuration: 30,
    maxDuration: 45,
    experienceLevel: 'beginner',
    feeling: ['puzzle', 'strategy', 'competitive'],
    theme: ['historical'], // Época histórica/artesanía portuguesa
    priceRange: '20-30',
  },
  {
    gameName: 'Codenames',
    asin: 'B014Q1XX9S',
    title: 'Codenames - Juego de Mesa',
    description:
      'Czech Games Edition - Codenames | 2-4 Jugadores | Inglés. Juego de mesa tipo educativo, modo multijugador para 2 a 8 jugadores. Componentes: 16 cartas de agente en dos colores, 1 tarjeta de agente doble, 7 tarjetas de espectador inocente, 1 tarjeta de asesino, 40 tarjetas clave, 1 libro de reglas, 1 soporte para tarjetas, 1 temporizador y 200 tarjetas con 400 nombres en clave.',
    price: '22.58€',
    imageUrl: '/img/products/codenames.jpg',
    amazonUrl: 'https://amzn.to/48YZZFN',
    delivery: 'Entrega rápida',
    rating: 4.8,
    reviewsCount: 37596,
    ageRange: ['12+', 'familia'],
    minPlayers: 2,
    maxPlayers: 8,
    minDuration: 15,
    maxDuration: 30,
    experienceLevel: 'beginner',
    feeling: ['party', 'puzzle'], // Party/social - deducción y risas
    theme: ['mystery'], // Detectives y misterios
    priceRange: '20-30',
  },
  {
    gameName: 'Wingspan',
    asin: 'B07YQ641NQ',
    title: 'Wingspan - Juego de Mesa (2ª Edición)',
    description:
      'Stonemaier Games Wingspan 2nd Edition Boardgame. Wingspan es un juego de mesa competitivo, de peso medio, impulsado por tarjetas, construcción de motor de la diseñadora Elizabeth Hargrave y Stonemaier Games. En la envergadura, los jugadores son entusiastas de las aves: investigadores, observadores de aves, ornitólogos y coleccionistas, que buscan descubrir y atraer a los mejores pájaros a tu red de conservas de vida silvestre. Obtén fichas de comida a través de dados personalizados en una torre de dados de comedero para pájaros. Coloca huevos con miniaturas de huevos en una variedad de colores. Dibuja de cientos de cartas de pájaros únicas y juega. Componentes: Cartas, Dados, Fichas.',
    price: '55.21€',
    imageUrl: '/img/products/wingspan.jpg',
    amazonUrl: 'https://amzn.to/4tergfA',
    delivery: 'Entrega rápida',
    rating: 4.8,
    reviewsCount: 16406,
    ageRange: ['12+'],
    minPlayers: 1,
    maxPlayers: 5,
    minDuration: 40,
    maxDuration: 70,
    experienceLevel: 'intermediate',
    feeling: ['puzzle', 'strategy', 'competitive'], // Puzzle/estrategia
    theme: ['nature'], // Animales y naturaleza/aves
    priceRange: '45+',
  },
  {
    gameName: 'Pandemic',
    asin: 'B07DDN6QGP',
    title: 'Pandemic - Juego de Mesa Cooperativo',
    description:
      'Asmodee - Pandemic, Juego de Mesa, Cooperativo, A Partir de 8 Años, De 2 a 4 Jugadores, 45 Minutos por Partida, Español. Como miembros de un equipo especializado en la contención de enfermedades, deberéis controlar la expansión de cuatro plagas mortales mientras intentáis descubrir sus respectivas curas. Para conseguirlo tus compañeros y tú tendréis que viajar a lo largo y ancho del globo, tratando a los infectados y buscando los recursos necesarios para sintetizar cada una de las curas. Si queréis triunfar en esta misión, deberéis trabajar unidos.',
    price: '28.39€',
    imageUrl: '/img/products/pandemic.jpg',
    amazonUrl: 'https://amzn.to/4tkBISN',
    delivery: 'Entrega rápida',
    rating: 4.8,
    reviewsCount: 775,
    ageRange: ['12+', 'familia'],
    minPlayers: 2,
    maxPlayers: 4,
    minDuration: 45,
    maxDuration: 60,
    experienceLevel: 'intermediate',
    feeling: ['cooperative', 'puzzle'],
    theme: ['adventure'], // Exploración y aventuras/viajar por el mundo
    priceRange: '20-30',
  },
  {
    gameName: 'Splendor',
    asin: 'B0D8V1G1RC',
    title: 'Splendor - Juego de Mesa (Nueva Edición)',
    description:
      'Asmodee - Splendor | Nueva Edición | Juego Familiar Estratégico | A Partir de 10 Años | De 2 a 4 Jugadores | 30 Minutos por Partida | Español. Diseño nuevo y mejorado: Disfruta del diseño completamente renovado de Splendor, compatible con expansiones anteriores. Incluye un manual de reglas simplificado y un almacenamiento de caja más intuitivo. Juego rápido y estratégico: Splendor es un juego estratégico y rápido que mantiene la emoción en cada turno con acciones únicas y rápidas. Desarrolla estrategias ganadoras: Recolecta gemas y adquiere cartas para construir tu prestigio. Componentes y arte impresionantes: Incluye 40 fichas personalizadas de alta calidad, 90 cartas de desarrollo y hermosas ilustraciones de Paul Vérité. Perfecto para noches en familia: Diseñado para 2-4 jugadores y recomendado para mayores de 10 años, con una duración aproximada de 40 minutos.',
    price: '30.45€',
    imageUrl: '/img/products/splendor.jpg',
    amazonUrl: 'https://amzn.to/4cRXSWB',
    delivery: 'Entrega rápida',
    rating: 4.9,
    reviewsCount: 32,
    ageRange: ['12+', 'familia'],
    minPlayers: 2,
    maxPlayers: 4,
    minDuration: 30,
    maxDuration: 45,
    experienceLevel: 'beginner',
    feeling: ['competitive', 'strategy'], // Competir
    theme: ['historical'], // Época histórica/renacimiento
    priceRange: '20-30',
  },
  {
    gameName: '7 Wonders',
    asin: 'B08GMD6ZGK',
    title: '7 Wonders - Juego de Mesa (Nueva Edición)',
    description:
      'Asmodee 7 Wonders, Juego de Civilizaciones Ganador de Varios Premios, Juego de Mesa a Partir de 10 Años, de 3 a 7 Jugadores, 30 Minutos por Partida, Español. Juego mítico: El juego de mesa con más de un millón de ejemplares vendidos vuelve en una edición totalmente nueva. Ponte al frente de una de las siete grandes ciudades del mundo antiguo y deja tu huella en la historia de las civilizaciones. Experiencia de juego inmersiva: Este juego de estrategia te propone desarrollar tu ciudad multiplicando los descubrimientos científicos, las conquistas militares, los acuerdos comerciales y los edificios prestigiosos para llevar a tu civilización a la gloria. Apto para adolescentes y adultos: Es un juego de mesa apto para niños a partir de 10 años. De 3 a 7 jugadores, podrás disputar partidas trepidantes en familia o con amigos.',
    price: '37.58€',
    imageUrl: '/img/products/7-wonders.jpg',
    amazonUrl: 'https://amzn.to/4vBUwOS',
    delivery: 'Entrega rápida',
    rating: 4.7,
    reviewsCount: 411,
    ageRange: ['8-11', '12+', 'familia'],
    minPlayers: 3,
    maxPlayers: 7,
    minDuration: 30,
    maxDuration: 45,
    experienceLevel: 'intermediate',
    feeling: ['strategy', 'competitive'], // Estrategia y planificación
    theme: ['historical'], // Época histórica/civilizaciones antiguas
    priceRange: '30-45',
  },
  {
    gameName: 'Dixit',
    asin: 'B0CGJHPD2K',
    title: 'Dixit Disney - Juego de Mesa',
    description:
      'Asmodee - Dixit Disney | Juego de Mesa de Imaginación y Creatividad Ganador de Varios Premios | A Partir de 8 Años | De 3 a 6 Jugadores | 30 Minutos por Partida | Español y Portugués. Dixit y Disney: Un nuevo Dixit independiente con 84 nuevas cartas maravillosas, basado en las famosas películas de Disney y Pixar, desde Blancanieves a Red. Un juego de mesa encantador: ¡Una imagen vale más que mil palabras! Descubre 84 ilustraciones oníricas en cartas grandes e interpreta estas enigmáticas imágenes. Objetivo del juego: Un jugador narrador elige una carta de su mano y enuncia un tema relacionado con la ilustración. Los demás jugadores eligen una carta de su mano que les evoque ese tema. Se barajan y se revelan todas las imágenes: los jugadores deben encontrar la carta del narrador. Juego creativo: Este juego conserva el aspecto creativo y subjetivo de Dixit Classic. Ideal para reuniones familiares, fiestas con amigos y como regalo para entusiastas de los juegos de mesa o los fans de Disney.',
    price: '30.99€',
    imageUrl: '/img/products/dixit.jpg',
    amazonUrl: 'https://amzn.to/4vFMTXP',
    delivery: 'Entrega rápida',
    rating: 4.8,
    reviewsCount: 157,
    ageRange: ['8-11', '12+', 'familia'],
    minPlayers: 3,
    maxPlayers: 6,
    minDuration: 30,
    maxDuration: 45,
    experienceLevel: 'beginner',
    feeling: ['party'], // Party/social - creatividad y risas
    theme: ['fantasy'], // Magia y fantasía/imaginación
    priceRange: '30-45',
  },
  {
    gameName: 'Carcassonne',
    asin: 'B00W5LCL8G',
    title: 'Carcassonne - Juego de Mesa (Nueva Edición)',
    description:
      'Devir - Carcassonne, Juego de Mesa, Familiar o con Amigos, a Partir de 8 años. Juego de mesa estratégico ideal para jugar en familia o con amigos. Número de jugadores: 2-5. Edad recomendada: 7 años y más. Duración aproximada de la partida: 35 min. Incluye reglamento y piezas de juego. Material: Cartón y madera. Tema: Historia.',
    price: '26.49€',
    imageUrl: '/img/products/carcassonne.jpg',
    amazonUrl: 'https://amzn.to/4sMX8XE',
    delivery: 'Entrega rápida',
    rating: 4.8,
    reviewsCount: 2596,
    ageRange: ['8-11', '12+', 'familia'],
    minPlayers: 2,
    maxPlayers: 5,
    minDuration: 30,
    maxDuration: 45,
    experienceLevel: 'beginner',
    feeling: ['competitive', 'strategy'], // Competir
    theme: ['historical'], // Época histórica/medieval
    priceRange: '20-30',
  },
  {
    gameName: 'King of Tokyo',
    asin: 'B01MAY918M',
    title: 'King of Tokyo - Juego de Mesa',
    description:
      'Devir - King of Tokyo, Juego de Mesa Divertido con Amigos, 8 años. Tipo de producto: juego de mesa. Número de jugadores: 2-6. Duración aproximada de la partida: 30 min. Edad recomendada: 8 años y más. Juego adecuado para pasar el tiempo libre. Tema: Animales. Incluye tablero y componentes de juego.',
    price: '35.00€',
    imageUrl: '/img/products/king-of-tokyo.jpg',
    amazonUrl: 'https://amzn.to/42gBtfD',
    delivery: 'Entrega rápida',
    rating: 4.7,
    reviewsCount: 456,
    ageRange: ['8-11', '12+', 'familia'],
    minPlayers: 2,
    maxPlayers: 6,
    minDuration: 30,
    maxDuration: 45,
    experienceLevel: 'beginner',
    feeling: ['party', 'competitive'], // Party/social
    theme: ['fantasy'], // Magia y fantasía/monstruos
    priceRange: '30-45',
  },
  {
    gameName: 'Sushi Go',
    asin: 'B00PY78UCO',
    title: 'Sushi Go - Juego de Cartas',
    description:
      'Devir - Sushi Go, Juego de Cartas, Juego de Mesa con Amigos y para Fiestas, a Partir de 8 años (BGSUSHI). 🍣 Juego rápido y adictivo – Partidas de solo 15 minutos llenas de diversión, perfectas para cualquier ocasión. 👨‍👩‍👧‍👦 Diversión para todos – De 2 a 5 jugadores, ideal para familias, reuniones con amigos o noches de juegos. 🎴 Fácil de aprender – Reglas sencillas que permiten empezar a jugar en pocos minutos, incluso con niños. 🇯🇵 Temática deliciosa – Cartas ilustradas con sushi, tempura, gyozas y más, que aportan un toque original y atractivo. 🏆 Estrategia ligera – Combina cartas para sumar puntos, bloquea a tus rivales y conviértete en el ganador.',
    price: '9.99€',
    imageUrl: '/img/products/sushi-go.jpg',
    amazonUrl: 'https://amzn.to/4vAel9v',
    delivery: 'Entrega rápida',
    rating: 4.7,
    reviewsCount: 4367,
    ageRange: ['8-11', '12+', 'familia'],
    minPlayers: 2,
    maxPlayers: 5,
    minDuration: 15,
    maxDuration: 20,
    experienceLevel: 'beginner',
    feeling: ['party', 'competitive'],
    theme: ['nature'], // Animales y naturaleza/comida
    priceRange: '<20',
  },
  {
    gameName: 'Love Letter',
    asin: 'B0DQVFH25B',
    title: 'Love Letter - Juego de Cartas',
    description:
      'Z-Man Games, Love Letter, Juego de conocedores, Juego de Cartas, 2-6 Jugadores, a Partir de 10 años, 15 Minutos. En el rápido juego de cartas Love Letter compite por el favor de la princesa que busca la pareja perfecta y confidente para su tiempo como regente del país. Con los efectos de tus cartas jugadas, intentas ganar información sobre las cartas de mano de tus compañeros o asegurarte de que se eliminen. Al final, el jugador con la carta más alta gana o el jugador que aún no se ha eliminado. Juego rápido y fácil, perfecto para jugadores de todas las edades. En la bolsa de tela con cordón es fácil de transportar y también se puede jugar de viaje y al aire libre.',
    price: '16.47€',
    imageUrl: '/img/products/love-letter.jpg',
    amazonUrl: 'https://amzn.to/4vFz5fO',
    delivery: 'Entrega rápida',
    rating: 4.6,
    reviewsCount: 17,
    ageRange: ['12+', 'familia'],
    minPlayers: 2,
    maxPlayers: 6,
    minDuration: 15,
    maxDuration: 20,
    experienceLevel: 'beginner',
    feeling: ['party', 'competitive'], // Party/social
    theme: ['historical'], // Época histórica/medieval
    priceRange: '<20',
  },
  {
    gameName: 'The Resistance',
    asin: 'B008EJT72G',
    title: 'La Resistencia - Juego de Mesa',
    description:
      'Devir - La Resistencia, Juego de Mesa con Amigos, 12 años (BGHRESI). Juego de identidades secretas, deducción y engaño con gran interacción. Incluye una expansión: "la trama se complica". Duración aproximada de la partida 30 minutos. Los jugadores son miembros de la resistencia. Idioma principal: español.',
    price: '24.80€',
    imageUrl: '/img/products/the-resistance.jpg',
    amazonUrl: 'https://amzn.to/3QO98ux',
    delivery: 'Entrega rápida',
    rating: 4.6,
    reviewsCount: 190,
    ageRange: ['12+'],
    minPlayers: 5,
    maxPlayers: 10,
    minDuration: 30,
    maxDuration: 45,
    experienceLevel: 'intermediate',
    feeling: ['party', 'puzzle'], // Party/social - deducción y risas
    theme: ['sci-fi'], // Espacio y futuro/distorsión
    priceRange: '20-30',
  },
  {
    gameName: 'Mysterium',
    asin: 'B0FN8RGJ9M',
    title: 'Mysterium - Juego de Mesa',
    description:
      "Asmodee Mysterium, Juego de Mesa Premiado de Misterio y Cooperativo, A Partir de 10 Años, De 2 a 7 Jugadores, 42 Minutos por Partida, En Español y Portugués. JUEGO DE INVESTIGACIÓN PARANORMAL: Mysterium es un juego de mesa de investigación y ambientación que te transporta a una mansión encantada. Como médiums, debes interpretar las pistas enviadas por el fantasma y reconstruir los hechos del crimen para desvelar el misterio. UN JUEGO COOPERATIVO ÚNICO E INMERSIVO: Mysterium es un juego tématico asimétrico en el que los jugadores deben cooperar, pero tienen diferentes niveles de conocimiento. Un jugador interpreta al fantasma, mientras que todos los demás encarnan a los médiums. TODOS PIERDEN O TODOS GANAN: Comunicad y compartid vuestras intuiciones para interpretar las cartas de visión y descubrid quién es el asesino, el lugar del crimen y el arma utilizada. Todos pierden o todos ganan este juego. Los jugadores están unidos por un mismo objetivo: descubrir la verdad sobre la muerte del fantasma que acecha la mansión y darle paz. UN JUEGO INFINITO Y ESCENARIOS VARIADOS: Este juego de mesa ofrece muchas combinaciones posibles para el asesino, el lugar del crimen y el arma, lo que garantiza una gran variedad de partidas. Cada investigación es única y te permite poner a prueba tus habilidades psíquicas en cada ocasión. UNA EXPERIENCIA DE JUEGO EMOCIONANTE: Ganador del As d'Or 2016 como Mejor Juego del Año, Mysterium ofrece una aventura inmersiva en la que la tensión aumenta con cada turno. Accesible y cautivador, este juego cooperativo de deducción es perfecto para veladas entre amigos o familiares, ¡donde la colaboración y la intuición serán tus mejores aliados!",
    price: '37.99€',
    imageUrl: '/img/products/mysterium.jpg',
    amazonUrl: 'https://amzn.to/4tPP1ui',
    delivery: 'Entrega rápida',
    rating: 4.6,
    reviewsCount: 883,
    ageRange: ['12+', 'familia'],
    minPlayers: 2,
    maxPlayers: 7,
    minDuration: 42,
    maxDuration: 42,
    experienceLevel: 'intermediate',
    feeling: ['cooperative', 'puzzle'],
    theme: ['mystery'], // Detectives y misterios
    priceRange: '30-45',
  },
  {
    gameName: 'Patchwork',
    asin: 'B0FN8MF4J7',
    title: 'Patchwork - Juego de Mesa para 2',
    description:
      'Asmodee Patchwork, Juego de Mesa De Estrategia y Puzzle, A Partir de 8 Años, para 2 Jugadores, 30 Minutos por Partida, Español. 1 Elige un Parche. Los Parches requieren tiempo y Botones, pero también proporcionan beneficios. 2 Coloca el Parche en tu Colcha. 3 Optimiza el tiempo disponible y conserva todos los Botones que puedas para ganar la partida. DIVERSIÓN PARA TODAS LAS EDADES: óptimo para mayores de 8 años, Patchwork es un fantástico juego al estilo puzzle que encaja fácilmente en cualquier colección como un juego rápido y divertido. DISEÑADO POR UWE ROSENBERG: Del renombrado diseñador de muchos juegos populares, Patchwork ofrece reglas sencillas con una profunda estrategia en tan solo de 30 minutos de partida.',
    price: '24.99€',
    imageUrl: '/img/products/patchwork.jpg',
    amazonUrl: 'https://amzn.to/42ljSTG',
    delivery: 'Entrega rápida',
    rating: 4.6,
    reviewsCount: 227,
    ageRange: ['8-11', '12+', 'familia'],
    minPlayers: 2,
    maxPlayers: 2,
    minDuration: 30,
    maxDuration: 30,
    experienceLevel: 'beginner',
    feeling: ['puzzle', 'strategy'], // Puzzle/estrategia
    theme: ['historical'], // Época histórica/artesanía
    priceRange: '20-30',
  },
  {
    gameName: 'Terraforming Mars',
    asin: 'B086LJPRRY',
    title: 'Terraforming Mars - Juego de Mesa',
    description:
      'Stronghold Games Terraforming Mars - Juego de mesa para 2 a 5 jugadores, tableros y cartas independientes (SG-6005). Compite por diferentes hitos y premios que valen muchos VPS más de 200 proyectos diferentes para completar de 1 a 5 jugadores a partir de 12 años. Incluye: 1 folleto de reglas, 5 alfombrillas de ingresos, 17 tarjetas de corporación, 208 tarjetas de proyecto, 8 tarjetas de referencia, 200 marcadores de jugador en 5 colores (rojo, azul, amarillo, verde y negro) 200 marcadores de recursos en 3 denominaciones, bronce (1) plata (5) oro (10) 3 marcadores de parámetros globales, temperatura nivel de oxígeno generaciones (para variante individual) 9 Azulejos del océano 60 Greenery/City Tiles 11 azulejos especiales 1 ficha para el primer jugador.',
    price: '87.77€',
    imageUrl: '/img/products/terraforming-mars.jpg',
    amazonUrl: 'https://amzn.to/4cuE3mV',
    delivery: 'Entrega rápida',
    rating: 3.8,
    reviewsCount: 6,
    ageRange: ['12+'],
    minPlayers: 2,
    maxPlayers: 5,
    minDuration: 90,
    maxDuration: 120,
    experienceLevel: 'advanced',
    feeling: ['strategy', 'competitive'], // Estrategia y planificación
    theme: ['sci-fi'], // Espacio y futuro/Marte
    priceRange: '45+',
  },
  {
    gameName: 'Everdell',
    asin: 'B0792JY6G4',
    title: 'Everdell - Juego de Mesa (2ª Edición)',
    description:
      'Starling Games, Everdell 2nd Edition, Ages 10+, 1-4 Players, 40-80 Minute Playing Time. Desde Everfrost hasta Bellsong, han pasado muchos años pacíficos en Everdell, pero ha llegado el momento de que se establezcan nuevos territorios y se establezcan nuevas ciudades. Hay edificios para construir, personajes animados para conocer, eventos para organizar: tendrás un año ajetreado por delante. El sol brillará más en tu ciudad antes de que salga la luna de invierno. Everdell es un juego de colocación de trabajadores aerodinámico que cuenta con un mundo detallado realizado a través de impresionantes obras de arte. Utilizando una mecánica de construcción de mesas, los jugadores trabajarán para construir una ciudad de criaturas y construcciones. Everdell es fácil de aprender, pero ofrece una profundidad estratégica satisfactoria y una infinita rejugabilidad.',
    price: '70.36€',
    imageUrl: '/img/products/everdell.jpg',
    amazonUrl: 'https://amzn.to/48UibjO',
    delivery: 'Entrega rápida',
    rating: 4.8,
    reviewsCount: 3147,
    ageRange: ['12+'],
    minPlayers: 1,
    maxPlayers: 4,
    minDuration: 40,
    maxDuration: 80,
    experienceLevel: 'intermediate',
    feeling: ['puzzle', 'strategy', 'competitive'],
    theme: ['fantasy', 'nature'], // Magia y fantasía/animales fantásticos
    priceRange: '45+',
  },
  {
    gameName: 'The Crew',
    asin: 'B08CKZVY3X',
    title: 'La Tripulación (The Crew) - En Busca del Noveno Planeta',
    description:
      'Devir - La Tripulación (The Crew) : En Busca del Noveno Planeta, Juego de Mesa Cooperativo, Juego de Cartas, Juego Divertido y Ingenioso con Amigos (BGTRIPSP). Cooperativo puro, sin efecto líder. Sistema de juego tradicional, basado en los juegos clásicos de bazas. Cada partida es un reto superior a la anterior. Nominado al Kennerspiel des Jahres 2020 (Juego Experto del Año). Mecánicas: Gestión de la mano; juego de bazas; cooperativo.',
    price: '17.99€',
    imageUrl: '/img/products/the-crew.jpg',
    amazonUrl: 'https://amzn.to/3QOOZob',
    delivery: 'Entrega rápida',
    rating: 4.5,
    reviewsCount: 236,
    ageRange: ['12+', 'familia'],
    minPlayers: 3,
    maxPlayers: 5,
    minDuration: 20,
    maxDuration: 30,
    experienceLevel: 'beginner',
    feeling: ['cooperative', 'puzzle'], // Cooperativo puro
    theme: ['sci-fi'], // Espacio y futuro/exploración espacial
    priceRange: '<20',
  },
  {
    gameName: 'Cascadia',
    asin: 'B0D2JJM3XV',
    title: 'Cascadia - En el corazón de la Naturaleza',
    description:
      'Kosmos 682590 Cascadia - En el corazón de la Naturaleza, Juego del año 2022, Juego de Mesa con Elementos de Madera, Juego Familiar para 1-4 Personas a Partir de 10 años, Juego de Mesa. Ganador del Spiel des Jahres 2022. Juego de colocación de losetas con elementos de madera que combina estrategia y belleza natural.',
    price: '23.49€',
    imageUrl: '/img/products/cascadia.jpg',
    amazonUrl: 'https://amzn.to/4vTQGky',
    delivery: 'Entrega rápida',
    rating: 4.8,
    reviewsCount: 2113,
    ageRange: ['12+', 'familia'],
    minPlayers: 1,
    maxPlayers: 4,
    minDuration: 30,
    maxDuration: 45,
    experienceLevel: 'beginner',
    feeling: ['puzzle', 'strategy'],
    theme: ['nature'], // Animales y naturaleza
    priceRange: '20-30',
  },
  {
    gameName: 'Quacks of Quedlinburg',
    asin: 'B07KNH77DC',
    title: 'The Quacks of Quedlinburg - Juego de Mesa',
    description:
      'Quacks of Quedlinburg Board Game. Juegos con construcción de mazos, Juegos de tipo empujar su suerte. Juego familiar de construcción de mazos donde los jugadores preparan pociones arriesgándose a que exploten. Cada ronda, los jugadores sacan ingredientes de su bolsa para añadirlos a su olla, pero deben tener cuidado de no añadir demasiadas bombas de cereza blancas o su olla explotará.',
    price: '57.95€',
    imageUrl: '/img/products/quacks-of-quedlinburg.jpg',
    amazonUrl: 'https://amzn.to/4vytEPP',
    delivery: 'Entrega rápida',
    rating: 4.7,
    reviewsCount: 688,
    ageRange: ['12+', 'familia'],
    minPlayers: 2,
    maxPlayers: 4,
    minDuration: 45,
    maxDuration: 60,
    experienceLevel: 'beginner',
    feeling: ['party', 'competitive'], // Party/social - empujar su suerte
    theme: ['fantasy'], // Magia y fantasía/pociones
    priceRange: '45+',
  },
  {
    gameName: 'Agricola',
    asin: 'B097QHRVKL',
    title: 'Agricola - Juego de Mesa de Estrategia Ganador de Varios Premios',
    description:
      'EDICIÓN REVISADA: ¡La edición revisada de un juego de estrategia de fama mundial! LA TRAMA: Estamos en Europa Central, en el año 1670 d. C. Por fin ha desaparecido la plaga que llevaba siglos asolando la región, y el mundo civilizado vuelve a ponerse en marcha. OBJETIVO: Hay que labrar y sembrar los campos para recolectar los cultivos. La dieta básica se compone de gachas, pan y hortalizas, pero tras años de hambruna la carne empieza a ser cada vez más frecuente. CÓMO GANAR: Al final de la partida, el jugador más próspero será el ganador. Curiosamente, los animales que no te hayas comido contribuirán a tu fortuna. JUGADORES: De 1 a 4 jugadores, a partir de 12 años de edad.',
    price: '44.95€',
    imageUrl: '/img/products/agricola.jpg',
    amazonUrl: 'https://amzn.to/3QiXZSq',
    delivery: 'Entrega rápida',
    rating: 4.7,
    reviewsCount: 162,
    ageRange: ['12+'],
    minPlayers: 1,
    maxPlayers: 4,
    minDuration: 90,
    maxDuration: 90,
    experienceLevel: 'advanced',
    feeling: ['strategy', 'competitive'], // Estrategia y planificación
    theme: ['historical'], // Época histórica/granja medieval
    priceRange: '30-45',
  },
  {
    gameName: 'Puerto Rico',
    asin: 'B0B2F272SK',
    title: 'Puerto Rico 1897 - Juego de Mesa de Estrategia Inmersiva',
    description:
      'El año es 1897 d.C. Puerto Rico ha perdido los últimos restos del colonialismo y busca remodelarse para el mundo moderno. Como agricultor puertorriqueño independiente y terrateniente en esta nueva era, competirás con otros agricultores locales para contratar trabajadores, cultivar, vender y comerciar cultivos valiosos, así como construir infraestructura vital de la ciudad. ¿Acumularás más riqueza y prestigio que tus oponentes y te convertirás en el agricultor más próspero de la tierra? Este juego es adecuado para 2-5 jugadores, a partir de 12 años. Tiempo de juego: 90-120 minutos. Instrucciones claras: instrucciones de alta calidad, fáciles de entender que hacen que sea fácil empezar a jugar de inmediato. Gran valor de reproducción: para una experiencia de juego verdaderamente épica, todas las partes de la serie de juegos de construcción de mazos más vendida se pueden combinar.',
    price: '35.29€',
    imageUrl: '/img/products/puerto-rico.jpg',
    amazonUrl: 'https://amzn.to/4tmr120',
    delivery: 'Entrega rápida',
    rating: 4.3,
    reviewsCount: 75,
    ageRange: ['12+'],
    minPlayers: 2,
    maxPlayers: 5,
    minDuration: 90,
    maxDuration: 120,
    experienceLevel: 'advanced',
    feeling: ['strategy'],
    theme: ['historical'], // Época histórica/colonización
    priceRange: '30-45',
  },
  {
    gameName: 'Power Grid',
    asin: 'B07PGHSKXR',
    title: 'Alta Tensión Reenergizado',
    description:
      'Considerado uno de los mejores juegos de tablero de todos los tiempos creado por el reconocido autor alemán Friedemann Friese. En esta versión de Alta Tensión se incluyen pequeños cambios y mejoras en la experiencia de juego. Un juego de 2-6 jugadores. Tiempo estimado de partida: 90-120 minutos. Juego de tablero y estrategia.',
    price: '39.99€',
    imageUrl: '/img/products/power-grid.jpg',
    amazonUrl: 'https://amzn.to/4mARgiF',
    delivery: 'Entrega rápida',
    rating: 4.4,
    reviewsCount: 94,
    ageRange: ['12+'],
    minPlayers: 2,
    maxPlayers: 6,
    minDuration: 90,
    maxDuration: 120,
    experienceLevel: 'advanced',
    feeling: ['strategy', 'competitive'], // Estrategia y planificación
    theme: ['historical'], // Época histórica/industrial
    priceRange: '30-45',
  },
  {
    gameName: 'Gloomhaven',
    asin: 'B07ZL47469',
    title: 'Gloomhaven - Juego de Figuras',
    description:
      'Gloomhaven es un buceo escénarítico sin precedentes. Este dungeon-crawler en un mundo completo de fantasía ofrece 95 escenarios, más de 1500 cartas, 17 clases de personaje, múltiples opciones acompañadas de un sistema evolutivo, que hacen de cada campaña de Gloomhaven una experiencia única, una verdadera saga. Encarna un grupo de aventureros mercenarios. Cada una caracterizada por habilidades específicas y también por las razones que la han llevado a aventurarse en esta esquina perdida. Los jugadores tendrán que entrarse para enterrar las amenazas tapizadas en el fondo de donjones o ruinas olvidadas gracias a un innovador sistema de cartas que permite determinar sus acciones y el orden de juego. De este modo, ganarán experiencia y butina, descubrirán nuevos lugares para explorar y desarrollar una historia llena de rebotes y eventos alimentados por las decisiones de los jugadores. Empleado y aducido en todo el mundo, por una comunidad que crece constantemente, Gloomhaven es un juego excepcional, en más de un título: material abundante y de calidad, aventuras ricas y numerosas, una vida útil y una rejugabilidad nunca vista. Gloomhaven es el número 1 de BoardGameGeek desde hace varios años.',
    price: '151.33€',
    imageUrl: '/img/products/gloomhaven.jpg',
    amazonUrl: 'https://amzn.to/3QOYyn5',
    delivery: 'Entrega rápida',
    rating: 4.4,
    reviewsCount: 127,
    ageRange: ['12+'],
    minPlayers: 1,
    maxPlayers: 4,
    minDuration: 30,
    maxDuration: 120,
    experienceLevel: 'expert',
    feeling: ['cooperative', 'puzzle'],
    theme: ['fantasy', 'adventure'], // Magia y fantasía/exploración
    priceRange: '45+',
  },

  {
    gameName: 'Hanabi',
    asin: 'B089KSZ1D4',
    title: 'Hanabi - Juego de Cartas Cooperativo',
    description:
      'Cocktail Games - Hanabi es un sorprendente, increíble e innovador reto del laureado Antoine Bauza. En este juego cooperativo único, los jugadores trabajan codo con codo para crear un magnífico espectáculo pirotécnico. Sin embargo todos ellos tendrán que sujetar sus cartas al revés, ya que la pólvora, las mechas y los cohetes se han mezclado. Nadie consigue ver con tanto humo qué es lo que está manipulando, así que tendrás que dar a tus compañeros información de vital importancia. Incluye 54 cartas y 11 marcadores. De 2 a 5 jugadores, a partir de 8 años de edad, 25 minutos por partida.',
    price: '14.99€',
    imageUrl: '/img/products/hanabi.jpg',
    amazonUrl: 'https://amzn.to/3OPikOM',
    delivery: 'Entrega rápida',
    rating: 4.6,
    reviewsCount: 360,
    ageRange: ['8-11', '12+', 'familia'],
    minPlayers: 2,
    maxPlayers: 5,
    minDuration: 25,
    maxDuration: 25,
    experienceLevel: 'beginner',
    feeling: ['cooperative', 'puzzle'],
    theme: ['party'], // Espectáculo pirotécnico/fuegos artificiales
    priceRange: '<20',
  },
  {
    gameName: 'Sherlock Holmes',
    asin: 'B079Z8X5PY',
    title: 'Sherlock Holmes: Jack el Destripador y Aventuras en el West End',
    description:
      'Asmodee Space Cowboys - Sherlock Holmes es un juego cooperativo y de investigación donde tendrás que aclarar 10 casos en Londres. 4 de ellos en el distrito de Whitechapel, donde han asesinado a varias mujeres en el caso de Jack el Destripador; los otros 6 son en el distrito de West End y tienen en jaque a la policía Scotland Yard. Los jugadores harán todo lo posible para esclarecer los misterios, preguntando a los sospechosos, mirando periódicos y buscando en las calles algunas pistas. Podrás comparar tus dotes de detective con el maestro Sherlock Holmes. Incluye 2 planos (Londres y Whitechapel), 10 cuadernos de casos, 10 periódicos, 1 guía de Londres y un manual de instrucciones. De 1 a 8 jugadores, duración 90 minutos, a partir de 12 años.',
    price: '49.99€',
    imageUrl: '/img/products/sherlock-holmes.jpg',
    amazonUrl: 'https://amzn.to/4cB3DqD',
    delivery: 'Entrega rápida',
    rating: 4.6,
    reviewsCount: 176,
    ageRange: ['12+', 'familia'],
    minPlayers: 1,
    maxPlayers: 8,
    minDuration: 90,
    maxDuration: 90,
    experienceLevel: 'intermediate',
    feeling: ['cooperative', 'puzzle'],
    theme: ['mystery'], // Detectives y misterios
    priceRange: '45+',
  },
  {
    gameName: 'Dead of Winter',
    asin: 'B00HFKITJC',
    title: 'Dead of Winter: A Crossroads Game',
    description:
      'Plaid Hat Games / Fantasy Flight Games - Dead of Winter: A Crossroads Game pone de 2 a 5 jugadores en una pequeña colonia debilitada de sobrevivientes en un mundo donde la mayoría de la humanidad está muerta o enferma, monstruos que anhelan la carne. Cada jugador lidera una facción de sobrevivientes con docenas de personajes diferentes en el juego. Es un juego de supervivencia psicológica meta-cooperativo: los jugadores deben trabajar juntos hacia una condición de victoria común, pero para ganar cada jugador también debe completar su propio objetivo secreto personal. Este objetivo secreto puede incluir un traidor que busca sabotear la misión. Incluye cartas Crossroads que crean una experiencia narrativa inmersiva. De 2 a 5 jugadores, tiempo de reproducción de 45 a 210 minutos, a partir de 14 años.',
    price: '82.00€',
    imageUrl: '/img/products/dead-of-winter.jpg',
    amazonUrl: 'https://amzn.to/4cB3ELd',
    delivery: 'Entrega rápida',
    rating: 4.7,
    reviewsCount: 2165,
    ageRange: ['12+'],
    minPlayers: 2,
    maxPlayers: 5,
    minDuration: 45,
    maxDuration: 210,
    experienceLevel: 'advanced',
    feeling: ['cooperative', 'strategy'],
    theme: ['sci-fi', 'adventure'], // Post-apocalíptico/supervivencia zombies
    priceRange: '45+',
  },
  {
    gameName: 'Scythe',
    asin: 'B01MXL52X2',
    title: 'Scythe - Juego de Mesa de Estrategia',
    description:
      'Maldito Games - Scythe es un juego de tablero de estrategia militar ambientado en una historia alternativa de los años 1920. Los jugadores representan a distintas naciones en un mundo donde la Primera Guerra Mundial ha terminado y cada facción compite por el control del territorio y los recursos en la Europa del Este. Combina mecánicas de control de área, gestión de recursos, construcción de motor económico y combate asimétrico. Cada facción tiene habilidades únicas y diferentes caminos hacia la victoria. El juego destaca por su profundidad estratégica, su arte impresionante y sus miniaturas de mechs detalladas. De 1 a 5 jugadores, tiempo estimado de juego 90-120 minutos, a partir de 14 años.',
    price: '81.99€',
    imageUrl: '/img/products/scythe.jpg',
    amazonUrl: 'https://amzn.to/4cjVpnM',
    delivery: 'Entrega rápida',
    rating: 4.9,
    reviewsCount: 27,
    ageRange: ['12+'],
    minPlayers: 1,
    maxPlayers: 5,
    minDuration: 90,
    maxDuration: 120,
    experienceLevel: 'advanced',
    feeling: ['strategy', 'competitive'], // Estrategia y planificación
    theme: ['historical', 'sci-fi'], // Época histórica/alternativa steampunk
    priceRange: '45+',
  },
  {
    gameName: 'Harmonies',
    asin: 'B0CZXRBVHS',
    title: 'Harmonies - Juego de Mesa de Estrategia para Familias',
    description:
      'Libellud / Asmodee - Harmonies es un juego innovador donde utilizas fichas de colores para diseñar paisajes únicos y atraer animales, mezclando estrategia y arte en cada partida. Crea hábitats para animales y ecosistemas vibrantes. El juego ofrece mecánicas variadas con modo solitario, tableros reversibles y cartas de Espíritus de la Naturaleza, asegurando una experiencia rica y diversa. Destaca por sus hermosas ilustraciones de Maëva Da Silva y componentes de alta calidad que hacen de cada partida una obra de arte. Fomenta la reflexión sobre el equilibrio natural y estimula la imaginación. Accesible para niños desde 10 años, promueve el aprendizaje estratégico y momentos de calidad en familia o con amigos. De 1 a 4 jugadores, 30 minutos por partida, a partir de 10 años.',
    price: '34.99€',
    imageUrl: '/img/products/harmonies.jpg',
    amazonUrl: 'https://amzn.to/4vA4sIZ',
    delivery: 'Entrega rápida',
    rating: 4.8,
    reviewsCount: 59,
    ageRange: ['8-11', '12+', 'familia'],
    minPlayers: 1,
    maxPlayers: 4,
    minDuration: 30,
    maxDuration: 30,
    experienceLevel: 'beginner',
    feeling: ['strategy', 'puzzle'],
    theme: ['nature'], // Paisajes y ecosistemas naturales
    priceRange: '30-45',
  },
  {
    gameName: 'Gloomhaven Jaws of the Lion',
    asin: 'B09QSBTLKM',
    title:
      'Gloomhaven Fauces del león - Juego de Mesa Cooperativo de Aventuras',
    description:
      'Gloomhaven: Fauces del León es un juego totalmente cooperativo de combate táctico en un mundo de fantasía único. Los jugadores asumen el papel de un grupo de aguerridos mercenarios que se abrirán paso a sangre y fuego en una campaña repleta de desafíos, sorpresas y elecciones constantes. Cada escenario ofrece combates tácticos sin dados contra enemigos totalmente automáticos, en los que el uso de la capacidad correcta en el momento adecuado puede significar la diferencia entre el éxito y el fracaso. No necesitas que nadie prepare la campaña ni lleve a los monstruos. De 1 a 4 jugadores, recomendado a partir de 14 años.',
    price: '59.00€',
    imageUrl: '/img/products/gloomhaven-jaws-of-the-lion.jpg',
    amazonUrl: 'https://amzn.to/3OskGTK',
    delivery: 'Entrega rápida',
    rating: 4.7,
    reviewsCount: 180,
    ageRange: ['12+'],
    minPlayers: 1,
    maxPlayers: 4,
    minDuration: 30,
    maxDuration: 120,
    experienceLevel: 'intermediate',
    feeling: ['cooperative', 'puzzle'],
    theme: ['fantasy', 'adventure'], // Magia y fantasía/aventuras
    priceRange: '45+',
  },
  {
    gameName: 'Terraforming Mars Ares Expedition',
    asin: 'B08QY2YYNH',
    title:
      'Terraforming Mars Ares Expedition Card Game - Edición Coleccionista',
    price: '47.25€',
    imageUrl: '/img/products/terraforming-mars-ares-expedition.jpg',
    amazonUrl: 'https://amzn.to/4u2oJoV',
    delivery: 'Entrega rápida',
    rating: 4.6,
    reviewsCount: 830,
    ageRange: ['12+'],
    minPlayers: 1,
    maxPlayers: 4,
    minDuration: 30,
    maxDuration: 60,
    experienceLevel: 'intermediate',
    feeling: ['strategy', 'puzzle'], // Motor de cartas con estrategia
    theme: ['sci-fi'], // Espacio y futuro/Marte
    priceRange: '45+',
  },
  {
    gameName: 'The Mind',
    asin: 'B07DQ66712',
    title: 'The Mind - con el Solo Ayuda de la Mente',
    description:
      'The Mind es más que un simple juego de cartas: es un experimento de telepatía. En The Mind se gana y se pierde todos juntos: si el equipo logra completar con éxito todos los niveles, gana la victoria. Si en cambio pierde la última vida, ha sido derrotada. Perfecto para jugar con tu pareja o con un pequeño grupo de amigos bien establecido: después de todo, estar en la misma longitud de onda no es para todos. Con la ayuda de la mente, The Mind te hará descubrir la experiencia de equipo más brillante que puedas vivir. Finalista del premio Spiel des Jahres 2018.',
    price: '10.47€',
    imageUrl: '/img/products/the-mind.jpg',
    amazonUrl: 'https://amzn.to/4cAuRgS',
    delivery: 'Entrega rápida',
    rating: 4.6,
    reviewsCount: 1843,
    ageRange: ['12+', 'familia'],
    minPlayers: 2,
    maxPlayers: 4,
    minDuration: 15,
    maxDuration: 20,
    experienceLevel: 'beginner',
    feeling: ['cooperative', 'puzzle'],
    theme: ['mystery'], // Detectives y misterios/telepatía
    priceRange: '<20',
  },
  {
    gameName: 'Just One',
    asin: 'B0FN8RF9C1',
    title: 'Just One - Juego para Fiestas Cooperativo',
    description:
      'EXPERIENCIA DE JUEGO COOPERATIVA: Just One es un juego de mesa cooperativo en el que los jugadores trabajan juntos para que otro jugador adivine la palabra. La comunicación clara y creativa es esencial para sumar puntos. JUEGO SENCILLO Y ACCESIBLE: Las reglas de Just One son fáciles de entender y el juego se puede preparar rápidamente. Esto lo convierte en una opción ideal para jugadores de todos los niveles, ya sean principiantes o experimentados. DESAFÍA TU CREATIVIDAD: El juego de cartas Just One te reta a encontrar una palabra que los demás jugadores puedan adivinar. Pero cuidado, hay una regla: ¡solo puedes dar una pista! IDEAL PARA FAMILIAS Y GRUPOS DE AMIGOS: Just One es un divertido juego de mesa que se puede jugar en familia o con amigos. Con partidas de unos 20 minutos, es ideal para una tarde de diversión. REJUGABILIDAD INFINITA: Just One ofrece 550 palabras diferentes, para una experiencia de juego variada en cada partida. Este juego cautivador pondrá a prueba tu espíritu de equipo y tu creatividad.',
    price: '25.95€',
    imageUrl: '/img/products/just-one.jpg',
    amazonUrl: 'https://amzn.to/4tOmwNu',
    delivery: 'Entrega rápida',
    rating: 4.7,
    reviewsCount: 598,
    ageRange: ['8-11', '12+', 'familia'],
    minPlayers: 3,
    maxPlayers: 7,
    minDuration: 20,
    maxDuration: 20,
    experienceLevel: 'beginner',
    feeling: ['cooperative', 'party'],
    theme: ['mystery'], // Detectives y misterios/palabras
    priceRange: '20-30',
  },
  {
    gameName: 'The World Game',
    asin: 'B09Q665R2F',
    title: 'The World Game - Juego de Cartas de Geografía',
    description:
      'Completo Juego de Cartas de Geografía - Incluye los 194 países y un mapa del mundo. Puede ser usado como tarjetas didácticas o de memoria. La información de los países es actualizada frecuentemente. Divertido Juego Familiar - Encuentra el dato más potente sobre el país y gana. Ejercita tu memoria y tu cerebro mientras juegas. Para Niños y Adultos - Para todas las etapas de aprendizaje. Uno de los mejores juegos de mesa educativos para niños de 7 años en adelante. Gran idea de regalo de cumpleaños/Navidad para niños y niñas adolescentes. Banderas, Capitales y Ubicación - Señala el país en el mapa, reconoce la bandera o nombra la capital. Un galardonado juguete de aprendizaje sobre el mundo. Divertido y Educativo - Cuanto más juegas, más aprendes. Llévatelo si vas de viaje o en coche. Para 2-6 jugadores. Versión española.',
    price: '23.99€',
    imageUrl: '/img/products/the-world-game.jpg',
    amazonUrl: 'https://amzn.to/3QNrOdW',
    delivery: 'Entrega rápida',
    rating: 4.6,
    reviewsCount: 2174,
    ageRange: ['8-11', '12+', 'familia'],
    minPlayers: 2,
    maxPlayers: 6,
    minDuration: 15,
    maxDuration: 30,
    experienceLevel: 'beginner',
    feeling: ['competitive', 'puzzle'],
    theme: ['historical'], // Geografía y cultura mundial
    priceRange: '20-30',
  },
  {
    gameName: 'Hitster',
    asin: 'B0C816CSRW',
    title: 'Hitster Temazos - Juego de Mesa Musical',
    description:
      'Seguimos la fiesta con Hitster Temazos: Con más de 300 éxitos musicales y una app, este juego de cartas es uno de los mejores juegos de mesa adultos que podrás encontrar. Escucha más de 100 años de éxitos increíbles, organízalos en orden cronológico en tu línea de tiempo musical y disfruta del viaje. Cómo se juega: Escanea las tarjetas de Hitster Temazos con la app de Hitster y colócalas en tu línea del tiempo musical; el primer jugador en ordenar 10 tarjetas, ganará la partida. Lleva la diversión a donde vayas con Hitster Temazos: Este juego de cartas es uno de los mejores juegos para tus fiestas con amigos o tus reuniones familiares; la música nos une a todos. De 2 a 10 jugadores; 16 años y más; 30 minutos; producto en español.',
    price: '21.49€',
    imageUrl: '/img/products/hitster.jpg',
    amazonUrl: 'https://amzn.to/4cScTaW',
    delivery: 'Entrega rápida',
    rating: 4.6,
    reviewsCount: 1166,
    ageRange: ['12+'],
    minPlayers: 2,
    maxPlayers: 10,
    minDuration: 30,
    maxDuration: 30,
    experienceLevel: 'beginner',
    feeling: ['party'],
    theme: ['historical'], // Música histórica/cronología musical
    priceRange: '20-30',
  },
  {
    gameName: 'Interferencias',
    asin: 'B08GKXN59R',
    title: 'Interferencias - Juego de Mesa de Dibujo',
    description:
      'JUEGO DE MESA: ¡Risas garantizadas! ¡Sustituye palabras por dibujos con Interferencias! ¡Diversión asegurada! Esquissé es un juego de mesa con el que seguro que sumarás puntos, pero sobre todo te garantizará muchas risas y momentos divertidos con la familia y los amigos. Te sorprenderá ver cómo los dibujos se transforman y evolucionan a lo largo de las rondas, creando situaciones alocadas e imprevisibles. UN DIVERTIDO JUEGO DE DIBUJO: Interferencias es un divertidísimo juego de mesa que pondrá a prueba tus habilidades de dibujo. El principio es sencillo: a un jugador se le da una palabra para que la adivine, tiene que dibujarla en un tiempo limitado y luego pasar su dibujo al siguiente jugador, que tiene que adivinarla dibujando a su vez. El dibujo original se pasa de un jugador a otro hasta que se devuelve a su creador. Con todos los malentendidos y dibujos fallidos, ¡te divertirás mucho! DESARROLLA LA LÓGICA Y LA COORDINACIÓN: Este divertido juego de mesa estimula la lógica y la coordinación de los niños. JUEGO MARAVILLOSO Y ESTRATÉGICO: El juego de mesa Interferencias combina hábilmente el dibujo, la comunicación y la deducción. Sé rápido, preciso e imaginativo para conseguir que tus compañeros adivinen correctamente. MILES DE PALABRAS PARA DIBUJAR: Y expresiones para adivinar, cada juego es único y lleno de sorpresas.',
    price: '27.95€',
    imageUrl: '/img/products/interferencias.jpg',
    amazonUrl: 'https://amzn.to/486SkVM',
    delivery: 'Entrega rápida',
    rating: 4.6,
    reviewsCount: 341,
    ageRange: ['8-11', '12+', 'familia'],
    minPlayers: 4,
    maxPlayers: 6,
    minDuration: 15,
    maxDuration: 30,
    experienceLevel: 'beginner',
    feeling: ['party', 'puzzle'],
    theme: ['mystery'], // Adivinanza/dibujo
    priceRange: '20-30',
  },
  {
    gameName: 'Skull',
    asin: 'B0D3HT72MV',
    title: 'Skull - Juego de Mesa de Farol y Riesgo',
    description:
      "JUEGO RÁPIDO: Sumérgete en el emocionante mundo del farol y el riesgo con Skull. ¡Coloca tus discos uno a uno o lanza un desafío! ¿Quién se atreverá a subir la apuesta y dar la vuelta al mayor número de discos con la cara visible, esperando no encontrarse con una calavera? PARTY GAME: Este juego de mesa, elegido mejor juego del año en Francia con un As d'Or en 2011, vuelve en una versión mejorada con reglas revisadas para una experiencia aún más cautivadora y llena de sorpresas. JUEGO PARA GRUPOS DE AMIGOS: Tanto si eres un aficionado a los juegos de mesa como si eres principiante, Skull es perfecto para animar tus noches con amigos. Con partidas de entre 15 y 45 minutos, este juego de farol promete momentos de diversión y convivencia inolvidables. ESTRATEGIA Y TENSIÓN: Participa en emocionantes retos de engaño y pon a prueba tu audacia con Skull. Cada decisión cuenta en este juego en el que la tensión aumenta en cada ronda, ofreciendo una experiencia de juego inmersiva y cautivadora. DINAMISMO E INTERACCIÓN: Disfruta de una intensa interacción entre los jugadores mientras te enfrentas a diferentes retos. Con giros impredecibles y cambios de situación en cada ronda, este juego de mesa de retos y faroles te mantendrá entretenido.",
    price: '19.99€',
    imageUrl: '/img/products/skull.jpg',
    amazonUrl: 'https://amzn.to/3QiHBRT',
    delivery: 'Entrega rápida',
    rating: 4.2,
    reviewsCount: 18,
    ageRange: ['8-11', '12+', 'familia'],
    minPlayers: 3,
    maxPlayers: 6,
    minDuration: 15,
    maxDuration: 45,
    experienceLevel: 'beginner',
    feeling: ['party'],
    theme: ['historical'], // Época histórica/piratas
    priceRange: '<20',
  },
  {
    gameName: 'Cockroach Poker',
    asin: 'B00BBYDARY',
    title: 'Polilla Tramposa - Juego de Cartas',
    description:
      'Temática: juegos de cartas. El juego consiste en quedarse sin cartas, para ello iremos echando una carta con un número inmediatamente superior o inferior a la que hay en la mesa. Edad mínima recomendada: 84 meses. Ganador del prestigioso "Deutscher Spiele preis Best Children\'s Game" 2012. Para ganar has de hacer trampas. Duración aproximada de la partida 15-25 min.',
    price: '13.45€',
    imageUrl: '/img/products/cockroach-poker.jpg',
    amazonUrl: 'https://amzn.to/3Qb1n1N',
    delivery: 'Entrega rápida',
    rating: 4.7,
    reviewsCount: 5562,
    ageRange: ['8-11', '12+', 'familia'],
    minPlayers: 3,
    maxPlayers: 5,
    minDuration: 15,
    maxDuration: 25,
    experienceLevel: 'beginner',
    feeling: ['party'],
    theme: ['nature'], // Animales y naturaleza/insectos
    priceRange: '<20',
  },

  {
    gameName: '6 Nimmt',
    asin: 'B0CT5V732P',
    title: 'Toma 6 - Juego de Cartas de Estrategia y Azar',
    description:
      '¡NO PONGAS LA SEXTA CARTA! - En Toma 6, tu misión es evitar ser el jugador que ponga la sexta carta en una fila, porque te llevaras las cinco anteriores. Cuantas más cartas acumules, más puntos negativos tendrás, así que ¡elige bien cada movimiento para evitar los bueyes! ¿CÓMO SE JUEGA? - Los jugadores eligen una carta de su mano, que bajan a la mesa. Las cartas por orden de menor a mayor se colocarán en una de las cuatro filas. La carta debe seguir el orden numérico, pero si eres quien coloca la sexta carta, tendrás que llevarte todas las anteriores de esa fila, sumando puntos negativos. Es un juego de estrategia, donde los riesgos y la previsión se entrelazan para crear momentos emocionantes. ¿QUÉ INCLUYE? - El juego incluye 104 cartas numeradas del 1 al 104, con símbolos de bueyes que indican cuántos puntos negativos tienen las cartas. Las reglas son fáciles de entender, lo que hace que el juego sea accesible para jugadores de todas las edades, pero con suficiente profundidad para ser un reto divertido. ESTRATEGIA Y DIVERSIÓN EN CADA PARTIDA - Toma 6 es un juego que equilibra estrategia y azar. Saber cuándo y qué cartas jugar tus cartas es clave para evitar acumular puntos negativos. Cada partida es diferente, ya que las decisiones de los demás jugadores influyen directamente en tus jugadas. ¡Asegúrate de evitar ser el que toma la sexta carta!',
    price: '13.95€',
    imageUrl: '/img/products/6-nimmt.jpg',
    amazonUrl: 'https://amzn.to/3QjHjdB',
    delivery: 'Entrega rápida',
    rating: 4.8,
    reviewsCount: 43,
    ageRange: ['8-11', '12+', 'familia'],
    minPlayers: 2,
    maxPlayers: 10,
    minDuration: 20,
    maxDuration: 45,
    experienceLevel: 'beginner',
    feeling: ['party', 'competitive'],
    theme: ['nature'], // Animales y naturaleza/bueyes
    priceRange: '<20',
  },
  {
    gameName: 'Kingdomino',
    asin: 'B01N3A4070',
    title: 'Kingdomino - Juego de Mesa',
    description:
      'Juego de estrategia para niños mayores de 8 años. Permite un mínimo de 2 e un máximo de 4 jugadores. Contiene 4 castillos 3D y 48 dominós. También incluye 8 fichas.',
    price: '17.95€',
    imageUrl: '/img/products/kingdomino.jpg',
    amazonUrl: 'https://amzn.to/4vLRXKr',
    delivery: 'Entrega rápida',
    rating: 4.8,
    reviewsCount: 5039,
    ageRange: ['8-11', '12+', 'familia'],
    minPlayers: 2,
    maxPlayers: 4,
    minDuration: 15,
    maxDuration: 20,
    experienceLevel: 'beginner',
    feeling: ['strategy'],
    theme: ['historical'], // Época histórica/medieval
    priceRange: '<20',
  },
  {
    gameName: 'Queendomino',
    asin: 'B075JF38F6',
    title: 'Queendomino - Juego de Mesa',
    description:
      'Queendomino es una expansión y secuela independiente del juego de Spiel des Jahres 2017 Kingdomino. Utiliza la misma variación divertida en dominó que Kingdomino y se puede utilizar junto con Kingdomino. Eres un Señor que busca nuevas tierras para expandir tu reino. Nuevos territorios, edificios, impuestos, la Reina y el Dragón añaden un nivel adicional de complejidad más allá de Kingdomino. Queendomino es adecuado para 2-4 jugadores a partir de 8 años con un tiempo de juego de alrededor de 25 minutos. Adecuado para 2-6 jugadores si se utiliza junto con Kingdomino.',
    price: '29.95€',
    imageUrl: '/img/products/queendomino.jpg',
    amazonUrl: 'https://amzn.to/4evIali',
    delivery: 'Entrega rápida',
    rating: 4.7,
    reviewsCount: 378,
    ageRange: ['8-11', '12+', 'familia'],
    minPlayers: 2,
    maxPlayers: 4,
    minDuration: 25,
    maxDuration: 25,
    experienceLevel: 'beginner',
    feeling: ['strategy'],
    theme: ['historical', 'fantasy'], // Época histórica/medieval con dragones
    priceRange: '20-30',
  },

  {
    gameName: 'Sagrada Artesanos',
    asin: 'B0CYM12MMH',
    title: 'Sagrada Artesanos - Juego de Mesa Legacy',
    description:
      'La experiencia definitiva para los fans de Sagrada. Una campaña Legacy en la que iremos incorporando elementos óptimos a cada partida. Basado en uno de los juegos familiares de los últimos años cuya inspiración fueron los vitrales de la Sagrada Familia. MECÁNICAS: Bonus final de partida, Colección, Construcción de patrones.',
    price: '79.52€',
    imageUrl: '/img/products/sagrada-artesanos.jpg',
    amazonUrl: 'https://amzn.to/3Qn58Ba',
    delivery: 'Entrega rápida',
    rating: 0,
    reviewsCount: 0,
    ageRange: ['12+'],
    minPlayers: 2,
    maxPlayers: 4,
    minDuration: 55,
    maxDuration: 55,
    experienceLevel: 'intermediate',
    feeling: ['puzzle', 'strategy'],
    theme: ['historical'], // Época histórica/catedral/vitrales
    priceRange: '45+',
  },
  {
    gameName: 'Parks',
    asin: 'B0F94LKL8P',
    title: 'Parques (2ª edición) - Juego de Mesa',
    description:
      'Descubre los parques nacionales de Estados Unidos: crea recuerdos duraderos en este juego de mesa inmersivo. Camina por un nuevo sendero escénico cada temporada mientras te encuentras con las montañas, bosques, vida silvestre, clima y características únicas de 45 parques nacionales de Estados Unidos. Parques para todos: este acogedor y relajante juego de 1 a 5 jugadores trae la majestuosidad de la naturaleza y el aire libre a tu familia en un tiempo de juego de 30 a 60 minutos. Divertido y educativo para niños y adultos, adolescentes y amigos, abuelos y niños. Hermosa obra de arte de la serie FIFTY-NINE PARKS: ve nuevos lugares cada noche de juego con impresionantes ilustraciones de calidad de póster y gráficos dibujados a mano en tarjetas, tableros de juego e instrucciones fáciles de seguir. Piezas de madera de alta calidad: componentes personalizados de origen sostenible representan tus experiencias en el sendero. Utilízalos para llenar tu cantina, obtener equipo, tomar fotos y visitar parques. Compite con otros jugadores para obtener recursos en cada sitio. Organización de caja integrada para una fácil reproducción: bandejas, insertos y embalaje personalizados hacen que sea fácil llevar los parques a la mesa.',
    price: '42.00€',
    imageUrl: '/img/products/parks.jpg',
    amazonUrl: 'https://amzn.to/4sEmuXD',
    delivery: 'Entrega rápida',
    rating: 4.9,
    reviewsCount: 30,
    ageRange: ['8-11', '12+', 'familia'],
    minPlayers: 1,
    maxPlayers: 5,
    minDuration: 30,
    maxDuration: 60,
    experienceLevel: 'beginner',
    feeling: ['puzzle', 'strategy'],
    theme: ['nature'], // Animales y naturaleza/parques nacionales
    priceRange: '45+',
  },
  {
    gameName: 'Roll for the Galaxy',
    asin: 'B00OYUZRIW',
    title: 'Roll for the Galaxy - Juego de Dados',
    description:
      'Construye imperios en el espacio - ¡con dados! Juego de dados The Race for the Galaxy. A partir de 14 años. De 2 a 5 jugadores. Tiempo de reproducción de 45 minutos.',
    price: '59.95€',
    imageUrl: '/img/products/roll-for-the-galaxy.jpg',
    amazonUrl: 'https://amzn.to/48dGdpL',
    delivery: 'Entrega rápida',
    rating: 4.7,
    reviewsCount: 484,
    ageRange: ['12+'],
    minPlayers: 2,
    maxPlayers: 5,
    minDuration: 45,
    maxDuration: 45,
    experienceLevel: 'advanced',
    feeling: ['strategy', 'competitive'],
    theme: ['sci-fi'], // Espacio y futuro/galaxia
    priceRange: '45+',
  },
  {
    gameName: 'Concordia',
    asin: 'B00JUOKBTC',
    title: 'Concordia - Juego de Mesa',
    description:
      'Un desafío para la supremacía en el mundo romano. Juego de mesa para 2 a 5 jugadores. Un brillante y original juego de estrategia.',
    price: '44.67€',
    imageUrl: '/img/products/concordia.jpg',
    amazonUrl: 'https://amzn.to/4cljSZT',
    delivery: 'Entrega rápida',
    rating: 4.5,
    reviewsCount: 89,
    ageRange: ['12+'],
    minPlayers: 2,
    maxPlayers: 5,
    minDuration: 60,
    maxDuration: 90,
    experienceLevel: 'intermediate',
    feeling: ['strategy'],
    theme: ['historical'], // Época histórica/romana
    priceRange: '30-45',
  },
  {
    gameName: 'Great Western Trail Nueva Zelanda',
    asin: 'B0DBJBNDFQ',
    title: 'Great Western Trail: Edición Nueva Zelanda - Juego de Mesa',
    description:
      '¡Conviértete en ganadero! Cuida de tu rebaño de ovejas en las vastas tierras de Nueva Zelanda a principios del siglo XX. Tablero de rutas marítimas: Explora diversos caminos y desbloquea beneficios con tu barco en el mapa marino. Nuevas cartas: Descubre cartas que añaden profundidad y enriquecen la experiencia de construcción de mazos. Modo solitario: Enfréntate al desafío de Sarah en el modo de un solo jugador. Granja familiar: Logra que tu granja prospere y se adapte a los retos que se avecinan.',
    price: '59.95€',
    imageUrl: '/img/products/great-western-trail-nueva-zelanda.jpg',
    amazonUrl: 'https://amzn.to/3OziTw6',
    delivery: 'Entrega rápida',
    rating: 4.0,
    reviewsCount: 1,
    ageRange: ['12+'],
    minPlayers: 1,
    maxPlayers: 4,
    minDuration: 75,
    maxDuration: 150,
    experienceLevel: 'advanced',
    feeling: ['strategy', 'competitive'],
    theme: ['historical', 'nature'], // Época histórica/Nueva Zelanda + granja de ovejas
    priceRange: '45+',
  },
  {
    gameName: 'Brass Birmingham',
    asin: '1988884047',
    title: 'Brass Birmingham - Juego de Mesa de Estrategia',
    description:
      "AWARD-WINNING DESIGN: Critically acclaimed and Winner of multiple Game of the Year Awards, including the #1 Board Game of All-Time on BoardGameGeek. THEMATIC GAMEPLAY: Players take on the role of competing entrepreneurs in Birmingham and its surrounding areas during England's Industrial Revolution in 1770 - 1870. HIGHLY STRATEGIC: Players must develop, build, and establish industries and networks to best exploit low or high market demands. Effective planning is integral to each player's overall success, as decisions can have long-term effects, impacting the actions that are available to them on later turns. BALANCED RULESET: The rules in Brass: Birmingham have been tweaked to improve the overall balance for all player counts.",
    price: '83.94€',
    imageUrl: '/img/products/brass-birmingham.jpg',
    amazonUrl: 'https://amzn.to/4ealJlK',
    delivery: 'Entrega rápida',
    rating: 4.6,
    reviewsCount: 1231,
    ageRange: ['12+'],
    minPlayers: 2,
    maxPlayers: 4,
    minDuration: 90,
    maxDuration: 150,
    experienceLevel: 'advanced',
    feeling: ['strategy', 'competitive'],
    theme: ['historical'], // Época histórica/revolución industrial Birmingham 1770-1870
    priceRange: '45+',
  },
  {
    gameName: 'Ark Nova',
    asin: 'B09L6FCP9S',
    title: 'Ark Nova - Juego de Mesa (Inglés)',
    description:
      'Feuerland Spiele Ark Nova. En Ark Nova, planificarás y diseñarás un zoológico moderno y científicamente gestionado. Con el objetivo final de poseer el establecimiento zoológico más exitoso, construirás recintos, acomodarás animales y apoyarás proyectos de conservación en todo el mundo. Especialistas y edificios únicos te ayudarán a lograr este objetivo. En el corazón del Ark Nova hay 255 tarjetas con animales, especialistas, recintos únicos y proyectos de conservación. Juego eurogame de construcción de motores, 1-4 jugadores, a partir de 14 años, 90-150 minutos.',
    price: '67,94€',
    amazonUrl: 'https://amzn.to/48oAWfj',
    delivery: 'Devoluciones GRATIS',
    rating: 4.8,
    reviewsCount: 1367,
    ageRange: ['12+'],
    minPlayers: 1,
    maxPlayers: 4,
    minDuration: 90,
    maxDuration: 150,
    experienceLevel: 'advanced',
    feeling: ['strategy', 'competitive'],
    theme: ['nature'],
    priceRange: '45+',
  },
  {
    gameName: 'Dune: Imperium',
    asin: 'B0CQZB5ZQC',
    title: 'Dune: Imperium – Uprising (Alemán)',
    description:
      'Asmodee Dire Wolf Digital Dune: Imperium – Uprising. La expansión Uprising complementa tu juego básico Dune: Imperio con un modo de equipo, contratos importantes, gusanos de arena y el camino de los Fremen. Juego competitivo de estrategia ambientado en el universo Dune: eres un líder de una de las Grandes Casas del Landsraad luchando por el recurso Spice. Compatible con todas las expansiones lanzadas y combinable con el juego básico. Géneros: Control de alcance, Creación de acciones, Rol. 1-6 jugadores, a partir de 13 años, 60-120 minutos.',
    price: '70,32€',
    amazonUrl: 'https://amzn.to/3QmUY3H',
    delivery: 'Devoluciones GRATIS',
    rating: 4.9,
    reviewsCount: 73,
    ageRange: ['12+'],
    minPlayers: 1,
    maxPlayers: 6,
    minDuration: 60,
    maxDuration: 120,
    experienceLevel: 'advanced',
    feeling: ['strategy', 'competitive'],
    theme: ['sci-fi'],
    priceRange: '45+',
  },
  {
    gameName: 'Gaia Project',
    asin: 'B076PQRFZ4',
    title: 'Gaia Project - A Terra Mystica Game (Español)',
    description:
      'Z-Man Games - Gaia Project, sucesor de Terra Mystica. Juego de mesa de colonización galáctica para 1-4 jugadores. Toma el mando de 14 facciones, cada una con habilidades únicas y necesidades ambientales propias. Incluye 10 azulejos modulares del sector espacial para crear una nueva galaxia en cada partida. Cuenta con modo en solitario. Eurogame de estrategia avanzada, 60-150 minutos.',
    price: '84,99€',
    amazonUrl: 'https://amzn.to/4u1kUjy',
    delivery: 'Devoluciones GRATIS',
    rating: 4.8,
    reviewsCount: 164,
    ageRange: ['12+'],
    minPlayers: 1,
    maxPlayers: 4,
    minDuration: 60,
    maxDuration: 150,
    experienceLevel: 'expert',
    feeling: ['strategy', 'competitive'],
    theme: ['sci-fi'],
    priceRange: '45+',
  },
  {
    gameName: 'Spirit Island',
    asin: 'B01MUHP51S',
    title: 'Spirit Island Core - Juego de Mesa (Inglés)',
    description:
      'Greater Than Games Spirit Island Core. Juego cooperativo de defensa de la isla: tú y tus amigos trabajáis juntos para luchar contra los invasores colonizadores. Cada espíritu tiene un tema propio que refleja sus habilidades especiales. Incluye adversarios y reglas para juego en solitario. Dificultad variable: de bajo a alto, hay un espíritu para cada nivel. 1-4 jugadores, estrategia cooperativa, alta rejugabilidad.',
    price: '109,12€',
    amazonUrl: 'https://amzn.to/4cwmEeX',
    delivery: 'Devoluciones GRATIS',
    rating: 4.8,
    reviewsCount: 2745,
    ageRange: ['12+'],
    minPlayers: 1,
    maxPlayers: 4,
    minDuration: 90,
    maxDuration: 120,
    experienceLevel: 'advanced',
    feeling: ['strategy', 'cooperative'],
    theme: ['fantasy'],
    priceRange: '45+',
  },
  {
    gameName: 'Twilight Imperium',
    asin: 'B07M9BP7D8',
    title: 'Twilight Imperium 4ª Edición - Juego de Mesa de Estrategia Épica',
    description:
      'En los días posteriores a las Guerras del Crepúsculo, las Grandes Razas del antiguo Imperio Lazax se retiraron a sus respectivos mundos de origen, durante un periodo de frágil tranquilidad. Ahora la galaxia se agita de nuevo, y las grandes razas están de nuevo lanzándose más allá de sus fronteras hacia las regiones más recónditas del espacio. Mecatol Rex, la joya de la civilización galáctica, espera al osado capaz de ceñirse el manto de Emperador. ¿Quién podrá reclamar el trono? Ya sea mediante la pura dominación militar o la inteligente manipulación del Consejo Galáctico, las Grandes Razas se preparan para el amanecer de una nueva era.',
    price: '122.95€',
    imageUrl: '/img/products/twilight-imperium.jpg',
    amazonUrl: 'https://amzn.to/4cP9VUJ',
    delivery: 'Entrega rápida',
    rating: 4.7,
    reviewsCount: 66,
    ageRange: ['12+'],
    minPlayers: 3,
    maxPlayers: 6,
    minDuration: 240,
    maxDuration: 480,
    experienceLevel: 'expert',
    feeling: ['strategy', 'competitive'], // Estrategia épica competitiva - dominación militar o manipulación política
    theme: ['sci-fi'], // Espacio y futuro/imperio galáctico
    priceRange: '45+',
  },
  {
    gameName: 'Root',
    asin: 'B07VL5RP8H',
    title: 'Root - Juego de Mesa de Estrategia y Batallas',
    description:
      'BATALLA ÉPICA POR EL BOSQUE: Disfruta de partidas únicas en Root, un juego de aventura y lucha asimétrico en el que cada jugador representa una facción con reglas distintas. Conquista territorios y domina el bosque con enfrentamientos estratégicos. DEFIENDE EL BOSQUE DE LA CODICIA DEL MARQUESADO: En Root juego de mesa, enfréntate al Marquesado, que ha tomado el control del bosque para explotarlo. Únete a la resistencia, desafía su poder y lucha por liberar la naturaleza. FORJA ALIANZAS CON CRIATURAS DEL BOSQUE: Une fuerzas con las criaturas del bosque para fortalecer recursos y desafiar el dominio del Marquesado. Colabora y planifica para recuperar el control y devolver el equilibrio a la naturaleza. MUÉVETE CON ASTUCIA CON EL VAGABUNDO ERRANTE: Los vagabundos errantes exploran los peligrosos caminos del bosque y se unen a la alianza. Su astucia y habilidad pueden cambiar el rumbo de la batalla en momentos decisivos y obtener ventaja. Participa en una lucha donde cada movimiento cuenta. Estrategia, alianzas y control territorial decidirán qué grupo echará raíces y gobernará el bosque.',
    price: '59.90€',
    imageUrl: '/img/products/root.jpg',
    amazonUrl: 'https://amzn.to/3QMNiHQ',
    delivery: 'Entrega rápida',
    rating: 4.6,
    reviewsCount: 140,
    ageRange: ['8-11', '12+'],
    minPlayers: 2,
    maxPlayers: 4,
    minDuration: 60,
    maxDuration: 90,
    experienceLevel: 'advanced',
    feeling: ['strategy', 'competitive'],
    theme: ['fantasy', 'nature'], // Magia y fantasía/animales del bosque
    priceRange: '45+',
  },

  {
    gameName: 'Alhambra',
    asin: 'B08H1TLZSQ',
    title: 'Alhambra - Juego de Mesa de Construcción',
    description:
      'Devir - Alhambra es un juego de mesa de construcción y estrategia ganador del prestigioso premio Spiel des Jahres 2003. Los jugadores construyen su propia Alhambra utilizando diferentes divisas para comprar y colocar edificios estratégicamente. La mecánica es muy intuitiva y la variabilidad en cada partida añade un elemento estratégico intrigante. Obtienes puntos por la colocación de los edificios, lo que recompensa tu habilidad para planificar y expandir de manera eficiente. La representación visual de las cartas y edificios captura fielmente la belleza de la Alhambra histórica. Recomendable para iniciarse en el mundillo de los juegos de mesa modernos. De 2 a 6 jugadores, a partir de 8 años, 45-60 minutos.',
    price: '29.99€',
    imageUrl: '/img/products/alhambra.jpg',
    amazonUrl: 'https://amzn.to/48VzP6K',
    delivery: 'Entrega rápida',
    rating: 4.8,
    reviewsCount: 259,
    ageRange: ['8-11', '12+', 'familia'],
    minPlayers: 2,
    maxPlayers: 6,
    minDuration: 45,
    maxDuration: 60,
    experienceLevel: 'beginner',
    feeling: ['strategy'],
    theme: ['historical'], // Época histórica/Alhambra de Granada
    priceRange: '20-30',
  },
  {
    gameName: 'Stone Age',
    asin: 'B00XJD8M1O',
    title: 'Stone Age - Juego de Tablero (Reedición)',
    description:
      'Revive la edad de piedra en este juego de estrategia. Tendrás que gestionar los recursos del hombre primitivo para hacer su vida más agradable. Juego ideal para la gente que está empezando en juegos de mesa: poca preparación, fácil de entender, y muy bonita la puesta en mesa. Excelente estrategia y toma de decisiones con una mecánica sencilla. Apenas cuesta coger la mecánica, aunque no se tenga experiencia en juegos de mesa. Las partidas no se hacen demasiado largas, y no suelen durar más de 1h. Materiales de muy buena calidad y setup rápido. De 2 a 4 jugadores, 60-90 minutos.',
    price: '47.00€',
    imageUrl: '/img/products/stone-age.jpg',
    amazonUrl: 'https://amzn.to/4tXmh2X',
    delivery: 'Entrega rápida',
    rating: 4.8,
    reviewsCount: 117,
    ageRange: ['12+', 'familia'],
    minPlayers: 2,
    maxPlayers: 4,
    minDuration: 60,
    maxDuration: 90,
    experienceLevel: 'beginner',
    feeling: ['strategy'],
    theme: ['historical'], // Época histórica/edad de piedra
    priceRange: '45+',
  },

  {
    gameName: 'My Island',
    asin: 'B0CTMNHC2F',
    title: 'My Island - Juego de Mesa Legacy',
    description:
      'Devir - My Island es la continuación autojugable del exitoso juego de mesa My City, creado por Reiner Knizia. Después de un largo viaje has llegado a una isla misteriosa. Construyes las primeras casas, creas campos y caminos a través de la jungla y avanzas cada vez más hacia el interior. Es una campaña de 24 episodios de media hora de duración en un juego de mesa legacy donde cada decisión que tomes afecta al resto de partidas. Una vuelta de tuerca que profundiza en las mecánicas de My City, forjando la historia de tu isla a través de 24 partidas únicas. Mecánicas de Legacy, papel y lápiz, y tirar dados. De 2 a 4 jugadores, 30 minutos por episodio, a partir de 10 años.',
    price: '42.99€',
    imageUrl: '/img/products/my-island.jpg',
    amazonUrl: 'https://amzn.to/3OPB4xF',
    delivery: 'Entrega rápida',
    rating: 5.0,
    reviewsCount: 3,
    ageRange: ['8-11', '12+', 'familia'],
    minPlayers: 2,
    maxPlayers: 4,
    minDuration: 30,
    maxDuration: 30,
    experienceLevel: 'intermediate',
    feeling: ['strategy', 'puzzle'],
    theme: ['adventure', 'nature'], // Isla misteriosa/exploración
    priceRange: '30-45',
  },
  {
    gameName: 'Colt Express',
    asin: 'B016EBJXE2',
    title: 'Colt Express - ¡Planea tu Asalto Hasta el Final!',
    description:
      'Ludonaute / Asmodee - Colt Express es un juego de mesa familiar ambientado en el Viejo Oeste donde los jugadores son bandidos que asaltan un tren. Planea tu asalto hasta el final, roba el botín y escapa del Marshall. El juego destaca por su tren 3D que se monta sobre la mesa, creando una experiencia visual impresionante. Los jugadores programan sus acciones con cartas, pero el caos del asalto hace que las cosas no siempre salgan según lo planeado. Incluye 6 vagones de tren, 1 locomotora, 10 elementos de terreno, 26 fichas de botín, 17 cartas de ronda, 1 peón de Marshall, cartas de personaje, acción y bala. Ganador del Spiel des Jahres 2015. De 2 a 6 jugadores, 35 minutos por partida, a partir de 10 años.',
    price: '34.99€',
    imageUrl: '/img/products/colt-express.jpg',
    amazonUrl: 'https://amzn.to/48FOAdU',
    delivery: 'Entrega rápida',
    rating: 4.6,
    reviewsCount: 135,
    ageRange: ['8-11', '12+', 'familia'],
    minPlayers: 2,
    maxPlayers: 6,
    minDuration: 35,
    maxDuration: 35,
    experienceLevel: 'beginner',
    feeling: ['party', 'competitive'],
    theme: ['historical', 'adventure'], // Época histórica/Oeste americano
    priceRange: '30-45',
  },
  {
    gameName: 'Planet',
    asin: 'B07K16G8HZ',
    title: 'Planet - Juego de Mesa con Componentes Magnéticos 3D',
    description:
      'Blue Orange Games - Planet es un juego de mesa multilenguaje (incluye español) con componentes magnéticos 3D que te permite crear tu propio mundo. Posiciona estratégicamente las fichas magnéticas sobre tu planeta en miniatura y forma combinaciones propicias para crear diferentes tipos de ecosistemas. Haz que los animales pueblen tu mundo según los hábitats que hayas creado. El objetivo es conseguir tener el planeta más poblado. Cada planeta 3D es una pieza magnética única donde vas añadiendo losetas de terreno que modifican tu ecosistema. Un juego visualmente impresionante que combina estrategia y construcción de mundos. De 2 a 4 jugadores, 30-45 minutos por partida, a partir de 8 años.',
    price: '44.95€',
    imageUrl: '/img/products/planet.jpg',
    amazonUrl: 'https://amzn.to/41KJKZ7',
    delivery: 'Entrega rápida',
    rating: 4.2,
    reviewsCount: 276,
    ageRange: ['8-11', '12+', 'familia'],
    minPlayers: 2,
    maxPlayers: 4,
    minDuration: 30,
    maxDuration: 45,
    experienceLevel: 'beginner',
    feeling: ['puzzle', 'strategy'], // Construir ecosistemas estratégicamente
    theme: ['nature'], // Animales y naturaleza/planeta
    priceRange: '30-45',
  },
  {
    gameName: 'Tokaido Duo',
    asin: 'B0CLLQ5L81',
    title: 'Tokaido Duo - Juego de Mesa para 2 Jugadores',
    description:
      'Funforge - Tokaido Duo es la versión para dos jugadores del exitoso juego Tokaido. Ambientado en Shikoku, la más pequeña de las cuatro islas principales de Japón pero de las que más actividad tiene. Los peregrinos recorren el lugar y rinden pleitesía ante sus templos mientras contemplan los hermosos jardines. Los mercaderes cargan con sus baratijas en busca de beneficios sin igual. Los artistas se deleitan con cada paisaje y convierten cada encuentro en una experiencia de aprendizaje. Un juego de viaje tranquilo y contemplativo por Japón donde cada decisión cuenta. Disfruta de esta adaptación especialmente diseñada para dos jugadores. 2 jugadores, 30 minutos por partida, a partir de 8 años.',
    price: '23.49€',
    imageUrl: '/img/products/tokaido.jpg',
    amazonUrl: 'https://amzn.to/4tWHauT',
    delivery: 'Entrega rápida',
    rating: 4.3,
    reviewsCount: 9,
    ageRange: ['8-11', '12+', 'familia'],
    minPlayers: 2,
    maxPlayers: 2,
    minDuration: 30,
    maxDuration: 30,
    experienceLevel: 'beginner',
    feeling: ['strategy'], // Estrategia ligera y relajada
    theme: ['historical', 'nature'], // Época histórica/Japón
    priceRange: '20-30',
  },
  {
    gameName: 'Jaipur',
    asin: 'B07ZDHR24C',
    title: 'Jaipur - Juego de Cartas de Estrategia y Comercio para 2 Jugadores',
    description:
      'Asmodee / Space Cowboys - Jaipur es un juego táctico simple y rápido para 2 jugadores. Creado por Sebastian Pauchon, ha recibido varios premios y se ha convertido en todo un clásico de los juegos de mesa. Esta edición actualizada presenta hermosas ilustraciones de Vincent Dutrait manteniendo las mismas dinámicas que lo hacen tan grande. Ambientado en la ciudad de Jaipur en India, los jugadores compiten por ser el comerciante oficial del Maharajá. Un juego fácil de aprender que ofrece mucha profundidad y estrategia donde debes gestionar tu mano de cartas para conseguir las mejores combinaciones de bienes. Incluye 55 cartas, 60 fichas y 1 reglamento. De la colección de 2 jugadores de Space Cowboys. 2 jugadores, 30 minutos por partida, a partir de 10 años.',
    price: '19.99€',
    imageUrl: '/img/products/jaipur.jpg',
    amazonUrl: 'https://amzn.to/3OKBzZT',
    delivery: 'Entrega rápida',
    rating: 4.7,
    reviewsCount: 542,
    ageRange: ['8-11', '12+', 'familia'],
    minPlayers: 2,
    maxPlayers: 2,
    minDuration: 30,
    maxDuration: 30,
    experienceLevel: 'beginner',
    feeling: ['strategy', 'competitive'],
    theme: ['historical'], // Época histórica/India - Maharajá
    priceRange: '<20',
  },
  {
    gameName: '7 Wonders Duel',
    asin: 'B01GTU9A2I',
    title: '7 Wonders Duel - Juego de Civilizaciones para 2 Jugadores',
    description:
      'Asmodee - 7 Wonders Duel es un juego de estrategia ganador de varios premios, diseñado específicamente para dos jugadores. Sumérgete en un mundo de intensa estrategia construyendo tu civilización, seleccionando cuidadosamente las cartas y desarrollando tu tablero de juego. Cada elección tiene consecuencias, creando una experiencia estratégica y envolvente. Ofrece gran variedad de opciones tácticas: puedes optar por la vía militar, científica, comercial o cultural. Los jugadores tienen varias formas de construir su civilización y alcanzar la victoria. Partidas rápidas y dinámicas de 30 minutos, ideales para jugadores ocasionales y aficionados. Material de alta calidad con diseño artístico atractivo. Incluye tablero, cartas de 3 eras, cartas de gremios y maravillas, fichas militares y de progreso, medidor de conflicto, monedas y reglamento. 2 jugadores, 30 minutos por partida, a partir de 10 años.',
    price: '25.99€',
    imageUrl: '/img/products/7-wonders-duel.jpg',
    amazonUrl: 'https://amzn.to/3OgrNyx',
    delivery: 'Entrega rápida',
    rating: 4.8,
    reviewsCount: 1396,
    ageRange: ['8-11', '12+', 'familia'],
    minPlayers: 2,
    maxPlayers: 2,
    minDuration: 30,
    maxDuration: 30,
    experienceLevel: 'intermediate',
    feeling: ['strategy', 'competitive'],
    theme: ['historical'], // Época histórica/civilizaciones antiguas
    priceRange: '20-30',
  },
  {
    gameName: 'Hive',
    asin: 'B0FW2Q3WDJ',
    title:
      'Hive Pocket - Juego de Mesa de Estrategia Abstracta para 2 Jugadores',
    description:
      'Maldito Games - Hive Pocket es la versión de viaje portátil del clásico Hive con una práctica bolsa de tela para llevarlo a cualquier parte. Incluye expansiones exclusivas: el Mosquito y la Mariquita, que añaden nuevas tácticas y posibilidades al juego. Partidas rápidas, tensas y muy estratégicas, perfectas para parejas, amigos o retar a un rival en cualquier momento. Creado por John Yianni, Hive es comparado con el ajedrez moderno por su sencillez de reglas y profundidad estratégica. Un clásico del género abstracto donde cada jugador controla un conjunto de insectos con movimientos únicos. El objetivo es rodear a la abeja reina del oponente. Diseñado para mayores de 8 años, es un título imprescindible en cualquier ludoteca familiar. 2 jugadores, 15-20 minutos por partida, a partir de 8 años.',
    price: '23.29€',
    imageUrl: '/img/products/hive.jpg',
    amazonUrl: 'https://amzn.to/4mH2mTs',
    delivery: 'Entrega rápida',
    rating: 5.0,
    reviewsCount: 2,
    ageRange: ['8-11', '12+', 'familia'],
    minPlayers: 2,
    maxPlayers: 2,
    minDuration: 15,
    maxDuration: 20,
    experienceLevel: 'intermediate',
    feeling: ['strategy', 'competitive'], // Estrategia abstracta tipo ajedrez
    theme: ['nature'], // Animales y naturaleza/insectos
    priceRange: '20-30',
  },

  // ===============================
  // JUEGOS PARA NIÑOS (2-4, 5-7, 8-11 años)
  // ===============================

  {
    gameName: 'Virus!',
    asin: '8460659666',
    title: 'Virus! - El Juego de Cartas Más Contagioso',
    description:
      'Virus! es un juego de cartas rápido y divertido donde tendrás que competir por ser el primero en conseguir un cuerpo sano. Roba órganos, infecta a tus rivales y protege tu cuerpo de los virus. Adictivo, divertido y fácil de llevar. Un juego fácil de aprender y muy adictivo para toda la familia. De 2 a 6 jugadores, a partir de 8 años.',
    price: '13.49€',
    imageUrl: '/img/products/virus.jpg',
    amazonUrl: 'https://amzn.to/3OB4wY1',
    delivery: 'Entrega rápida',
    rating: 4.8,
    reviewsCount: 17274,
    ageRange: ['8-11', 'familia'],
    minPlayers: 2,
    maxPlayers: 6,
    minDuration: 20,
    maxDuration: 30,
    experienceLevel: 'beginner',
    feeling: ['party', 'competitive'],
    theme: ['nature'], // Temática de cuerpo/biología
    priceRange: '<20',
  },
  {
    gameName: 'Dobble',
    asin: 'B008EK6XEK',
    title: 'Dobble Clásico - Juego de Cartas de Acción y Reflejos',
    description:
      'Dobble es un juego con más de 50 símbolos y 55 cartas, con uno, y solamente un símbolo idéntico entre cada carta. ¿Serás capaz de descubrirlo? Es un juego adictivo y estimulante que permite trabajar la atención (selectiva, mantenida), los reflejos, control de impulsividad, asociación de semejanzas visuales y vocabulario. Perfecto para jugar en familia o con amigos. Contiene varios mini-juegos, cada cual más divertido e hilarante, aunque el objetivo siempre es el mismo: ser el más rápido, ya que todos los jugadores juegan a la vez. Cartas coloridas, reglas claras y partidas rápidas. Juego totalmente recomendable para tener en casa o para regalar. De 2 a 8 jugadores, a partir de 6 años.',
    price: '15.90€',
    imageUrl: '/img/products/dobble.jpg',
    amazonUrl: 'https://amzn.to/4vFbAUj',
    delivery: 'Entrega rápida',
    rating: 4.8,
    reviewsCount: 9725,
    ageRange: ['5-7', '8-11', '12+', 'familia'],
    minPlayers: 2,
    maxPlayers: 8,
    minDuration: 10,
    maxDuration: 15,
    experienceLevel: 'beginner',
    feeling: ['party', 'competitive'],
    theme: ['mystery'], // Juego de observación y búsqueda de símbolos
    priceRange: '<20',
  },
  {
    gameName: 'Fantasma Blitz',
    asin: 'B007XDQIOO',
    title: 'Fantasma Blitz - Juego de Mesa de Reflejos y Rapidez Mental',
    description:
      'Juego divertido de reflejos y rapidez mental, para mentes muy despiertas. Un fantasma aparece en cada carta junto con varios objetos. Debes ser el más rápido en agarrar el objeto correcto de la mesa. Entrena tu velocidad de reacción y observación. Desarrolla características psicopedagógicas como la inteligencia y la sociabilidad. Perfecto para toda la familia. Partidas de 20-30 minutos. De 2 a 8 jugadores, a partir de 8 años.',
    price: '13.49€',
    imageUrl: '/img/products/fantasma-blitz.jpg',
    amazonUrl: 'https://amzn.to/3OPkUnV',
    delivery: 'Entrega rápida',
    rating: 4.8,
    reviewsCount: 4796,
    ageRange: ['8-11', '12+', 'familia'],
    minPlayers: 2,
    maxPlayers: 8,
    minDuration: 20,
    maxDuration: 30,
    experienceLevel: 'beginner',
    feeling: ['party', 'competitive'],
    theme: ['fantasy'], // Fantasmas y objetos mágicos
    priceRange: '<20',
  },
  {
    gameName: 'Mi Primer Carcassonne',
    asin: 'BGCARCAS2',
    title: 'Mi Primer Carcassonne - Juego de Mesa Familiar',
    description:
      'Devir - Mi primer Carcassonne es una versión simplificada del clásico juego de construcción de caminos, especialmente adaptada para los más jóvenes. Los jugadores construyen un paisaje medieval colocando losetas con caminos, torres y prados, donde los niños pasean y exploran. Las reglas son más sencillas que en la versión clásica, con componentes grandes y coloridos que facilitan el juego. Perfecto para introducir a niños y familias en el mundo de los juegos de mesa modernos. El reglamento es fácil de aprender y las partidas son dinámicas y divertidas. De 2 a 5 jugadores, a partir de 7 años, 35 minutos.',
    price: '26.49€',
    imageUrl: '/img/products/mi-primer-carcassonne.jpg',
    amazonUrl: 'https://amzn.to/42iD2cU',
    delivery: 'Entrega rápida',
    rating: 4.8,
    reviewsCount: 2608,
    ageRange: ['5-7', '8-11', 'familia'],
    minPlayers: 2,
    maxPlayers: 5,
    minDuration: 30,
    maxDuration: 35,
    experienceLevel: 'beginner',
    feeling: ['puzzle', 'competitive'], // Es competitivo, no cooperativo
    theme: ['historical'], // Pueblo medieval simplificado
    priceRange: '20-30',
  },
  {
    gameName: 'UNO',
    asin: 'B005I5M2F8',
    title: 'UNO Original - Juego de Cartas Familiar Clásico',
    description:
      'Mattel Games - UNO Original es el clásico juego de cartas de emparejar colores y números que ha entretenido a generaciones. Baraja multicolor de 112 cartas con reglas sencillas y divertidas. Los jugadores se turnan para jugar una carta que coincida en color o número con la última carta de la pila de descarte. Las cartas especiales y los comodines le dan más diversión al juego, incluyendo la carta Intercambio de manos para cambiar todas tus cartas por las de otro jugador. Incluso puedes escribir tus propias reglas de juego con las cartas personalizables. ¡Y no olvides gritar "UNO" cuando te quede una sola carta en la mano! Perfecto para toda la familia, tanto niños como adultos. De 2 a 10 jugadores, a partir de 7 años.',
    price: '7.70€',
    imageUrl: '/img/products/uno.jpg',
    amazonUrl: 'https://amzn.to/4sLs1fb',
    delivery: 'Entrega rápida',
    rating: 4.8,
    reviewsCount: 87286,
    ageRange: ['5-7', '8-11', '12+', 'familia'],
    minPlayers: 2,
    maxPlayers: 10,
    minDuration: 15,
    maxDuration: 30,
    experienceLevel: 'beginner',
    feeling: ['party', 'competitive'],
    theme: ['mystery'], // Juego abstracto de emparejar colores y números
    priceRange: '<20',
  },
  {
    gameName: 'Jungle Speed',
    asin: 'B08DRRS4VN',
    title: 'Jungle Speed - Juego de Cartas Divertido para Amigos y Familia',
    description:
      'Zygomatic - Jungle Speed es un top ventas ahora con empaquetado 100% ecológico, sin plásticos y la etiqueta FSC. Fue inventado hace alrededor de 3000 años en la Spidopotamia subtropical por los hombres de la tribu Abulú. El objetivo del juego es conseguir deshacerte lo más rápido posible de todas tus cartas. El primer jugador que lo consiga será nombrado jefe Abulú. Se reparten las 70 cartas lo más equitativamente posible, boca abajo, entre todos los jugadores y se coloca el Tótem de madera en el centro. Cuando 2 jugadores tengan dos cartas con símbolos idénticos (el color no importa), tendrá lugar un duelo, que ganará el que consiga atrapar el Tótem. Un juego frenético de reflejos, velocidad y observación que garantiza diversión y risas. Incluye bolsa de transporte para llevarlo a cualquier sitio. De 2 a 10 jugadores, a partir de 7 años, 10 minutos por partida.',
    price: '21.95€',
    imageUrl: '/img/products/jungle-speed.jpg',
    amazonUrl: 'https://amzn.to/3OslyYw',
    delivery: 'Entrega rápida',
    rating: 4.7,
    reviewsCount: 1575,
    ageRange: ['5-7', '8-11', '12+', 'familia'],
    minPlayers: 2,
    maxPlayers: 10,
    minDuration: 10,
    maxDuration: 15,
    experienceLevel: 'beginner',
    feeling: ['party', 'competitive'],
    theme: ['nature'], // Temática tribal/jungla
    priceRange: '20-30',
  },
  {
    gameName: 'Story Cubes',
    asin: 'B0FMRVJ8G7',
    title: "Rory's Story Cubes - Cubos para Contar Historias",
    description:
      "Rory's Story Cubes es una herramienta de narración portátil y versátil con 9 dados que presentan 54 imágenes icónicas bellamente ilustradas. Mejora las habilidades lingüísticas, la creatividad y la interacción social. Perfecto para la escuela, viajes, campamentos o momentos de unión familiar. No hay reglas especiales: simplemente lanza los 9 dados y conecta todos los elementos para crear una historia única e imaginativa cada vez. Fácil de llevar en bolsillo o mochila, deja que tu imaginación lleve la delantera donde sea que estés. Ofrece oportunidades ilimitadas para contar historias sin repetición. Despierta tu creatividad y embárcate en aventuras emocionantes cada vez que juegas. Ideal para adultos y niños. De 1 a 12+ jugadores, 10-20 minutos por partida, a partir de 5 años.",
    price: '8.14€',
    imageUrl: '/img/products/story-cubes.jpg',
    amazonUrl: 'https://amzn.to/4mDZg2k',
    delivery: 'Entrega rápida',
    rating: 4.6,
    reviewsCount: 6000,
    ageRange: ['5-7', '8-11', '12+', 'familia'],
    minPlayers: 1,
    maxPlayers: 12,
    minDuration: 10,
    maxDuration: 20,
    experienceLevel: 'beginner',
    feeling: ['party', 'cooperative'],
    theme: ['fantasy'], // Historias imaginarias
    priceRange: '<20',
  },
  {
    gameName: 'Primer Frutal',
    asin: 'B00D6JM5EQ',
    title: 'HABA - Mi Primer Frutal - Juego Infantil Cooperativo',
    description:
      'HABA - Mi Primer Frutal es un juego infantil de mesa cooperativo de la colección Mis Primeros Juegos, para niños y niñas a partir de 2 años. El cuervo Teo vuelve a merodear por los árboles frutales intentando coger la fruta. Para evitarlo, los jugadores deben conseguir recolectar todas las manzanas, peras y ciruelas antes de que Teo llegue al final del camino. Incluye 16 piezas grandes de frutas, una figura de cuervo y un dado hechos con madera de haya procedente de bosques de gestión sostenible, con acabado de pintura al agua no tóxica. Made in Germany. Adaptación a edades más tempranas del clásico juego de HABA El Frutal, con material de alta calidad y acabados de tacto muy agradable. La introducción perfecta a los juegos con reglas a una edad muy temprana, desarrollando el lenguaje, el conteo y el reconocimiento de colores y formas. De 1 a 4 jugadores, 10-15 minutos por partida, a partir de 2 años.',
    price: '27.99€',
    imageUrl: '/img/products/primer-frutal.jpg',
    amazonUrl: 'https://amzn.to/4eCcMBA',
    delivery: 'Entrega rápida',
    rating: 4.7,
    reviewsCount: 673,
    ageRange: ['2-4', '5-7', 'familia'],
    minPlayers: 1,
    maxPlayers: 4,
    minDuration: 10,
    maxDuration: 15,
    experienceLevel: 'beginner',
    feeling: ['cooperative'],
    theme: ['nature'], // Frutas y naturaleza
    priceRange: '20-30',
  },
  {
    gameName: 'Monopoly Junior',
    asin: 'B0BTHYJVHY',
    title:
      'Monopoly Junior 2 en 1 - Juego de Mesa Infantil con Tablero Reversible',
    description:
      'Hasbro Gaming - Monopoly Junior 2 en 1 es un juego de mesa que crece con los niños gracias a su tablero de doble cara. Nivel 1 ideal para los más pequeños de 4-5 años donde pueden contar casillas y asociar imágenes, comprando propiedades y ganando quien tenga más. Nivel 2 con reglas más avanzadas para mayores de 6 años, añadiendo el uso del dinero Monopoly para practicar sumas, lectura de cartas y decisiones rápidas. Siempre con partidas rápidas y divertidas. Incluye 6 peones coleccionables con simpáticos personajes como pingüino, coche, patito o dinosaurio, más dinero de juguete y cartas de propiedad. Los colores llamativos hacen más atractiva la experiencia. Diseñado para 2 a 6 jugadores, perfecto para compartir en familia o con amigos. De 2 a 6 jugadores, 20-30 minutos por partida, a partir de 4 años.',
    price: '18.91€',
    imageUrl: '/img/products/monopoly-junior.jpg',
    amazonUrl: 'https://amzn.to/48VAcya',
    delivery: 'Entrega rápida',
    rating: 4.6,
    reviewsCount: 4676,
    ageRange: ['2-4', '5-7', '8-11', 'familia'],
    minPlayers: 2,
    maxPlayers: 6,
    minDuration: 20,
    maxDuration: 30,
    experienceLevel: 'beginner',
    feeling: ['competitive'],
    theme: ['fantasy'], // Temática infantil con personajes divertidos
    priceRange: '<20',
  },
  {
    gameName: 'Rhino Hero',
    asin: 'B01MYCC05O',
    title: 'HABA Rhino Hero - Juego Infantil de Mesa de Habilidad',
    description:
      'HABA - Rhino Hero es un juego infantil de mesa de habilidad para superhéroes y superheroínas a partir de 5 años. Rhino Hero vuelve a la acción para escalar el rascacielos tridimensional de cartas más alto que se pueda crear. Cada nuevo piso será un reto tambaleante a superar. Incluye una estupenda figura de Rhino Hero en madera de haya procedente de bosques de gestión sostenible, con acabado de pintura al agua no tóxica. Made in Germany. Diversión en familia y amigos con este juego que une a generaciones en torno a la mesa. Pon a prueba tu maña y pulso en este juego de reglas sencillas que desafía la gravedad. Incluye 31 tejados (cartas de acción), 28 paredes, 1 cimiento (carta de inicio), 1 Rhino Hero e instrucciones. De 2 a 5 jugadores, 10-15 minutos por partida, a partir de 5 años.',
    price: '9.99€',
    imageUrl: '/img/products/rhino-hero.jpg',
    amazonUrl: 'https://amzn.to/3ODavvo',
    delivery: 'Entrega rápida',
    rating: 4.8,
    reviewsCount: 906,
    ageRange: ['5-7', '8-11', '12+', 'familia'],
    minPlayers: 2,
    maxPlayers: 5,
    minDuration: 10,
    maxDuration: 15,
    experienceLevel: 'beginner',
    feeling: ['party', 'competitive'],
    theme: ['fantasy'], // Superhéroes animales
    priceRange: '<20',
  },
  {
    gameName: 'Dragomino',
    asin: 'B08BZFF5TX',
    title: 'Dragomino - Kinderspiel des Jahres 2021 (Kingdomino para Niños)',
    description:
      'Blue Orange Games - Dragomino es un juego de Bruno Cathala con Marie y Wilfried Fort, versión infantil del exitoso Kingdomino. Explora una isla misteriosa y descubre huevos de dragón mientras colocas losetas de dominó. Un juego de colocación de losetas simplificado y adaptado para los más pequeños. Los jugadores exploran islas y buscan huevos de dragón bebé. Cada loseta de dominó muestra dos paisajes diferentes, y al colocarlas los niños intentan reunir conjuntos del mismo tipo de terreno para encontrar dragones. Ganador del premio Kinderspiel des Jahres 2021 (Mejor Juego Infantil del Año). Edición para niños con reglas sencillas y componentes atractivos. De 2 a 4 jugadores, 15-20 minutos por partida, a partir de 5 años.',
    price: '18.95€',
    imageUrl: '/img/products/dragomino.jpg',
    amazonUrl: 'https://amzn.to/42guHGF',
    delivery: 'Entrega rápida',
    rating: 4.8,
    reviewsCount: 765,
    ageRange: ['5-7', '8-11', 'familia'],
    minPlayers: 2,
    maxPlayers: 4,
    minDuration: 15,
    maxDuration: 20,
    experienceLevel: 'beginner',
    feeling: ['puzzle', 'competitive'],
    theme: ['fantasy'], // Dragones
    priceRange: '<20',
  },
  {
    gameName: 'Pillado',
    asin: 'B07Q4X195G',
    title: 'Pillado - Juego de Mesa Cooperativo (Outfoxed en Español)',
    description:
      'Ludilo - Pillado es un juego de mesa cooperativo para niños 5 años o más, donde se debe colaborar para descubrir el sospechoso que se llevó la tarta. Un zorro ha robado un pastel y los jugadores deben trabajar juntos siguiendo las pistas para descubrir quién fue antes de que escape. Juego educativo que estimula habilidades como la lógica, la cooperación, la solución de problemas y la planificación. Perfecto para jugar en familia y fomentar el trabajo en equipo. Las partidas duran aproximadamente 20 minutos, ideal para niños dado que no son muy largas. Incluye 332 cartas, 12 pistas, 4 fichas, 3 dados, 1 figura de zorro, 1 decodificador de pistas, tablero y reglas. Un juego cooperativo de deducción perfecto para niños. De 2 a 4 jugadores, 20 minutos por partida, a partir de 5 años.',
    price: '24.99€',
    imageUrl: '/img/products/outfoxed.jpg',
    amazonUrl: 'https://amzn.to/48eDQmK',
    delivery: 'Entrega rápida',
    rating: 4.7,
    reviewsCount: 1147,
    ageRange: ['5-7', '8-11', 'familia'],
    minPlayers: 2,
    maxPlayers: 4,
    minDuration: 20,
    maxDuration: 20,
    experienceLevel: 'beginner',
    feeling: ['cooperative', 'puzzle'],
    theme: ['mystery'], // Detectives/misterio
    priceRange: '20-30',
  },
  {
    gameName: 'La Cucaracha',
    asin: 'B0DJLQCPPK',
    title: 'Ravensburger La Cucaracha - Juego de Mesa con Hexbug Nano',
    description:
      'Ravensburger - La Cucaracha es un juego de mesa para niños de 5 años o más donde tendrás que cazar a la cucaracha Hexbug Nano que se pasea por la cocina y encerrarla en tu trampa. Tira el dado y te mostrará qué utensilio girar: una cuchara, un cuchillo o un tenedor. Gíralos con inteligencia, habilidad y rapidez de reflejos para atrapar la cucaracha robótica real antes que los demás jugadores. Un juego de reacción frenético y divertido que pone a prueba la velocidad, el buen ojo y los reflejos. Se necesita rapidez para girar los utensilios antes de que los demás te provoquen a actuar. Gana el primero que consiga cinco cucarachas. Requiere pilas. Edición en castellano. De 2 a 4 jugadores, 20 minutos por partida, a partir de 5 años.',
    price: '29.99€',
    imageUrl: '/img/products/la-cucaracha.jpg',
    amazonUrl: 'https://amzn.to/3Qlhv0z',
    delivery: 'Entrega rápida',
    rating: 4.5,
    reviewsCount: 5170,
    ageRange: ['5-7', '8-11', 'familia'],
    minPlayers: 2,
    maxPlayers: 4,
    minDuration: 20,
    maxDuration: 20,
    experienceLevel: 'beginner',
    feeling: ['party', 'competitive'],
    theme: ['nature'], // Insectos/cocina
    priceRange: '20-30',
  },
  {
    gameName: 'Qwirkle',
    asin: 'B00WG343EI',
    title: 'Qwirkle - Juego de Mesa de Estrategia y Táctica',
    description:
      'Ludilo - Qwirkle es un juego de mesa de táctica que consiste en conectar colores y formas. Planifica bien los movimientos y la estrategia. Puntúa creando líneas de fichas del mismo color o forma sin repetirlas. ¡Crea una línea de seis y puntúa un Qwirkle! Perfecto tanto para niños como para adultos. Desarrolla varias habilidades como la visión espacial, estrategia y toma de decisiones. Hay que pensar bien la táctica para conectar los colores y las formas y sumar más puntos que tus adversarios. Un juego abstracto premiado con pensamiento lógico. Fácil de aprender pero con estrategia profunda. Incluye 108 fichas de madera, bolsa de tela y reglas de juego. De 2 a 4 jugadores, 30 minutos por partida, a partir de 6 años.',
    price: '29.90€',
    imageUrl: '/img/products/qwirkle.jpg',
    amazonUrl: 'https://amzn.to/4cvurZ5',
    delivery: 'Entrega rápida',
    rating: 4.4,
    reviewsCount: 33,
    ageRange: ['5-7', '8-11', '12+', 'familia'],
    minPlayers: 2,
    maxPlayers: 4,
    minDuration: 30,
    maxDuration: 30,
    experienceLevel: 'beginner',
    feeling: ['puzzle', 'strategy'],
    theme: ['fantasy'], // Colores y formas abstractas
    priceRange: '20-30',
  },
  {
    gameName: 'Labyrinth',
    asin: 'B01HRGX0N8',
    title: 'Ravensburger Laberinto Mágico - Glow in the Dark',
    description:
      'Ravensburger - El Laberinto Mágico es uno de los juegos de mesa familiares más emblemáticos. Navega por el laberinto encantado para alcanzar tus objetivos secretos antes que los demás jugadores. Versión que brilla en la oscuridad con dos modos de juego: "Día" y "Noche", con piezas que brillan en la oscuridad. Una experiencia única llena de fantasía. Desliza las piezas del laberinto para crear caminos y alcanzar los tesoros. Juego de estrategia y memoria donde los caminos cambian en cada turno, poniendo a prueba tu lógica y orientación. Un clásico de estrategia y planificación para toda la familia. Simple de entender pero lleno de decisiones. Combina aventura y emoción, perfecto para tardes de juegos familiares o partidas entre amigos. Forma parte del universo Laberinto con versiones temáticas como Super Mario, Harry Potter. De 2 a 4 jugadores, 20-30 minutos por partida, a partir de 7 años.',
    price: '25.19€',
    imageUrl: '/img/products/labyrinth.jpg',
    amazonUrl: 'https://amzn.to/4cl35Gj',
    delivery: 'Entrega rápida',
    rating: 4.7,
    reviewsCount: 709,
    ageRange: ['5-7', '8-11', '12+', 'familia'],
    minPlayers: 2,
    maxPlayers: 4,
    minDuration: 20,
    maxDuration: 30,
    experienceLevel: 'beginner',
    feeling: ['puzzle', 'strategy'],
    theme: ['fantasy'], // Laberinto mágico/tesoros
    priceRange: '20-30',
  },
  {
    gameName: 'Survive The Island',
    asin: 'B0DDY112WF',
    title: 'Survive The Island - Juego de Mesa Familiar de Supervivencia',
    description:
      'Asmodee Zygomatic - Survive The Island es un juego familiar de tipo battle royale ligero. Los jugadores intentan escapar de una isla que está hundiéndose, mientras evitan criaturas y buscan tesoros. Perfecto para introducirse en los juegos de mesa modernos. Dirige a 10 supervivientes en su huida de una isla en erupción. Recolecta tesoros y evita monstruos marinos y terrestres. Llega a tierra firme antes de que los volcanes hagan erupción y afronta la traición de otros jugadores. Incluye 1 tablero, 40 fichas de terreno, 75 fichas de madera (50 supervivientes, 13 criaturas, 12 balsas), 5 ayudas de juego y 1 dado de criatura. Con un juego inmersivo lleno de peligros y suspense, ofrece una experiencia de traiciones y trucos sucios que mantendrá a los jugadores en vilo hasta el final. De 2 a 5 jugadores, a partir de 8 años, 45 minutos por partida.',
    price: '27.99€',
    imageUrl: '/img/products/survive-the-island.jpg',
    amazonUrl: 'https://amzn.to/4vC4Kie',
    delivery: 'Entrega rápida',
    rating: 4.8,
    reviewsCount: 69,
    ageRange: ['8-11', '12+', 'familia'],
    minPlayers: 2,
    maxPlayers: 5,
    minDuration: 45,
    maxDuration: 45,
    experienceLevel: 'beginner',
    feeling: ['competitive', 'party'],
    theme: ['adventure', 'nature'],
    priceRange: '20-30',
  },
  {
    gameName: 'La Isla Prohibida',
    asin: 'B007XDQX1C',
    title: 'La Isla Prohibida - Juego de Mesa Cooperativo',
    description:
      'Devir - La Isla Prohibida es un juego cooperativo familiar donde entraréis en la piel de 4 aventureros que deben recuperar los tesoros de una isla. Premio Juego del Año 2011. Los jugadores deben trabajar juntos para recuperar cuatro tesoros sagrados antes de que la isla se hunda bajo las olas. Cada jugador asume el rol de un aventurero con habilidades únicas. Temática de aventura cooperativa donde la comunicación y la estrategia en equipo son esenciales para ganar. Un juego cooperativo de mesa perfecto para familias. De 2 a 4 jugadores, a partir de 10 años, duración aproximada de 30 minutos por partida.',
    price: '23.62€',
    imageUrl: '/img/products/forbidden-island.jpg',
    amazonUrl: 'https://amzn.to/3Qg3Yre',
    delivery: 'Entrega rápida',
    rating: 4.7,
    reviewsCount: 694,
    ageRange: ['8-11', '12+', 'familia'],
    minPlayers: 2,
    maxPlayers: 4,
    minDuration: 30,
    maxDuration: 30,
    experienceLevel: 'beginner',
    feeling: ['cooperative', 'puzzle'],
    theme: ['adventure'],
    priceRange: '20-30',
  },
  // Puedes agregar más productos aquí manualmente
];

/**
 * Agrega el tag de afiliado a una URL de Amazon
 */
export function addAffiliateTag(url: string, tag?: string): string {
  if (!tag || tag.trim() === '') return url;

  // Si la URL ya tiene parámetros
  if (url.includes('?')) {
    // Verificar si ya tiene un tag
    if (url.includes('tag=')) {
      // Reemplazar el tag existente
      return url.replace(/tag=[^&]*/, `tag=${tag}`);
    }
    // Agregar el tag
    return `${url}&tag=${tag}`;
  }

  // Si no tiene parámetros, agregar el tag
  return `${url}?tag=${tag}`;
}

/**
 * Busca productos en la base de datos local por nombre de juego
 */
const normalize = (s: string) =>
  s.toLowerCase().trim().replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ');

export function findProductsByGameName(gameName: string): ProductData[] {
  const normalizedSearch = normalize(gameName);

  const exactMatches = PRODUCTS_DATABASE.filter(
    (product) => normalize(product.gameName) === normalizedSearch
  );

  if (exactMatches.length > 0) {
    return exactMatches;
  }

  const partialMatches = PRODUCTS_DATABASE.filter((product) => {
    const normalizedProduct = normalize(product.gameName);
    return (
      normalizedProduct.includes(normalizedSearch) ||
      normalizedSearch.includes(normalizedProduct)
    );
  });

  return partialMatches;
}

/**
 * Obtiene productos aleatorios de la base de datos si no hay coincidencias
 */
export function getRandomProducts(count: number = 2): ProductData[] {
  const shuffled = [...PRODUCTS_DATABASE].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
}

/**
 * Interpreta un rango de presupuesto del texto del usuario y lo convierte a los rangos disponibles
 * Ejemplos: "entre 20 y 40" → ['20-30', '30-45'], "máximo 25" → ['<20', '20-30']
 */
export function interpretBudgetRange(
  text: string
): ('<20' | '20-30' | '30-45' | '45+')[] {
  const normalized = text.toLowerCase().trim();

  // Si coincide exactamente con una opción predefinida, usar el mapeo estándar
  // Soportar tanto guiones cortos (-) como largos (–) por compatibilidad
  const budgetMapping: Record<string, ('<20' | '20-30' | '30-45' | '45+')[]> = {
    '<20 €': ['<20'],
    '20-30 €': ['20-30'],
    '20–30 €': ['20-30'],
    '30-45 €': ['30-45'],
    '30–45 €': ['30-45'],
    '>45 €': ['45+'],
    'me da igual': ['<20', '20-30', '30-45', '45+'],
  };

  if (budgetMapping[normalized]) {
    return budgetMapping[normalized];
  }

  // Extraer números del texto
  const numbers = text.match(/\d+/g)?.map(Number) || [];

  if (numbers.length === 0) {
    // Si no hay números, intentar detectar palabras clave
    if (
      normalized.includes('barato') ||
      normalized.includes('económico') ||
      normalized.includes('poco')
    ) {
      return ['<20'];
    }
    if (
      normalized.includes('caro') ||
      normalized.includes('premium') ||
      normalized.includes('mucho')
    ) {
      return ['45+'];
    }
    // Fallback: todos los rangos
    return ['<20', '20-30', '30-45', '45+'];
  }

  // Detectar patrones de rango
  let minPrice: number | null = null;
  let maxPrice: number | null = null;

  // Patrón: "entre X y Y", "X-Y", "X a Y"
  const rangePattern = /(?:entre\s+)?(\d+)\s*(?:y|a|-|hasta)\s*(\d+)/i;
  const rangeMatch = text.match(rangePattern);
  if (rangeMatch) {
    minPrice = Math.min(Number(rangeMatch[1]), Number(rangeMatch[2]));
    maxPrice = Math.max(Number(rangeMatch[1]), Number(rangeMatch[2]));
  } else {
    // Patrón: "máximo X", "hasta X", "menos de X"
    const maxPattern = /(?:máximo|hasta|menos\s+de|máx)\s*(\d+)/i;
    const maxMatch = text.match(maxPattern);
    if (maxMatch) {
      maxPrice = Number(maxMatch[1]);
      minPrice = 0;
    } else {
      // Patrón: "mínimo X", "al menos X", "desde X"
      const minPattern = /(?:mínimo|al\s+menos|desde|mín)\s*(\d+)/i;
      const minMatch = text.match(minPattern);
      if (minMatch) {
        minPrice = Number(minMatch[1]);
        maxPrice = Infinity;
      } else if (numbers.length === 1) {
        // Si solo hay un número, asumir que es el máximo
        maxPrice = numbers[0];
        minPrice = 0;
      } else if (numbers.length >= 2) {
        // Si hay múltiples números, usar el primero como mínimo y el último como máximo
        minPrice = Math.min(...numbers);
        maxPrice = Math.max(...numbers);
      }
    }
  }

  // Convertir el rango a los rangos disponibles según solapamiento
  const availableRanges: ('<20' | '20-30' | '30-45' | '45+')[] = [];

  if (minPrice === null || maxPrice === null) {
    // Si no se pudo determinar el rango, retornar todos
    return ['<20', '20-30', '30-45', '45+'];
  }

  // Verificar solapamiento con cada rango disponible
  // <20: 0-20
  if (minPrice < 20 && maxPrice > 0) {
    availableRanges.push('<20');
  }

  // 20-30: 20-30
  if (minPrice < 30 && maxPrice >= 20) {
    availableRanges.push('20-30');
  }

  // 30-45: 30-45
  if (minPrice < 45 && maxPrice >= 30) {
    availableRanges.push('30-45');
  }

  // 45+: 45+
  if (maxPrice >= 45) {
    availableRanges.push('45+');
  }

  // Si no hay solapamiento con ningún rango, usar el rango más cercano
  if (availableRanges.length === 0) {
    if (maxPrice < 20) {
      return ['<20'];
    } else if (maxPrice < 30) {
      return ['20-30'];
    } else if (maxPrice < 45) {
      return ['30-45'];
    } else {
      return ['45+'];
    }
  }

  return availableRanges;
}

/**
 * Ordena productos por flexibilidad de jugadores (rango más amplio primero).
 * Útil cuando el usuario eligió "No lo sé" en jugadores: priorizar juegos flexibles.
 */
export function sortByPlayerFlexibility(
  products: ProductData[]
): ProductData[] {
  return [...products].sort((a, b) => {
    const flexA = a.maxPlayers - a.minPlayers;
    const flexB = b.maxPlayers - b.minPlayers;
    return flexB - flexA;
  });
}

/**
 * Indica si debemos priorizar juegos flexibles (p. ej. "No lo sé" en jugadores).
 */
export function shouldPrioritizeFlexiblePlayers(preferences: {
  players?: string | string[];
}): boolean {
  if (!preferences.players) return true;
  const p = Array.isArray(preferences.players)
    ? preferences.players
    : [preferences.players];
  if (p.length === 0) return true;
  return p.every(
    (s) =>
      typeof s === 'string' && s.toLowerCase().includes('no lo sé')
  );
}

/**
 * Filtra productos según las preferencias del usuario
 */
export function filterProductsByPreferences(preferences: {
  age?: string;
  recipient?: string;
  players?: string | string[];
  duration?: string | string[];
  experience?: string | string[]; // Puede ser string o array cuando se pasan todas las opciones
  feeling?: string | string[];
  theme?: string | string[];
  budget?: string | ('<20' | '20-30' | '30-45' | '45+')[]; // Aceptar también array de rangos
}): ProductData[] {
  let filtered = [...PRODUCTS_DATABASE];

  // Filtrar por edad
  // Niño/a → excluir juegos con edad mínima superior. Adolescente → excluir infantiles, permitir familia+adultos. Adulto → excluir infantiles. Familia → familiares + adultos accesibles.
  if (preferences.age) {
    const ageMapping: Record<string, string[]> = {
      '2-4 años': ['2-4'],
      '2–4 años': ['2-4'],
      '5-7 años': ['2-4', '5-7'], // excluir mínima superior: solo 2-4 y 5-7
      '5–7 años': ['2-4', '5-7'],
      '8-11 años': ['2-4', '5-7', '8-11'],
      '8–11 años': ['2-4', '5-7', '8-11'],
      '12+ años': ['12+'],
      Familia: ['2-4', '5-7', '8-11', '12+', 'familia'],
    };
    const targetAges: string[] =
      preferences.recipient === 'Para un adolescente'
        ? ['12+', 'familia'] // excluir infantiles; permitir familiares y adultos suaves
        : ageMapping[preferences.age] || [];
    if (targetAges.length > 0) {
      filtered = filtered.filter((product) =>
        targetAges.some((age) => product.ageRange.includes(age))
      );
    }
  }

  // Filtrar por número de jugadores (soporta selecciones múltiples)
  // "No lo sé" y otros rangos no van juntos; si solo "No lo sé", no filtrar (priorizar flexibles después)
  if (preferences.players) {
    const players = Array.isArray(preferences.players)
      ? preferences.players
      : [preferences.players];
    const hasNoLoSe = players.some(
      (p) => typeof p === 'string' && p.toLowerCase().includes('no lo sé')
    );
    const others = players.filter(
      (p) => typeof p !== 'string' || !p.toLowerCase().includes('no lo sé')
    );

    const playerRanges: Array<{ min: number; max: number | null }> = [];
    if (!hasNoLoSe || others.length > 0) {
      others.forEach((playerOption) => {
        const s = String(playerOption);
        if (s === 'Solo') {
          playerRanges.push({ min: 1, max: 1 }); // excluir juegos sin modo solitario
        } else if (s === '2 personas') {
          playerRanges.push({ min: 2, max: 2 }); // excluir los que no funcionen bien a 2 (solo min/max por ahora)
        } else if (s === '3–4 personas' || s === '3-4 personas') {
          playerRanges.push({ min: 3, max: 4 });
        } else if (s === '5 o más') {
          playerRanges.push({ min: 5, max: null });
        }
      });
    }

    if (playerRanges.length > 0) {
      filtered = filtered.filter((product) => {
        // Un producto coincide si su rango de jugadores se solapa con cualquiera de los rangos seleccionados
        return playerRanges.some((range) => {
          // Si el rango seleccionado tiene límite superior
          if (range.max !== null) {
            // El producto debe tener jugadores en común con el rango
            return (
              product.minPlayers <= range.max && product.maxPlayers >= range.min
            );
          } else {
            // Si no hay límite superior (5 o más), el producto debe soportar al menos 5 jugadores
            return product.maxPlayers >= range.min;
          }
        });
      });
    }
  }

  // Filtrar por duración (soporta selecciones múltiples)
  if (preferences.duration) {
    const durationMapping: Record<string, { min: number; max: number }> = {
      '15-30 minutos': { min: 15, max: 30 },
      '30-60 minutos': { min: 30, max: 60 },
      '1-2 horas': { min: 60, max: 120 },
      'Más de 2 horas': { min: 120, max: 999 },
    };

    // Manejar selecciones múltiples (array) o selección única (string)
    const durations = Array.isArray(preferences.duration)
      ? preferences.duration
      : [preferences.duration];

    const targetDurations = durations
      .map((d) => durationMapping[d])
      .filter((d) => d !== undefined);

    if (targetDurations.length > 0) {
      filtered = filtered.filter((product) => {
        // Un producto coincide si su duración se solapa con cualquiera de las duraciones seleccionadas
        return targetDurations.some(
          (targetDuration) =>
            product.minDuration <= targetDuration.max &&
            product.maxDuration >= targetDuration.min
        );
      });
    }
  }

  // Filtrar por experiencia (soporta selecciones múltiples)
  // Si es un array con todas las opciones, no filtrar (sin preferencia)
  if (preferences.experience) {
    const experiences = Array.isArray(preferences.experience)
      ? preferences.experience
      : [preferences.experience];
    
    // Si se pasaron todas las opciones (4 opciones), no filtrar
    const allOptions = ['No / casi nada', 'Un poco', 'Sí, pero no expertos', 'Expertos'];
    const hasAllOptions = experiences.length === allOptions.length &&
      allOptions.every(opt => experiences.includes(opt));
    
    if (!hasAllOptions) {
      const experienceMapping: Record<
        string,
        'beginner' | 'intermediate' | 'advanced' | 'expert'
      > = {
        'No / casi nada': 'beginner',
        'Un poco': 'intermediate', // "Un poco" incluye juegos intermedios accesibles como Catan
        'Sí, pero no expertos': 'intermediate',
        Expertos: 'advanced',
      };
      
      // Si hay múltiples experiencias, usar la más permisiva (la que permite más niveles)
      const targetLevels = experiences
        .map((exp) => experienceMapping[exp])
        .filter((level): level is 'beginner' | 'intermediate' | 'advanced' | 'expert' => level !== undefined);
      
      if (targetLevels.length > 0) {
        const levelOrder = ['beginner', 'intermediate', 'advanced', 'expert'];
        // Usar el nivel más alto (más permisivo) de los seleccionados
        const targetIndex = Math.max(...targetLevels.map(level => levelOrder.indexOf(level)));
        filtered = filtered.filter((product) => {
          const productIndex = levelOrder.indexOf(product.experienceLevel);
          // Permitir el nivel objetivo y niveles inferiores
          return productIndex <= targetIndex;
        });
      }
    }
  }

  // Filtrar por feeling/tipo de juegos (soporta selecciones múltiples)
  if (preferences.feeling) {
    const feelingMapping: Record<string, string[]> = {
      'Pensar y planificar': ['strategy'],
      'Resolver retos o acertijos': ['puzzle'],
      Competir: ['competitive'],
      'Jugar cooperando': ['cooperative'],
      'Reírse y sorprenderse': ['party'],
      'No lo sé / algo sencillo': [
        'strategy',
        'puzzle',
        'competitive',
        'cooperative',
        'party',
      ],
    };

    // Manejar selecciones múltiples (array) o selección única (string)
    const feelings = Array.isArray(preferences.feeling)
      ? preferences.feeling
      : [preferences.feeling];

    // Recopilar todos los feelings objetivo de todas las selecciones
    const allTargetFeelings = new Set<string>();
    feelings.forEach((feeling) => {
      const mappedFeelings = feelingMapping[feeling] || [];
      mappedFeelings.forEach((f) => allTargetFeelings.add(f));
    });

    // Si hay "No lo sé / algo sencillo", no filtrar (aceptar todos)
    if (feelings.includes('No lo sé / algo sencillo')) {
      // No filtrar por feeling
    } else if (allTargetFeelings.size > 0) {
      // Un producto coincide si tiene al menos uno de los feelings objetivo
      filtered = filtered.filter((product) =>
        Array.from(allTargetFeelings).some((feeling) =>
          product.feeling.includes(feeling)
        )
      );
    }
  }

  // Filtrar por theme/tema (soporta selecciones múltiples)
  // "No lo sé" y otros temas no van juntos; si solo "No lo sé", no filtrar
  if (preferences.theme) {
    const themeMapping: Record<string, string[]> = {
      'Magia y fantasía': ['fantasy'],
      'Espacio y futuro': ['sci-fi'],
      'Exploración y aventuras': ['adventure'],
      'Detectives y misterios': ['mystery'],
      'Animales y naturaleza': ['nature'],
      'Época histórica': ['historical'],
      'Deportes y competición': ['sports'],
    };

    const themes = Array.isArray(preferences.theme)
      ? preferences.theme
      : [preferences.theme];
    const hasNoLoSe = themes.some(
      (t) => typeof t === 'string' && t.toLowerCase().includes('no lo sé')
    );
    const others = themes.filter(
      (t) => typeof t !== 'string' || !t.toLowerCase().includes('no lo sé')
    );

    if (!hasNoLoSe && others.length > 0) {
      const allTargetThemes = new Set<string>();
      others.forEach((theme) => {
        const mapped = themeMapping[String(theme)] || [];
        mapped.forEach((t) => allTargetThemes.add(t));
      });
      if (allTargetThemes.size > 0) {
        filtered = filtered.filter((product) =>
          Array.from(allTargetThemes).some((theme) =>
            product.theme.includes(theme)
          )
        );
      }
    }
  }

  // Filtrar por presupuesto
  if (preferences.budget) {
    let targetBudgets: ('<20' | '20-30' | '30-45' | '45+')[] = [];

    // Si es un array de rangos (ya interpretado), usarlo directamente
    if (Array.isArray(preferences.budget)) {
      targetBudgets = preferences.budget;
    } else {
      // Si es un string, usar el mapeo estándar o interpretar
      // Soportar tanto guiones cortos (-) como largos (–) por compatibilidad
      const budgetMapping: Record<
        string,
        ('<20' | '20-30' | '30-45' | '45+')[]
      > = {
        '<20 €': ['<20'],
        '<20': ['<20'],
        '20-30 €': ['20-30'],
        '20–30 €': ['20-30'],
        '20-30': ['20-30'],
        '30-45 €': ['30-45'],
        '30–45 €': ['30-45'],
        '30-45': ['30-45'],
        '>45 €': ['45+'],
        '45+': ['45+'],
        'Me da igual': ['<20', '20-30', '30-45', '45+'],
        'me da igual': ['<20', '20-30', '30-45', '45+'],
      };
      targetBudgets = budgetMapping[preferences.budget] || [];

      // Si no está en el mapeo estándar, intentar interpretar el texto
      if (targetBudgets.length === 0) {
        targetBudgets = interpretBudgetRange(preferences.budget);
      }
    }

    if (targetBudgets.length > 0) {
      // Solo filtrar si no es "Me da igual" (que incluye todos los rangos)
      const isAllRanges =
        targetBudgets.length === 4 &&
        targetBudgets.includes('<20') &&
        targetBudgets.includes('20-30') &&
        targetBudgets.includes('30-45') &&
        targetBudgets.includes('45+');

      if (!isAllRanges) {
        filtered = filtered.filter((product) =>
          targetBudgets.includes(product.priceRange)
        );
      }
    }
  }

  return filtered;
}

/**
 * Valida que un producto tenga todas las características necesarias y coherentes
 */
export function validateProduct(product: ProductData): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  // Validar campos requeridos
  if (!product.gameName || product.gameName.trim() === '') {
    errors.push('gameName es requerido');
  }
  if (!product.asin || product.asin.trim() === '') {
    errors.push('asin es requerido');
  }
  if (!product.title || product.title.trim() === '') {
    errors.push('title es requerido');
  }
  if (!product.amazonUrl || product.amazonUrl.trim() === '') {
    errors.push('amazonUrl es requerido');
  }

  // Validar características de filtrado
  if (!product.ageRange || product.ageRange.length === 0) {
    errors.push('ageRange debe tener al menos un valor');
  }
  if (product.minPlayers < 1) {
    errors.push('minPlayers debe ser al menos 1');
  }
  if (product.maxPlayers < product.minPlayers) {
    errors.push('maxPlayers debe ser mayor o igual a minPlayers');
  }
  if (product.minDuration < 0) {
    errors.push('minDuration debe ser positivo');
  }
  if (product.maxDuration < product.minDuration) {
    errors.push('maxDuration debe ser mayor o igual a minDuration');
  }
  if (
    !['beginner', 'intermediate', 'advanced', 'expert'].includes(
      product.experienceLevel
    )
  ) {
    errors.push(
      'experienceLevel debe ser uno de: beginner, intermediate, advanced, expert'
    );
  }
  if (!product.feeling || product.feeling.length === 0) {
    errors.push('feeling debe tener al menos un valor');
  }
  if (!product.theme || product.theme.length === 0) {
    errors.push('theme debe tener al menos un valor');
  }
  if (!['<20', '20-30', '30-45', '45+'].includes(product.priceRange)) {
    errors.push('priceRange debe ser uno de: <20, 20-30, 30-45, 45+');
  }

  // Validar formato de URL de Amazon
  if (product.amazonUrl && !product.amazonUrl.includes('amazon.es')) {
    errors.push('amazonUrl debe ser una URL de Amazon España');
  }

  // Validar formato de ASIN (debe tener 10 caracteres alfanuméricos)
  if (product.asin && !/^[A-Z0-9]{10}$/.test(product.asin)) {
    errors.push('asin debe tener 10 caracteres alfanuméricos');
  }

  // Las imágenes son locales, no necesitan validación de formato

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Valida todos los productos en la base de datos
 */
export function validateAllProducts(): {
  total: number;
  valid: number;
  invalid: number;
  errors: Array<{ gameName: string; errors: string[] }>;
} {
  const errors: Array<{ gameName: string; errors: string[] }> = [];
  let validCount = 0;

  for (const product of PRODUCTS_DATABASE) {
    const validation = validateProduct(product);
    if (!validation.valid) {
      errors.push({
        gameName: product.gameName,
        errors: validation.errors,
      });
    } else {
      validCount++;
    }
  }

  return {
    total: PRODUCTS_DATABASE.length,
    valid: validCount,
    invalid: errors.length,
    errors,
  };
}

/**
 * Re-exportar tipos y funciones de enriquecimiento para uso externo
 */
export type { ProductDataWithRankings } from './utils/enrich-products';
export {
  enrichProductWithRankings,
  enrichProductsWithRankings,
  getRankingInfoForProduct,
} from './utils/enrich-products';
