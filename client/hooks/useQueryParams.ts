import { useRouter } from 'next/router';
import { useMemo } from 'react';

// Hook para obtener los parámetros de consulta como un objeto de tipo genérico T
export const useQueryParams = <T extends { [key: string]: unknown }>(): {
  queryParams: Partial<T>;
  setQueryParam: (key: keyof T, value: any) => void;
  setUniqueQueryParam: (key: keyof T, value: any) => void;
  setQueryParams: (params: Partial<T>) => void;
  navigateWithQuery: (pathname: string, query: Partial<T>) => void;
  clearQueryParam: (key: keyof T) => void;
  clearQueryParams: () => void;
} => {
  const router = useRouter();

  const queryParams = useMemo(() => {
    const params = Object.keys(router.query).reduce((acc, key) => {
      (acc as any)[key] = router.query[key];
      return acc;
    }, {} as Partial<T>);

    return params;
  }, [router.query]);

  const setQueryParam = (key: keyof T, value: any) => {
    const newQuery = { ...router.query, [key]: value };
    router.push({ pathname: router.pathname, query: newQuery }, undefined, {
      shallow: true,
    });
  };

  const setQueryParams = (params: Partial<T>) => {
    const newQuery = { ...router.query, ...params };
    router.push({ pathname: router.pathname, query: newQuery }, undefined, {
      shallow: true,
    });
  };

  const setUniqueQueryParam = (key: keyof T, value: any) => {
    // Creamos un nuevo objeto de query con un solo parámetro
    router.push(
      { pathname: router.pathname, query: { [key]: value } },
      undefined,
      { shallow: true }
    );
  };

  const navigateWithQuery = (pathname: string, query: Partial<T>) => {
    // Normalizar los valores del query a strings y filtrar undefined/null
    const normalizedQuery = Object.keys(query).reduce((acc, key) => {
      const value = query[key];
      if (value !== undefined && value !== null) {
        (acc as any)[key] = String(value);
      }
      return acc;
    }, {} as Partial<T>);

    // Construir la URL con query params para usar como 'as' parameter
    // Esto asegura que la URL visible en el navegador incluya los query params
    const queryString = Object.keys(normalizedQuery)
      .map(
        (key) =>
          `${encodeURIComponent(key)}=${encodeURIComponent(
            String(normalizedQuery[key])
          )}`
      )
      .join('&');
    const asPath = queryString ? `${pathname}?${queryString}` : pathname;

    // Usar router.replace en lugar de router.push para evitar que Next.js
    // limpie los query params durante la navegación inicial en producción.
    // replace es más fluido que window.location y preserva mejor los query params.
    router.replace(
      {
        pathname,
        query: normalizedQuery as any,
      },
      asPath,
      { shallow: false }
    );
  };

  const clearQueryParam = (key: keyof T) => {
    // Creamos un nuevo objeto de query sin el parámetro especificado
    const { [key]: _, ...rest } = router.query;
    router.push({ pathname: router.pathname, query: rest }, undefined, {
      shallow: true,
    });
  };

  const clearQueryParams = () => {
    // Pasamos un objeto vacío para limpiar todos los parámetros de consulta
    router.push({ pathname: router.pathname, query: {} }, undefined, {
      shallow: true,
    });
  };

  return {
    queryParams,
    setQueryParam,
    setUniqueQueryParam,
    setQueryParams,
    navigateWithQuery,
    clearQueryParam,
    clearQueryParams,
  };
};
