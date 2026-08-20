/**
 * Utilidades para convertir las preferencias del chat a filtros de productos
 */

export interface ChatPreferences {
  recipient?: string[];
  players?: string[];
  duration?: string[];
  experience?: string[];
  feeling?: string[];
  theme?: string[];
  budget?: string[];
}

export interface ProductFilters {
  minPlayers?: number;
  maxPlayers?: number | null;
  minDuration?: number;
  maxDuration?: number | null;
  experienceLevel?: ('beginner' | 'intermediate' | 'advanced' | 'expert')[];
  feeling?: string[];
  theme?: string[];
  priceRange?: ('<20' | '20-30' | '30-45' | '45+')[];
  ageRange?: string[];
}

/**
 * Rango acumulado de un filtro numérico. `max: null` significa "sin techo".
 */
interface Bound {
  min: number;
  max: number | null;
}

/**
 * Ensancha un rango para que incluya otro.
 *
 * La clave está en `max`: `null` representa "sin límite superior" y por tanto
 * gana siempre sobre cualquier valor concreto. La versión anterior usaba
 * `max === null ? N : Math.max(max, N)`, de modo que una opción sin techo
 * procesada antes de una acotada perdía el `null` y volvía a un número: marcar
 * "Solo" y "5 o más" acababa en `{min: 1, max: 1}` y descartaba todos los juegos
 * de grupo. Con esta función el resultado ya no depende del orden.
 */
function widenBound(
  current: Bound | null,
  min: number,
  max: number | null
): Bound {
  if (!current) return { min, max };
  return {
    min: Math.min(current.min, min),
    max: current.max === null || max === null ? null : Math.max(current.max, max),
  };
}

/**
 * Normaliza los guiones: las opciones se escriben con guion largo (–) en la UI,
 * pero pueden llegar con guion corto (-) desde otras rutas de entrada.
 */
function normalizeOption(value: string): string {
  return value.replace(/[–—]/g, '-').trim();
}

/**
 * Cuando el usuario pasa una pregunta sin preferencia, el chat envía TODAS las
 * opciones disponibles. Eso hay que interpretarlo como "no filtrar", no como
 * "quedarse con la primera": leer `[0]` hacía que quien respondía "me da igual"
 * al presupuesto viera solo juegos de menos de 20 €.
 */
function isNoPreference(selected: string[], allOptions: string[]): boolean {
  if (selected.length < allOptions.length) return false;
  const normalized = new Set(selected.map((o) => normalizeOption(o).toLowerCase()));
  return allOptions.every((o) =>
    normalized.has(normalizeOption(o).toLowerCase())
  );
}

/** Opciones completas de cada pregunta, para detectar "sin preferencia". */
const ALL_OPTIONS = {
  players: ['Solo', '2 personas', '3–4 personas', '5 o más', 'No lo sé'],
  duration: ['15-30 minutos', '30-60 minutos', '1-2 horas', 'Más de 2 horas'],
  experience: ['No / casi nada', 'Un poco', 'Sí, pero no expertos', 'Expertos'],
  budget: ['<20 €', '20–30 €', '30–45 €', '>45 €', 'Me da igual'],
} as const;

/**
 * Convierte las preferencias del chat a filtros de productos
 */
export function convertChatPreferencesToFilters(
  selectedOptions: Record<string, string[]>
): ProductFilters {
  const filters: ProductFilters = {};

  // Players - Puede haber múltiples selecciones, calcular el rango más amplio
  // "No lo sé" y otros rangos no pueden ir juntos (UI lo impide); si solo "No lo sé", no filtrar
  if (selectedOptions.players && selectedOptions.players.length > 0) {
    const selected = selectedOptions.players;
    const others = selected.filter((p) => p !== 'No lo sé');

    // Sin preferencia (todas las opciones) o solo "No lo sé" → no filtrar.
    // Con "No lo sé" se priorizan además los juegos flexibles al recomendar.
    if (!isNoPreference(selected, [...ALL_OPTIONS.players]) && others.length > 0) {
      const PLAYER_RANGES: Record<string, [number, number | null]> = {
        Solo: [1, 1],
        '2 personas': [2, 2],
        '3-4 personas': [3, 4],
        '5 o más': [5, null],
      };

      let bound: Bound | null = null;
      others.forEach((players) => {
        const range = PLAYER_RANGES[normalizeOption(players)];
        if (range) bound = widenBound(bound, range[0], range[1]);
      });

      if (bound) {
        filters.minPlayers = bound.min;
        filters.maxPlayers = bound.max;
      }
    }
  }

  // Duration
  if (selectedOptions.duration && selectedOptions.duration.length > 0) {
    const selected = selectedOptions.duration;

    if (!isNoPreference(selected, [...ALL_OPTIONS.duration])) {
      const DURATION_RANGES: Record<string, [number, number | null]> = {
        '15-30 minutos': [15, 30],
        '30-60 minutos': [30, 60],
        '1-2 horas': [60, 120],
        'Más de 2 horas': [120, null],
      };

      let bound: Bound | null = null;
      selected.forEach((dur) => {
        const range = DURATION_RANGES[normalizeOption(dur)];
        if (range) bound = widenBound(bound, range[0], range[1]);
      });

      if (bound) {
        filters.minDuration = bound.min;
        filters.maxDuration = bound.max;
      }
    }
  }

  // Experience
  // El servidor trata 'experience' como pregunta de selección múltiple, así que
  // puede llegar como array (todas las opciones = sin preferencia). Se acumulan
  // los niveles de todas las opciones marcadas en lugar de leer solo la primera.
  if (selectedOptions.experience && selectedOptions.experience.length > 0) {
    const selected = selectedOptions.experience;

    if (!isNoPreference(selected, [...ALL_OPTIONS.experience])) {
      const EXPERIENCE_LEVELS: Record<
        string,
        ('beginner' | 'intermediate' | 'advanced' | 'expert')[]
      > = {
        'No / casi nada': ['beginner'],
        'Un poco': ['beginner', 'intermediate'],
        'Sí, pero no expertos': ['intermediate', 'advanced'],
        Expertos: ['advanced', 'expert'],
      };

      const levels = new Set<'beginner' | 'intermediate' | 'advanced' | 'expert'>();
      selected.forEach((option) => {
        EXPERIENCE_LEVELS[normalizeOption(option)]?.forEach((l) => levels.add(l));
      });

      if (levels.size > 0) {
        filters.experienceLevel = Array.from(levels);
      }
    }
  }

  // Feeling
  if (selectedOptions.feeling && selectedOptions.feeling.length > 0) {
    const feelings: string[] = [];

    selectedOptions.feeling.forEach((feeling) => {
      if (feeling === 'Pensar y planificar') {
        feelings.push('strategy');
      } else if (feeling === 'Resolver retos o acertijos') {
        feelings.push('puzzle');
      } else if (feeling === 'Competir') {
        feelings.push('competitive');
      } else if (feeling === 'Jugar cooperando') {
        feelings.push('cooperative');
      } else if (feeling === 'Reírse y sorprenderse') {
        feelings.push('party');
      }
      // "No lo sé / algo sencillo" no añade ningún filtro específico
    });

    if (feelings.length > 0) {
      filters.feeling = feelings;
    }
  }

  // Theme - "No lo sé" y otros temas no pueden ir juntos; si solo "No lo sé", no filtrar
  if (selectedOptions.theme && selectedOptions.theme.length > 0) {
    const hasNoLoSe = selectedOptions.theme.includes('No lo sé');
    const others = selectedOptions.theme.filter((t) => t !== 'No lo sé');
    if (hasNoLoSe && others.length === 0) {
      // "No lo sé" → no filtro por tema
    } else if (others.length > 0) {
      const themes: string[] = [];
      others.forEach((theme) => {
        if (theme === 'Magia y fantasía') {
          themes.push('fantasy');
        } else if (theme === 'Espacio y futuro') {
          themes.push('sci-fi');
        } else if (theme === 'Exploración y aventuras') {
          themes.push('adventure');
        } else if (theme === 'Detectives y misterios') {
          themes.push('mystery');
        } else if (theme === 'Animales y naturaleza') {
          themes.push('nature');
        } else if (theme === 'Época histórica') {
          themes.push('historical');
        } else if (theme === 'Deportes y competición') {
          themes.push('sports');
        }
      });
      if (themes.length > 0) {
        filters.theme = themes;
      }
    }
  }

  // Budget
  // El presupuesto es de selección múltiple: hay que acumular todos los rangos
  // marcados. Leer solo `[0]` ignoraba el resto y, cuando el chat enviaba todas
  // las opciones para indicar "me da igual", filtraba a juegos de menos de 20 €.
  if (selectedOptions.budget && selectedOptions.budget.length > 0) {
    const selected = selectedOptions.budget;

    if (!isNoPreference(selected, [...ALL_OPTIONS.budget])) {
      const PRICE_RANGES: Record<string, '<20' | '20-30' | '30-45' | '45+'> = {
        '<20 €': '<20',
        '20-30 €': '20-30',
        '30-45 €': '30-45',
        '>45 €': '45+',
      };

      const ranges = new Set<'<20' | '20-30' | '30-45' | '45+'>();
      selected.forEach((option) => {
        // "Me da igual" no está en el mapa: no añade filtro.
        const range = PRICE_RANGES[normalizeOption(option)];
        if (range) ranges.add(range);
      });

      if (ranges.size > 0) {
        filters.priceRange = Array.from(ranges);
      }
    }
  }

  // Recipient -> ageRange
  if (selectedOptions.recipient && selectedOptions.recipient.length > 0) {
    const recipient = selectedOptions.recipient[0];
    const ageRanges: string[] = [];

    if (recipient === 'Para un niño/a') {
      ageRanges.push('2-4', '5-7', '8-11');
    } else if (recipient === 'Para una familia') {
      ageRanges.push('familia', '8-11', '12+');
    } else if (recipient === 'Para un adolescente') {
      ageRanges.push('12+', 'familia'); // excluir infantiles; permitir familiares y adultos suaves
    } else if (recipient === 'Para un adulto') {
      ageRanges.push('12+');
    }

    if (ageRanges.length > 0) {
      filters.ageRange = ageRanges;
    }
  }

  return filters;
}
