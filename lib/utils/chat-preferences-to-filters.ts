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
 * Convierte las preferencias del chat a filtros de productos
 */
export function convertChatPreferencesToFilters(
  selectedOptions: Record<string, string[]>
): ProductFilters {
  const filters: ProductFilters = {};

  // Players - Puede haber múltiples selecciones, calcular el rango más amplio
  // "No lo sé" y otros rangos no pueden ir juntos (UI lo impide); si solo "No lo sé", no filtrar
  if (selectedOptions.players && selectedOptions.players.length > 0) {
    const hasNoLoSe = selectedOptions.players.includes('No lo sé');
    const others = selectedOptions.players.filter((p) => p !== 'No lo sé');
    if (hasNoLoSe && others.length === 0) {
      // "No lo sé" → no filtro por jugadores; se priorizarán flexibles al recomendar
    } else if (others.length > 0) {
      let minPlayers = Infinity;
      let maxPlayers: number | null = 0;

      others.forEach((players) => {
        if (players === 'Solo') {
          minPlayers = Math.min(minPlayers, 1);
          maxPlayers = maxPlayers === null ? 1 : Math.max(maxPlayers, 1);
        } else if (players === '2 personas') {
          minPlayers = Math.min(minPlayers, 2);
          maxPlayers = maxPlayers === null ? 2 : Math.max(maxPlayers, 2);
        } else if (players === '3–4 personas') {
          minPlayers = Math.min(minPlayers, 3);
          maxPlayers = maxPlayers === null ? 4 : Math.max(maxPlayers, 4);
        } else if (players === '5 o más') {
          minPlayers = Math.min(minPlayers, 5);
          maxPlayers = null; // Sin límite superior
        }
      });

      if (minPlayers !== Infinity) {
        filters.minPlayers = minPlayers;
        filters.maxPlayers = maxPlayers;
      }
    }
  }

  // Duration
  if (selectedOptions.duration && selectedOptions.duration.length > 0) {
    // Puede haber múltiples selecciones, tomamos el rango más amplio
    let minDuration = Infinity;
    let maxDuration: number | null = 0;

    selectedOptions.duration.forEach((dur) => {
      if (dur === '15-30 minutos') {
        minDuration = Math.min(minDuration, 15);
        maxDuration = maxDuration === null ? 30 : Math.max(maxDuration, 30);
      } else if (dur === '30-60 minutos') {
        minDuration = Math.min(minDuration, 30);
        maxDuration = maxDuration === null ? 60 : Math.max(maxDuration, 60);
      } else if (dur === '1-2 horas') {
        minDuration = Math.min(minDuration, 60);
        maxDuration = maxDuration === null ? 120 : Math.max(maxDuration, 120);
      } else if (dur === 'Más de 2 horas') {
        minDuration = Math.min(minDuration, 120);
        maxDuration = null; // Sin límite superior
      }
    });

    if (minDuration !== Infinity) {
      filters.minDuration = minDuration;
      filters.maxDuration = maxDuration;
    }
  }

  // Experience
  if (selectedOptions.experience && selectedOptions.experience.length > 0) {
    const experience = selectedOptions.experience[0];
    const experienceLevels: ('beginner' | 'intermediate' | 'advanced' | 'expert')[] = [];

    if (experience === 'No / casi nada') {
      experienceLevels.push('beginner');
    } else if (experience === 'Un poco') {
      experienceLevels.push('beginner', 'intermediate');
    } else if (experience === 'Sí, pero no expertos') {
      experienceLevels.push('intermediate', 'advanced');
    } else if (experience === 'Expertos') {
      experienceLevels.push('advanced', 'expert');
    }

    if (experienceLevels.length > 0) {
      filters.experienceLevel = experienceLevels;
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
  if (selectedOptions.budget && selectedOptions.budget.length > 0) {
    const budget = selectedOptions.budget[0];
    const priceRanges: ('<20' | '20-30' | '30-45' | '45+')[] = [];

    if (budget === '<20 €') {
      priceRanges.push('<20');
    } else if (budget === '20–30 €') {
      priceRanges.push('20-30');
    } else if (budget === '30–45 €') {
      priceRanges.push('30-45');
    } else if (budget === '>45 €') {
      priceRanges.push('45+');
    }
    // "Me da igual" no añade filtro de precio

    if (priceRanges.length > 0) {
      filters.priceRange = priceRanges;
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
