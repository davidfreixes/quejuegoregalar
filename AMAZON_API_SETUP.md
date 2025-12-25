# Configuración de Amazon Product Advertising API

Este documento explica cómo obtener información de productos de Amazon (fotos, precios, etc.) para tu aplicación.

## Opciones Disponibles

### 1. Amazon Product Advertising API 5.0 (PA-API) - Recomendado

**Ventajas:**
- API oficial de Amazon
- Datos precisos y actualizados
- Incluye imágenes, precios, disponibilidad, reseñas, etc.
- Cumple con los términos de servicio de Amazon

**Requisitos:**
1. Ser miembro del [Amazon Associates Program](https://affiliate-program.amazon.com/home)
2. Tener al menos **3 ventas** en los últimos 180 días
3. Tener un sitio web activo y aprobado

**Pasos para configurar:**

1. **Registrarse en Amazon Associates:**
   - Ve a https://affiliate-program.amazon.com/home
   - Regístrate con tu cuenta de Amazon
   - Completa el proceso de registro

2. **Obtener tus credenciales:**
   - Una vez aprobado, ve a tu panel de control
   - Navega a "Tools" > "Product Advertising API"
   - Crea un nuevo conjunto de credenciales (Access Key y Secret Key)
   - Anota tu **Partner Tag** (tu ID de afiliado)

3. **Configurar variables de entorno:**
   - Crea un archivo `.env.local` en la raíz del proyecto
   - Agrega las siguientes variables:

```env
AMAZON_ACCESS_KEY=tu_access_key_aqui
AMAZON_SECRET_KEY=tu_secret_key_aqui
AMAZON_PARTNER_TAG=tu_partner_tag_aqui
AMAZON_MARKETPLACE=www.amazon.es
AMAZON_REGION=eu-west-1
```

4. **Instalar SDK (opcional):**
   ```bash
   npm install paapi5-nodejs-sdk
   ```

5. **Implementar en el código:**
   - El archivo `pages/api/products.ts` ya tiene la estructura preparada
   - Necesitarás completar la implementación de la llamada a PA-API
   - Consulta la documentación: https://webservices.amazon.com/paapi5/documentation/

### 2. Alternativas sin API oficial

#### Opción A: Amazon Product Links API (Solo para links)
- Solo genera links de afiliados
- No proporciona datos de productos
- Más fácil de implementar pero limitado

#### Opción B: Servicios de terceros (RapidAPI, etc.)
- Algunos servicios ofrecen wrappers de Amazon
- Revisa términos de servicio cuidadosamente
- Pueden tener costos adicionales

#### Opción C: Scraping (NO RECOMENDADO)
- Viola los términos de servicio de Amazon
- Puede resultar en bloqueo de IP
- No es una solución sostenible

## Implementación Actual

Actualmente, la aplicación usa **datos mock** cuando no hay credenciales configuradas. Esto permite:

1. Desarrollar y probar la interfaz sin necesidad de credenciales
2. Ver cómo se verán los productos en el carrusel
3. Implementar la funcionalidad completa antes de obtener acceso a la API

## Próximos Pasos

1. **Para desarrollo:** Usa los datos mock actuales
2. **Para producción:** 
   - Obtén acceso a Amazon Associates
   - Configura las variables de entorno
   - Completa la implementación en `pages/api/products.ts`

## Estructura de Datos

Los productos siguen esta estructura:

```typescript
interface Product {
  id?: string;
  title: string;
  price?: string;
  imageUrl?: string;
  amazonUrl?: string;
  delivery?: string;
  rating?: number;
  asin?: string; // Amazon Standard Identification Number
}
```

## Recursos Útiles

- [Amazon Associates Central](https://affiliate-program.amazon.com/home)
- [PA-API 5.0 Documentation](https://webservices.amazon.com/paapi5/documentation/)
- [PA-API 5.0 Getting Started Guide](https://webservices.amazon.com/paapi5/documentation/getting-started.html)
- [Marketplace IDs](https://webservices.amazon.com/paapi5/documentation/common-request-parameters.html#marketplace)

## Notas Importantes

⚠️ **Importante:** 
- No compartas tus credenciales de API
- No las subas a repositorios públicos
- Usa variables de entorno para almacenarlas
- El archivo `.env.local` está en `.gitignore` por defecto

📝 **Términos de Servicio:**
- Debes cumplir con los términos de servicio de Amazon Associates
- Los links deben incluir tu tag de afiliado
- No puedes almacenar datos de productos por más de 24 horas


