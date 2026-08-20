'use client';

import React from 'react';
import Link from 'next/link';
import LegalLayout from '@client/legal/components/legal-layout';
import {
  LEGAL_HOLDER,
  LEGAL_ROUTES,
  HOSTING_PROVIDER,
  isPublishable,
} from '@lib/legal-config';

export default function AvisoLegalPage() {
  return (
    <LegalLayout
      title="Aviso Legal | QueJuegoRegalar"
      description="Datos identificativos del titular de QueJuegoRegalar, condiciones de uso del sitio y régimen de responsabilidad."
      path={LEGAL_ROUTES.NOTICE}
      heading="Aviso legal"
    >
      <p>
        Este aviso regula el acceso y el uso del sitio web{' '}
        <strong>quejuegoregalar.com</strong>, en cumplimiento del artículo 10 de
        la Ley 34/2002 de Servicios de la Sociedad de la Información y de
        Comercio Electrónico (LSSI-CE).
      </p>

      <h2>1. Datos del titular</h2>
      {/* Cada dato se publica solo si está rellenado en lib/legal-config.ts.
          NIF y domicilio están pendientes a la espera de que el proyecto genere
          ingresos; al rellenarlos aparecen aquí sin tocar esta página. */}
      <ul>
        {isPublishable(LEGAL_HOLDER.name) && (
          <li>
            <strong>Titular:</strong> {LEGAL_HOLDER.name}
          </li>
        )}
        {isPublishable(LEGAL_HOLDER.taxId) && (
          <li>
            <strong>NIF/CIF:</strong> {LEGAL_HOLDER.taxId}
          </li>
        )}
        {isPublishable(LEGAL_HOLDER.address) && (
          <li>
            <strong>Domicilio a efectos de notificaciones:</strong>{' '}
            {LEGAL_HOLDER.address}
          </li>
        )}
        {isPublishable(LEGAL_HOLDER.registry) && (
          <li>
            <strong>Datos registrales:</strong> {LEGAL_HOLDER.registry}
          </li>
        )}
        <li>
          <strong>Correo electrónico:</strong>{' '}
          <a href={`mailto:${LEGAL_HOLDER.email}`}>{LEGAL_HOLDER.email}</a>
        </li>
        <li>
          <strong>Sitio web:</strong> quejuegoregalar.com
        </li>
        <li>
          <strong>Alojamiento:</strong> {HOSTING_PROVIDER.name} (
          {HOSTING_PROVIDER.location})
        </li>
      </ul>
      <p>
        También puedes escribirnos desde el{' '}
        <Link href="/contact">formulario de contacto</Link>.
      </p>

      <h2>2. Objeto del sitio</h2>
      <p>
        QueJuegoRegalar es un servicio gratuito de recomendación de juegos de
        mesa. El usuario responde a una serie de preguntas y el sitio sugiere
        juegos que encajan con esas respuestas, combinando un catálogo propio,
        datos públicos de valoraciones de BoardGameGeek y un modelo de lenguaje
        que interpreta las respuestas en lenguaje natural.
      </p>
      <p>
        El sitio <strong>no vende productos</strong>. Las recomendaciones enlazan
        a fichas de Amazon, donde la compra se rige por las condiciones de Amazon
        y no por las de este sitio.
      </p>

      <h2>3. Condiciones de uso</h2>
      <p>
        El acceso al sitio es libre y gratuito, y no requiere registro. Al
        utilizarlo, el usuario se compromete a:
      </p>
      <ul>
        <li>
          Hacer un uso conforme a la ley, a este aviso y a la buena fe.
        </li>
        <li>
          No introducir contenidos ilícitos, ofensivos o que vulneren derechos de
          terceros en los campos de texto libre del recomendador o del formulario
          de contacto.
        </li>
        <li>
          No intentar alterar, sobrecargar o inutilizar el servicio, ni acceder a
          áreas restringidas, ni realizar un uso automatizado o masivo de las
          funciones del sitio.
        </li>
      </ul>
      <p>
        El titular puede restringir el acceso a quien incumpla estas condiciones,
        sin necesidad de aviso previo.
      </p>

      <h2>4. Naturaleza de las recomendaciones</h2>
      <p>
        Las sugerencias se generan de forma automática y tienen carácter
        meramente <strong>orientativo</strong>. No constituyen asesoramiento
        profesional ni garantía de idoneidad para una persona concreta. Al
        intervenir un modelo de lenguaje, las recomendaciones pueden contener
        imprecisiones; conviene comprobar en la ficha del producto los datos
        relevantes antes de comprar (edad recomendada, número de jugadores,
        duración e idioma de la edición).
      </p>
      <p>
        Los precios y la disponibilidad que se muestran son <strong>orientativos
        y pueden estar desactualizados</strong>. El precio válido es siempre el
        que figure en Amazon en el momento de la compra.
      </p>

      <h2>5. Enlaces de afiliado</h2>
      <p>
        Este sitio participa en el programa de afiliados de Amazon. Los enlaces a
        productos son enlaces de afiliado: si compras a través de ellos, el
        titular percibe una comisión que{' '}
        <strong>no incrementa el precio que pagas</strong>. Esa comisión es lo
        que permite mantener el servicio gratuito.
      </p>
      <p>
        La comisión no condiciona el orden de las recomendaciones, que se basan
        en las respuestas del usuario y en las valoraciones públicas de
        BoardGameGeek. Puedes consultar el detalle en los{' '}
        <Link href={LEGAL_ROUTES.TERMS}>términos y condiciones</Link>.
      </p>

      <h2>6. Propiedad intelectual</h2>
      <p>
        El diseño, los textos originales y el código del sitio pertenecen a su
        titular. Las marcas, nombres de juegos e imágenes de producto pertenecen
        a sus respectivos titulares y se utilizan a título informativo para
        identificar los productos recomendados.
      </p>
      <p>
        Los datos de valoraciones y clasificaciones provienen de{' '}
        <a
          href="https://boardgamegeek.com"
          target="_blank"
          rel="noopener noreferrer"
        >
          BoardGameGeek
        </a>{' '}
        y pertenecen a dicha plataforma.
      </p>

      <h2>7. Exclusión de responsabilidad</h2>
      <p>
        El titular no responde de los daños derivados de la indisponibilidad
        temporal del sitio, de errores u omisiones en los contenidos, ni del
        contenido de los sitios de terceros a los que se enlaza, sobre los que no
        ejerce control alguno.
      </p>

      <h2>8. Protección de datos</h2>
      <p>
        El tratamiento de datos personales se describe en la{' '}
        <Link href={LEGAL_ROUTES.PRIVACY}>política de privacidad</Link>, y el uso
        de cookies y almacenamiento local en la{' '}
        <Link href={LEGAL_ROUTES.COOKIES}>política de cookies</Link>.
      </p>

      <h2>9. Legislación aplicable</h2>
      <p>
        Este aviso se rige por la legislación española. Para cualquier
        controversia serán competentes los juzgados y tribunales del domicilio
        del titular, salvo que la normativa de consumo establezca otro fuero
        cuando el usuario tenga la condición de consumidor.
      </p>
    </LegalLayout>
  );
}
