# Cómo Agregar Productos a la Base de Datos

## Ubicación del archivo
Los productos se almacenan en: `lib/products-database.ts`

## Pasos para agregar un nuevo producto

### 1. Buscar el producto en Amazon.es
- Ve a [Amazon.es](https://www.amazon.es)
- Busca el juego de mesa que quieres agregar
- Abre la página del producto

### 2. Obtener la información necesaria

#### ASIN (Amazon Standard Identification Number)
- Está en la URL del producto: `amazon.es/dp/B00U26V4VQ` → ASIN: `B00U26V4VQ`
- O en la sección "Detalles del producto" de la página

#### URL de Amazon
- Copia la URL completa del producto
- Ejemplo: `https://www.amazon.es/dp/B00U26V4VQ`
- **No agregues el tag de afiliado**, se agregará automáticamente

#### Imagen del producto
- Haz clic derecho en la imagen principal del producto
- Selecciona "Copiar dirección de imagen"
- O busca la imagen en formato: `https://m.media-amazon.com/images/I/...`

#### Precio
- Anota el precio actual (puede cambiar, pero es útil tenerlo)
- Formato: `"39.99€"`

#### Rating y Reviews
- Busca la calificación (estrellas) y número de reseñas
- Ejemplo: Rating: `4.7`, Reviews: `5234`

### 3. Agregar el producto al archivo

Abre `lib/products-database.ts` y agrega un nuevo objeto al array `PRODUCTS_DATABASE`:

```typescript
{
  gameName: "Nombre del Juego", // Nombre exacto o parcial para matching
  asin: "B00U26V4VQ", // ASIN del producto
  title: "Título completo del producto en Amazon",
  price: "39.99€", // Precio actual (opcional)
  imageUrl: "https://m.media-amazon.com/images/I/...", // URL de la imagen
  amazonUrl: "https://www.amazon.es/dp/B00U26V4VQ", // URL sin tag de afiliado
  delivery: "Entrega rápida", // Información de entrega (opcional)
  rating: 4.7, // Calificación (opcional)
  reviewsCount: 5234, // Número de reseñas (opcional)
},
```

### 4. Ejemplo completo

```typescript
{
  gameName: "Catan",
  asin: "B00U26V4VQ",
  title: "Catan - Juego de Mesa (Edición en Español)",
  price: "39.99€",
  imageUrl: "https://m.media-amazon.com/images/I/81qYpf1Sm2L._AC_SL1500_.jpg",
  amazonUrl: "https://www.amazon.es/dp/B00U26V4VQ",
  delivery: "Entrega rápida",
  rating: 4.7,
  reviewsCount: 5234,
},
```

## Notas importantes

- **Tag de afiliado**: Se agrega automáticamente a todos los enlaces desde la variable de entorno `AMAZON_PARTNER_TAG`
- **Matching de nombres**: El campo `gameName` se usa para buscar coincidencias. Puede ser el nombre exacto o parcial
- **Imágenes**: Las URLs de imágenes de Amazon pueden cambiar. Si una imagen no carga, actualiza la URL
- **Precios**: Los precios pueden cambiar en Amazon. Es útil tenerlos como referencia, pero no son críticos

## Productos populares para agregar

Algunos juegos populares que podrías considerar:
- Gloomhaven
- Terraforming Mars
- Everdell
- The Crew
- Cascadia
- Quacks of Quedlinburg
- Viticulture
- Agricola
- Puerto Rico
- Power Grid

## Verificar que funciona

Después de agregar un producto:
1. Reinicia el servidor de desarrollo
2. Prueba buscando el juego en tu aplicación
3. Verifica que el enlace incluya tu tag de afiliado (debe aparecer como `?tag=tu-store-id`)

