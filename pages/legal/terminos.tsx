'use client';

import React from 'react';
import Link from 'next/link';
import LegalLayout from '@client/legal/components/legal-layout';
import { LEGAL_ROUTES } from '@lib/legal-routes';

export default function TerminosPage() {
  return (
    <LegalLayout
      title="Términos y Condiciones | QueJuegoRegalar"
      description="Condiciones de uso del recomendador de juegos de mesa de QueJuegoRegalar, alcance de las recomendaciones y funcionamiento de los enlaces de afiliado."
      path={LEGAL_ROUTES.TERMS}
      heading="Términos y condiciones"
    >
      <p>
        Estas condiciones regulan el uso del servicio de recomendación de
        QueJuegoRegalar. Al utilizarlo, aceptas lo que sigue. Complementan el{' '}
        <Link href={LEGAL_ROUTES.NOTICE}>aviso legal</Link> y la{' '}
        <Link href={LEGAL_ROUTES.PRIVACY}>política de privacidad</Link>.
      </p>

      <h2>1. El servicio</h2>
      <p>
        QueJuegoRegalar es <strong>gratuito</strong> y no requiere registro. A
        partir de tus respuestas propone juegos de mesa que podrían encajar con
        lo que buscas, y enlaza a Amazon para que puedas consultar precio y
        disponibilidad.
      </p>
      <p>
        No hay costes ocultos, ni suscripciones, ni límite en el número de veces
        que puedes usarlo, dentro de un uso razonable (ver apartado 5).
      </p>

      <h2>2. Qué son y qué no son las recomendaciones</h2>
      <p>
        Las recomendaciones se generan automáticamente combinando un catálogo
        propio, las valoraciones públicas de BoardGameGeek y un modelo de lenguaje
        que interpreta tus respuestas. Son <strong>orientativas</strong>.
      </p>
      <p>En concreto:</p>
      <ul>
        <li>
          No garantizamos que un juego recomendado guste a la persona a la que se
          lo vayas a regalar.
        </li>
        <li>
          Al intervenir un modelo de lenguaje,{' '}
          <strong>pueden aparecer imprecisiones</strong> en las descripciones o
          en los datos de un juego.
        </li>
        <li>
          Los datos relevantes para una compra (edad recomendada, número de
          jugadores, duración, idioma de la edición) debes verificarlos en la
          ficha del producto antes de comprar.
        </li>
      </ul>

      <h2>3. Precios y disponibilidad</h2>
      <p>
        Los precios que se muestran son <strong>orientativos</strong> y provienen
        de una consulta anterior, por lo que{' '}
        <strong>pueden estar desactualizados</strong>. El precio y la
        disponibilidad válidos son siempre los que figuren en Amazon en el
        momento de completar la compra.
      </p>

      <h2>4. Enlaces de afiliado y compras</h2>
      <p>
        Los enlaces a productos son enlaces de afiliado de Amazon. Si compras a
        través de ellos, el titular percibe una comisión{' '}
        <strong>sin coste adicional para ti</strong>. Es lo que permite que el
        servicio sea gratuito, y así lo indicamos también en el pie de página y en
        las preguntas frecuentes.
      </p>
      <p>
        <strong>La compra se formaliza con Amazon, no con nosotros.</strong> En
        consecuencia, todo lo relativo al pago, el envío, la garantía, las
        devoluciones y el derecho de desistimiento se rige por las condiciones de
        Amazon y debe gestionarse directamente con ellos. QueJuegoRegalar no es
        parte de esa relación contractual ni interviene en ella.
      </p>
      <p>
        La comisión de afiliación <strong>no altera el orden</strong> de las
        recomendaciones: este se determina por tus respuestas y por las
        valoraciones públicas de BoardGameGeek.
      </p>

      <h2>5. Uso aceptable</h2>
      <p>Al usar el sitio te comprometes a no:</p>
      <ul>
        <li>
          Introducir en los campos de texto libre contenido ilícito, ofensivo,
          que vulnere derechos de terceros, o datos personales de otras personas.
        </li>
        <li>
          Realizar un uso automatizado, masivo o abusivo del servicio, ni intentar
          eludir los límites de peticiones establecidos.
        </li>
        <li>
          Extraer de forma sistemática el catálogo o los contenidos del sitio para
          reutilizarlos.
        </li>
        <li>
          Intentar acceder a áreas restringidas o comprometer la seguridad del
          servicio.
        </li>
      </ul>
      <p>
        Para proteger el servicio aplicamos límites de peticiones. Un uso normal
        no los alcanza nunca; si los superas, verás un aviso y podrás continuar
        pasados unos minutos.
      </p>

      <h2>6. Disponibilidad</h2>
      <p>
        Procuramos que el servicio esté siempre disponible, pero no garantizamos
        continuidad ni ausencia de errores. Puede haber interrupciones por
        mantenimiento, por fallos de proveedores externos (base de datos, modelo
        de lenguaje, alojamiento) o por causas ajenas a nuestro control. El
        servicio puede modificarse o interrumpirse en cualquier momento.
      </p>

      <h2>7. Propiedad intelectual</h2>
      <p>
        El diseño, los textos originales y el código pertenecen al titular. Los
        nombres de juegos, marcas e imágenes de producto pertenecen a sus
        titulares y se emplean con finalidad identificativa. Los datos de
        valoraciones proceden de BoardGameGeek.
      </p>

      <h2>8. Responsabilidad</h2>
      <p>
        Al tratarse de un servicio gratuito y orientativo, el titular no responde
        de los daños derivados de decisiones de compra tomadas a partir de las
        recomendaciones, ni del contenido o funcionamiento de los sitios de
        terceros a los que se enlaza. Nada en estas condiciones excluye la
        responsabilidad que no pueda excluirse legalmente.
      </p>

      <h2>9. Protección de datos</h2>
      <p>
        Consulta la{' '}
        <Link href={LEGAL_ROUTES.PRIVACY}>política de privacidad</Link> y la{' '}
        <Link href={LEGAL_ROUTES.COOKIES}>política de cookies</Link>. Conviene
        recordar aquí que{' '}
        <strong>
          no debes escribir datos personales en el campo de texto libre del
          recomendador
        </strong>
        , porque su contenido se envía a un proveedor externo para su
        interpretación.
      </p>

      <h2>10. Modificaciones</h2>
      <p>
        Estas condiciones pueden actualizarse. La versión aplicable es la
        publicada en esta página, con la fecha de última actualización indicada
        arriba.
      </p>

      <h2>11. Legislación y contacto</h2>
      <p>
        Se aplica la legislación española. Si tienes la condición de consumidor,
        conservas los derechos que te reconozca la normativa de consumo,
        incluido el fuero de tu domicilio.
      </p>
      <p>
        Para cualquier cuestión sobre estas condiciones, puedes usar el{' '}
        <Link href="/contact">formulario de contacto</Link>.
      </p>
    </LegalLayout>
  );
}
