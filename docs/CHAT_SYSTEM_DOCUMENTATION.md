# Documentación del Sistema de Chat - QueJuegoRegalar

## 📋 Tabla de Contenidos

1. [Visión General](#visión-general)
2. [Arquitectura](#arquitectura)
3. [Flujo de Conversación](#flujo-de-conversación)
4. [Tipos de Preguntas](#tipos-de-preguntas)
5. [Gestión de Estado](#gestión-de-estado)
6. [Procesamiento de Respuestas](#procesamiento-de-respuestas)
7. [Generación de Recomendaciones](#generación-de-recomendaciones)
8. [Componentes Principales](#componentes-principales)
9. [API Endpoints](#api-endpoints)
10. [Estructura de Datos](#estructura-de-datos)

---

## 🎯 Visión General

El sistema de chat es un asistente conversacional que ayuda a los usuarios a encontrar el juego de mesa perfecto mediante una serie de preguntas estructuradas. El sistema utiliza IA (NVIDIA AI Service) para generar preguntas naturales y procesar respuestas, y una base de datos local de productos para generar recomendaciones personalizadas.

### Características Principales

- **Chat conversacional guiado**: Preguntas estructuradas en un orden específico
- **Opciones rápidas**: Botones de selección rápida para respuestas comunes (incluye "Para mí")
- **Selección múltiple**: Soporte para seleccionar múltiples opciones en ciertas preguntas
- **Asignación automática de edad**: La edad se asigna automáticamente según el destinatario
- **Filtrado inteligente**: Sistema de filtrado progresivo que relaja criterios si no hay resultados
- **Recomendaciones híbridas**: Combina filtrado de base de datos con sugerencias de IA
- **Confirmación de navegación**: Modales de confirmación antes de volver o iniciar nueva búsqueda
- **Sin persistencia automática**: El chat no se guarda automáticamente en localStorage cuando el usuario se va

---

## 🏗️ Arquitectura

### Componentes Principales

```
┌─────────────────┐
│   Frontend      │
│  (pages/chat.tsx)│
└────────┬────────┘
         │
         │ HTTP POST
         ▼
┌─────────────────┐
│   API Route     │
│ (pages/api/chat.ts)│
└────────┬────────┘
         │
    ┌────┴────┐
    │         │
    ▼         ▼
┌────────┐ ┌──────────────┐
│  IA    │ │  Base de    │
│ Service│ │  Datos      │
│(NVIDIA)│ │(products-db)│
└────────┘ └──────────────┘
```

### Flujo de Datos

1. **Frontend** → Usuario interactúa con la interfaz
2. **Frontend** → Envía mensajes al API
3. **API** → Procesa mensajes y extrae preferencias
4. **API** → Determina siguiente pregunta o genera recomendaciones
5. **API** → Usa IA para generar preguntas naturales
6. **API** → Filtra productos según preferencias
7. **API** → Opcionalmente usa IA para complementar recomendaciones
8. **API** → Devuelve respuesta al Frontend
9. **Frontend** → Muestra respuesta y opciones rápidas

---

## 🔄 Flujo de Conversación

### Secuencia de Preguntas

El sistema sigue un orden estricto de preguntas:

1. **Recipient** (Destinatario): ¿Para quién va dirigido el juego?
2. **Players** (Jugadores): ¿Cuántas personas suelen jugar juntas?
3. **Duration** (Duración): ¿Cuánto tiempo quieres que dure una partida?
4. **Experience** (Experiencia): ¿Han jugado antes a juegos de mesa modernos?
5. **Feeling** (Tipo de juegos): ¿Qué tipo de juegos le suelen gustar más?
6. **Budget** (Presupuesto): Presupuesto máximo
7. **Additional** (Adicional): ¿Quieres añadir algo más?

### Asignación Automática de Edad

La edad **NO se pregunta**, se asigna automáticamente según el destinatario:

- **"Para una familia"** → `'Familia'` (todas las edades: 2-4, 5-7, 8-11, 12+)
- **"Para un niño/a"** → `'Familia'` (todas las edades infantiles)
- **"Para mí"**, **"Para mi pareja"**, **"Para un amigo/a"** → `'12+ años'`

### Flujo Detallado

```
1. Usuario inicia chat
   ↓
2. Sistema muestra mensaje de bienvenida con pregunta de destinatario
   ↓
3. Usuario selecciona destinatario (opción rápida o texto)
   ↓
4. Sistema asigna edad automáticamente
   ↓
5. Sistema genera siguiente pregunta (jugadores)
   ↓
6. Usuario responde
   ↓
7. Repetir pasos 5-6 hasta completar todas las preguntas
   ↓
8. Sistema genera recomendaciones
   ↓
9. Sistema muestra productos recomendados
```

---

## 📝 Tipos de Preguntas

### 1. Recipient (Destinatario)
- **Tipo**: Selección única
- **Opciones**: 
  - Para mí
  - Para un amigo/a
  - Para un niño/a
  - Para mi pareja
  - Para una familia
- **Comportamiento especial**: Asigna edad automáticamente
- **Opciones rápidas**: Todas las opciones están disponibles como botones rápidos en la página principal, incluyendo "Para mí" (añadida recientemente)

### 2. Players (Jugadores)
- **Tipo**: Selección única
- **Opciones**:
  - 1 (juegos individuales)
  - 2
  - 3–4
  - 5 o más

### 3. Duration (Duración)
- **Tipo**: Selección múltiple
- **Opciones**:
  - 15-30 minutos
  - 30-60 minutos
  - 1-2 horas
  - Más de 2 horas
- **Comportamiento**: Usuario puede seleccionar múltiples opciones

### 4. Experience (Experiencia)
- **Tipo**: Selección única
- **Opciones**:
  - No / casi nada
  - Un poco
  - Sí, pero no expertos
  - Expertos

### 5. Feeling (Tipo de juegos)
- **Tipo**: Selección múltiple
- **Opciones**:
  - Pensar y planificar (estrategia, lógica)
  - Resolver retos o acertijos (puzzles, deducción)
  - Competir de forma ligera (ganar/perder sin estrés)
  - Jugar cooperando (todos juntos contra el juego)
  - Reírse y sorprenderse (party, social)
  - No lo sé / algo sencillo (fallback seguro)
- **Comportamiento**: Usuario puede seleccionar múltiples opciones

### 6. Budget (Presupuesto)
- **Tipo**: Selección única
- **Opciones**:
  - <20 €
  - 20–30 €
  - 30–45 €
  - Me da igual

### 7. Additional (Adicional)
- **Tipo**: Selección única
- **Opciones**:
  - Sí, quiero añadir algo
  - No, ya está todo
- **Comportamiento especial**: Si selecciona "Sí", cambia a `additional-info` (pregunta abierta)

---

## 🗂️ Gestión de Estado

### Estado del Frontend (`pages/chat.tsx`)

```typescript
// Estados principales
const [messages, setMessages] = useState<Message[]>([]);           // Historial de mensajes
const [input, setInput] = useState('');                            // Texto del input
const [isLoading, setIsLoading] = useState(false);                 // Estado de carga
const [isInitializing, setIsInitializing] = useState(true);       // Estado de inicialización
const [recommendedProducts, setRecommendedProducts] = useState<Product[]>([]); // Productos recomendados
const [isLoadingProducts, setIsLoadingProducts] = useState(false); // Carga de productos
const [selectedOptions, setSelectedOptions] = useState<Record<string, string[]>>({}); // Opciones seleccionadas (múltiples)
const [showConfirmModal, setShowConfirmModal] = useState(false);   // Modal de confirmación para nueva búsqueda
const [showGoBackModal, setShowGoBackModal] = useState(false);     // Modal de confirmación para volver

// Refs
const messagesEndRef = useRef<HTMLDivElement>(null);  // Para scroll automático
const inputRef = useRef<HTMLInputElement>(null);      // Para focus
const initializedRef = useRef<string | null>(null);   // Para evitar reinicializaciones
const timeoutRef = useRef<NodeJS.Timeout | null>(null); // Para timeouts
const isRestoringRef = useRef(false);                  // Para evitar guardar durante restauración
const hasTriedRestoreRef = useRef(false);              // Para rastrear intentos de restauración
```

### Persistencia y Navegación

**IMPORTANTE**: El guardado automático en localStorage está **deshabilitado**. El chat no se guarda automáticamente cuando el usuario se va.

- **Navegación con refresh completo**: Se usa `window.location.href` en lugar de `router.push` para forzar un refresh completo de la página, asegurando que las opciones rápidas se muestren correctamente al volver a la página principal.
- **Modales de confirmación**: Antes de volver o iniciar nueva búsqueda, se muestra un modal de confirmación para evitar pérdida accidental de progreso.

### Estado del Backend (`pages/api/chat.ts`)

```typescript
// Información recopilada
const collectedInfo: Record<string, boolean> = {
  recipient: false,
  players: false,
  duration: false,
  experience: false,
  feeling: false,
  budget: false,
  additional: false,
  'additional-info': false,
};

// Preferencias extraídas
const preferences: {
  recipient?: string;
  age?: string;              // Asignado automáticamente
  players?: string;
  duration?: string | string[];
  experience?: string;
  feeling?: string | string[];
  budget?: string;
  additional?: string;
} = {};
```

---

## 🔍 Procesamiento de Respuestas

### Estrategia de Procesamiento

El sistema procesa las respuestas en dos fases:

#### 1. Procesamiento del Último Mensaje (Más Confiable)

Usa `lastQuestionType` del request para determinar qué pregunta se está respondiendo:

```typescript
if (userMessages.length > 0 && lastQuestionType) {
  const lastUserMessage = userMessages[userMessages.length - 1];
  // Procesar según lastQuestionType
}
```

#### 2. Procesamiento de Mensajes Anteriores

Empareja mensajes del usuario con mensajes del asistente anteriores para reconstruir el historial:

```typescript
for (let i = 0; i < allMessages.length - 1; i++) {
  // Buscar questionType del mensaje del asistente anterior
  // Procesar mensaje del usuario con ese questionType
}
```

### Procesamiento Especial por Tipo

#### Selección Múltiple (Duration, Feeling)
```typescript
const selections = content.split(',').map(s => s.trim());
preferences.duration = selections.length > 1 ? selections : selections[0];
```

#### Recipient (Asignación de Edad)
```typescript
if (recipient === 'Para una familia' || recipient === 'Para un niño/a') {
  preferences.age = 'Familia';
} else {
  preferences.age = '12+ años';
}
collectedInfo.age = true;
```

#### Additional (Lógica Condicional)
```typescript
if (content === 'Sí, quiero añadir algo') {
  // No marcar como completado, cambiar a 'additional-info'
} else if (content === 'No, ya está todo') {
  collectedInfo.additional = true;
  preferences.additional = '';
}
```

---

## 🎲 Generación de Recomendaciones

### Proceso de Generación

1. **Verificar si todas las preguntas están respondidas**
   ```typescript
   const allRequiredCollected = 
     requiredQuestions.every(q => collectedInfo[q] === true) &&
     (collectedInfo.age || preferences.age);
   ```

2. **Filtrar productos con preferencias estrictas**
   ```typescript
   let filteredProducts = filterProductsByPreferences(preferences);
   ```

3. **Relajar filtros progresivamente si no hay resultados**
   - Paso 1: Relajar `feeling`
   - Paso 2: Relajar `duration`
   - Paso 3: Relajar `experience`
   - Paso 4: Mantener solo `age`, `players`, `budget`
   - Paso 5: Mantener solo `age`, `budget`
   - Paso 6: Mantener solo `budget`
   - Paso 7: Productos aleatorios (respetando presupuesto si existe)

4. **Seleccionar hasta 10 productos aleatorios**

5. **Complementar con IA si hay menos de 5 productos**
   - Usa IA para generar más recomendaciones
   - Valida que los juegos sugeridos existan en la base de datos
   - Aplica filtros relajados si hay información adicional

6. **Convertir a formato de respuesta**
   - Agregar tag de afiliado de Amazon
   - Validar URLs
   - Formatear datos

### Filtrado de Productos

La función `filterProductsByPreferences` filtra por:

- **Edad**: Mapea respuestas a rangos (`'2-4'`, `'5-7'`, `'8-11'`, `'12+'`, `'familia'`)
- **Jugadores**: Verifica que el producto soporte el rango de jugadores
  - `'1'`: Filtra productos donde `minPlayers <= 1 && maxPlayers >= 1` (juegos individuales)
  - `'2'`: Filtra productos donde `minPlayers <= 2 && maxPlayers >= 2`
  - `'3–4'`: Filtra productos donde `minPlayers <= 4 && maxPlayers >= 3`
  - `'5 o más'`: Filtra productos donde `maxPlayers >= 5`
- **Duración**: Verifica solapamiento de rangos de duración
- **Experiencia**: Permite niveles iguales o inferiores al seleccionado
- **Feeling**: Verifica que el producto tenga al menos uno de los feelings seleccionados
- **Presupuesto**: Filtra por rango de precio

---

## 🧩 Componentes Principales

### Componentes de Navegación

#### `ChatHeader` (`client/landing/components/chat-header.tsx`)

Componente de encabezado del chat con dos botones:

- **Botón "Volver"**: 
  - Llama a `onGoBack()` si está disponible
  - Muestra modal de confirmación antes de volver
  - Usa `window.location.href` para refresh completo

- **Botón "Nueva Búsqueda"**: 
  - Llama a `onNewChat()` si está disponible
  - Muestra modal de confirmación antes de iniciar nueva búsqueda

**Props**:
```typescript
interface ChatHeaderProps {
  onNewChat?: () => void;
  onGoBack?: () => void;
}
```

#### `ConfirmationModal` (`client/landing/components/confirmation-modal.tsx`)

Modal reutilizable para confirmaciones:

- Se usa para confirmar "Volver" y "Nueva Búsqueda"
- Permite personalizar título, mensaje y textos de botones

### Frontend (`pages/chat.tsx`)

#### `ChatPage` (Componente Principal)

**Props**: Ninguna (usa router para contexto)

**Funciones Principales**:

- `handleOptionClick(option, questionType)`: Maneja clic en opción rápida
  - Selección única: Envía inmediatamente
  - Selección múltiple: Agrega/quita de selecciones

- `handleConfirmMultipleSelection(questionType)`: Confirma selecciones múltiples
  - Une selecciones con comas
  - Envía mensaje

- `handleSend()`: Envía mensaje de texto
  - Detecta `questionType` del último mensaje del asistente
  - Envía al API

- `sendMessage(currentMessages, questionType)`: Función principal de envío
  - Llama al API `/api/chat`
  - Procesa respuesta
  - Maneja recomendaciones
  - Actualiza estado

- `handleNewChat()`: Muestra modal de confirmación para nueva búsqueda
  - Al confirmar: Limpia localStorage y navega a `/chat` con refresh completo

- `handleGoBackToHome()`: Muestra modal de confirmación para volver
  - Al confirmar: Limpia localStorage y navega a `/` con refresh completo

- `handleConfirmNewChat()`: Confirma nueva búsqueda
  - Limpia localStorage
  - Usa `window.location.href` para refresh completo

- `handleConfirmGoBack()`: Confirma volver a página principal
  - Limpia localStorage
  - Usa `window.location.href` para refresh completo (asegura que opciones rápidas se muestren)

- `fetchProducts(gameNames)`: Busca productos por nombres
  - Llama a `/api/products`
  - Crea productos básicos si falla

- `handleRegenerateRecommendations()`: Solicita nuevas recomendaciones
  - **Nota**: El botón "Ver otras opciones o modificar preferencias" está actualmente comentado

#### Inicialización

El componente se inicializa con un `useEffect` que:

1. Espera a que el router esté listo
2. Verifica si hay contexto de la página principal
3. Crea mensaje de bienvenida
4. Si hay contexto, responde automáticamente la primera pregunta
5. Envía al API después de un delay

### Backend (`pages/api/chat.ts`)

#### `handler(req, res)`

**Request**:
```typescript
{
  messages: ChatMessage[];
  lastQuestionType?: string | null;
}
```

**Response**:
```typescript
{
  success: boolean;
  message?: string;
  nextQuestionType?: string | null;
  recommendationsReady?: boolean;
  games?: string[];
  products?: Product[];
  error?: string;
}
```

**Flujo**:

1. Validar request
2. Extraer preferencias de mensajes
3. Determinar siguiente pregunta
4. Si todas las preguntas están respondidas:
   - Generar recomendaciones
5. Si no:
   - Generar siguiente pregunta con IA
6. Devolver respuesta

---

## 🌐 API Endpoints

### POST `/api/chat`

**Descripción**: Endpoint principal del chat conversacional

**Request Body**:
```typescript
{
  messages: Array<{
    role: 'user' | 'assistant' | 'system';
    content: string;
    questionType?: string | null;
  }>;
  lastQuestionType?: string | null;
}
```

**Response Success**:
```typescript
{
  success: true;
  message: string;                    // Mensaje del asistente
  nextQuestionType?: string | null;   // Siguiente pregunta
  recommendationsReady?: boolean;      // Si está listo para recomendaciones
  games?: string[];                   // Nombres de juegos (opcional)
  products?: Product[];               // Productos completos (opcional)
}
```

**Response Error**:
```typescript
{
  success: false;
  error: string;
}
```

### POST `/api/products`

**Descripción**: Busca productos en Amazon por términos de búsqueda

**Request Body**:
```typescript
{
  searchTerms: string[];
  marketplace: string;
}
```

**Response**:
```typescript
{
  success: boolean;
  products?: Product[];
  error?: string;
}
```

---

## 📊 Estructura de Datos

### Message (Frontend)

```typescript
interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  questionType?: 'recipient' | 'players' | 'duration' | 'experience' | 'feeling' | 'budget' | 'additional' | 'additional-info' | null;
  games?: string[];
}
```

### ChatMessage (Backend)

```typescript
interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  questionType?: 'recipient' | 'players' | 'duration' | 'experience' | 'feeling' | 'budget' | 'additional' | 'additional-info' | null;
}
```

### Product

```typescript
interface Product {
  id: string;
  title: string;
  price?: string;
  imageUrl?: string;
  amazonUrl: string;
  delivery: string;
}
```

### ProductData (Base de Datos)

```typescript
interface ProductData {
  gameName: string;
  asin: string;
  title: string;
  description?: string;
  price?: string;
  imageUrl?: string;
  amazonUrl: string;
  delivery?: string;
  rating?: number;
  reviewsCount?: number;
  
  // Características de filtrado
  ageRange: string[];              // ['2-4', '5-7', '8-11', '12+', 'familia']
  minPlayers: number;
  maxPlayers: number;
  minDuration: number;              // minutos
  maxDuration: number;              // minutos
  experienceLevel: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  feeling: string[];                // ['divertido', 'cooperativo', 'tranquilo', 'diferente']
  priceRange: '<20' | '20-30' | '30-45' | '45+';
}
```

---

## 🔧 Configuración y Variables de Entorno

### Variables Necesarias

- `NEXT_PUBLIC_AMAZON_PARTNER_TAG`: Tag de afiliado de Amazon (opcional)
- Configuración de NVIDIA AI Service (en `@server/ai/nvidia-service`)

---

## 🐛 Debugging y Logs

### Logs del Backend

El sistema incluye logs extensivos para debugging:

```typescript
console.log('Collected info:', collectedInfo);
console.log('Preferences:', preferences);
console.log('Last question type from request:', lastQuestionType);
console.log('Next question type determined:', nextQuestionType);
console.log('Filtered products count:', filteredProducts.length);
```

### Puntos de Debug Comunes

1. **Procesamiento de mensajes**: Verificar que `lastQuestionType` coincida con el mensaje
2. **Asignación de edad**: Verificar que se asigne correctamente según destinatario
3. **Filtrado de productos**: Verificar que los filtros se apliquen correctamente
4. **Generación de IA**: Verificar que la IA genere preguntas en el formato correcto

---

## 🚀 Mejoras Futuras

### Cambios Recientes (Diciembre 2024)

1. **Deshabilitado guardado automático**: El chat ya no se guarda automáticamente en localStorage cuando el usuario se va
2. **Modales de confirmación**: Se añadieron modales de confirmación antes de volver o iniciar nueva búsqueda
3. **Refresh completo en navegación**: Se usa `window.location.href` en lugar de `router.push` para asegurar que las opciones rápidas se muestren correctamente
4. **Opción "Para mí" en opciones rápidas**: Añadida como primera opción en los botones de audiencia
5. **Opción "1" en jugadores**: Añadida para juegos individuales, con filtrado correspondiente en la base de datos
6. **Botón "Ver otras opciones" comentado**: Temporalmente deshabilitado

### Posibles Mejoras

1. **Persistencia de conversaciones**: Guardar historial en base de datos (opcional, bajo demanda)
2. **Mejora de filtrado**: Aprendizaje de preferencias del usuario
3. **Recomendaciones más inteligentes**: Usar más contexto de la conversación
4. **Soporte para múltiples idiomas**: Internacionalización
5. **Analytics**: Tracking de preguntas más comunes, productos más recomendados
6. **A/B Testing**: Probar diferentes flujos de preguntas
7. **Reactivar botón "Ver otras opciones"**: Cuando se implemente la funcionalidad completa

---

## 📚 Referencias

- **Frontend**: `pages/chat.tsx`
- **Backend**: `pages/api/chat.ts`
- **Base de Datos**: `lib/products-database.ts`
- **IA Service**: `@server/ai/nvidia-service`

---

## ❓ Preguntas Frecuentes

### ¿Por qué no se pregunta la edad?

La edad se asigna automáticamente según el destinatario para simplificar el flujo. Para adultos se asigna "12+ años" y para familias/niños se asigna "Familia" que incluye todas las edades.

### ¿Cómo funciona la selección múltiple?

Para `duration` y `feeling`, el usuario puede seleccionar múltiples opciones. Las selecciones se almacenan en `selectedOptions` y se envían unidas por comas cuando el usuario confirma.

### ¿Qué pasa si no hay productos que coincidan?

El sistema relaja los filtros progresivamente, empezando por los menos importantes (feeling, duration, experience) hasta mantener solo los más críticos (age, players, budget). Si aún no hay resultados, usa productos aleatorios.

### ¿Cómo se generan las preguntas?

Las preguntas se generan usando IA (NVIDIA AI Service) con un prompt del sistema que especifica exactamente qué pregunta hacer y en qué orden. La IA genera el texto natural de la pregunta.

---

**Última actualización**: Diciembre 2024

### Notas de Versión

#### Versión Actual (Diciembre 2024)

- ✅ Opción "Para mí" añadida a opciones rápidas
- ✅ Opción "1" añadida a preguntas de jugadores
- ✅ Filtrado actualizado para contemplar juegos individuales
- ✅ Modales de confirmación para navegación
- ✅ Refresh completo al navegar (window.location.href)
- ⚠️ Guardado automático deshabilitado
- ⚠️ Botón "Ver otras opciones" temporalmente comentado

