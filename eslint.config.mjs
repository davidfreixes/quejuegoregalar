import coreWebVitals from 'eslint-config-next/core-web-vitals';
import nextTypescript from 'eslint-config-next/typescript';

/**
 * Configuración de ESLint 9 (formato plano).
 *
 * No existía ninguna: eslint-config-next estaba instalado pero `yarn lint`
 * fallaba con "couldn't find an eslint.config file", así que el linting no se
 * había ejecutado nunca. Next 16 tampoco linta durante `next build`, de modo que
 * nada lo cubría.
 *
 * eslint-config-next 16 ya exporta Linter.Config[] nativo, así que no hace falta
 * el puente FlatCompat de @eslint/eslintrc (que además falla con esta versión).
 */
const eslintConfig = [
  ...coreWebVitals,
  ...nextTypescript,
  {
    ignores: [
      '.next/**',
      'node_modules/**',
      'out/**',
      'build/**',
      'next-env.d.ts',
      // Salida de `yarn db:types`: no tiene sentido lintar lo que genera una
      // herramienta.
      'lib/db/types.ts',
    ],
  },
  {
    rules: {
      // El proyecto usa `any` de forma deliberada en las capas que hablan con
      // PostgREST, donde el tipado generado no llega. Se avisa, no se bloquea.
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/no-unused-vars': [
        'warn',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],

      // Aviso en vez de error. La regla es útil para código nuevo, pero marca
      // patrones que aquí son correctos o que pertenecen a una zona dormida:
      //
      //  - context/AuthContext.tsx: carga asíncrona al montar y setState en el
      //    .then(). Es el patrón estándar; la regla no puede demostrar que la
      //    llamada es asíncrona.
      //  - client/products/components/product-filters.tsx: setState al cambiar
      //    una prop. Es un olor real (debería ser estado derivado), pero el
      //    componente está comentado y no se monta hoy.
      //  - pages/products.tsx: lectura de sessionStorage al montar. Se resolvería
      //    con el mismo useSyncExternalStore de consent-context.tsx.
      //
      // Los dos últimos van con /products, que está huérfana: su único enlace de
      // entrada sigue comentado. Merecen arreglarse al reactivar esa página, no
      // antes.
      'react-hooks/set-state-in-effect': 'warn',
    },
  },
];

export default eslintConfig;
