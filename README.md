# QueJuegoRegalar.com

Plataforma de recomendación de juegos de mesa usando IA para ayudar a encontrar el regalo perfecto.

## 🚀 Stack Tecnológico

- **Frontend**: Next.js 16+ con TypeScript
- **Styling**: Tailwind CSS 4
- **IA**: NVIDIA API (NIM API) para recomendaciones estructuradas
- **Base de Datos**: Supabase (PostgreSQL) para cachear datos de BGG
- **Datos**: BoardGameGeek XML API (para ratings y datos de juegos)
- **Afiliados**: Amazon Product Advertising API 5.0 (PA-API 5.0)

## 📦 Instalación

1. Instalar dependencias:

```bash
yarn install
```

2. Instalar dependencias adicionales requeridas:

```bash
yarn add @heroicons/react axios @tanstack/react-query yup @supabase/supabase-js @supabase/ssr
```

3. Configurar variables de entorno:

```bash
cp .env.example .env.local
```

Editar `.env.local` con tus credenciales.

## 🏃 Desarrollo

```bash
yarn dev
```

Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

## 📁 Estructura del Proyecto

```
├── client/
│   └── landing/
│       ├── components/     # Componentes de la landing page
│       └── types/          # Tipos TypeScript
├── lib/
│   ├── env.config.ts       # Configuración de variables de entorno
│   └── constants.ts        # Constantes y textos
├── pages/
│   └── index.tsx          # Landing page principal
└── styles/
    └── globals.css        # Estilos globales
```

## 🎨 Componentes de Landing Page

- **HeroSection**: Headline principal con "IA" destacado en naranja
- **SearchInput**: Campo de búsqueda con botón "EMPEZAR"
- **AudienceButtons**: Botones para seleccionar audiencia (familia, amigo, niño, pareja)
- **FeaturesSection**: Sección de características (bien valorados, funciona para todos, fáciles de jugar)

## 🔧 Próximos Pasos (Fase 2)

1. Implementar flujo de chat con 5 preguntas
2. Integrar NVIDIA API para generar recomendaciones
3. Consultar Supabase/BGG API para obtener datos de juegos
4. Integrar Amazon PA-API para links de afiliado
5. Página de resultados con lista ordenada por rating BGG

## 📝 Notas

- El proyecto usa **SOLO NVIDIA API** (no requiere suscripción de Anthropic)
- Los datos de BGG se cachean en Supabase para mejor performance
- Todos los links de compra incluyen tracking de Amazon Associates
