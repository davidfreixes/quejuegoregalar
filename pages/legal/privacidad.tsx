'use client';

import React from 'react';
import Link from 'next/link';
import LegalLayout from '@client/legal/components/legal-layout';
import {
  LEGAL_HOLDER,
  LEGAL_ROUTES,
  PROCESSORS,
  CHAT_RETENTION_MONTHS,
  isPublishable,
} from '@lib/legal-config';

export default function PrivacidadPage() {
  return (
    <LegalLayout
      title="Política de Privacidad | QueJuegoRegalar"
      description="Qué datos recoge QueJuegoRegalar, con qué finalidad, quién los trata, cuánto tiempo se conservan y cómo ejercer tus derechos."
      path={LEGAL_ROUTES.PRIVACY}
      heading="Política de privacidad"
    >
      <p>
        Esta política explica qué datos personales trata{' '}
        <strong>quejuegoregalar.com</strong>, con qué finalidad y qué derechos
        tienes, conforme al Reglamento (UE) 2016/679 (RGPD) y a la Ley Orgánica
        3/2018 (LOPDGDD).
      </p>

      <h2>1. Responsable del tratamiento</h2>
      {/* Cada dato se publica solo si está rellenado en lib/legal-config.ts.
          Nota: la identificación del responsable la exige el art. 13.1.a del
          RGPD y no depende de que haya actividad económica, así que conviene
          completar NIF y domicilio en cuanto haya datos definitivos. */}
      <ul>
        {isPublishable(LEGAL_HOLDER.name) && (
          <li>
            <strong>Responsable:</strong> {LEGAL_HOLDER.name}, titular de
            quejuegoregalar.com
          </li>
        )}
        {isPublishable(LEGAL_HOLDER.taxId) && (
          <li>
            <strong>NIF/CIF:</strong> {LEGAL_HOLDER.taxId}
          </li>
        )}
        {isPublishable(LEGAL_HOLDER.address) && (
          <li>
            <strong>Dirección:</strong> {LEGAL_HOLDER.address}
          </li>
        )}
        <li>
          <strong>Contacto:</strong>{' '}
          <a href={`mailto:${LEGAL_HOLDER.email}`}>{LEGAL_HOLDER.email}</a> o el{' '}
          <Link href="/contact">formulario de contacto</Link>
        </li>
      </ul>

      <h2>2. Qué datos tratamos y por qué</h2>
      <p>
        El sitio se puede usar <strong>sin registrarse</strong> y no pedimos
        nombre, edad ni ningún dato identificativo para obtener
        recomendaciones. Hay tres situaciones en las que se tratan datos:
      </p>

      <h3>2.1. El recomendador (chat)</h3>
      <p>
        Cuando usas el recomendador, se guarda en nuestra base de datos:
      </p>
      <ul>
        <li>
          <strong>El texto de los mensajes que escribes</strong>, incluidas tus
          respuestas y el campo abierto de información adicional.
        </li>
        <li>
          Las preferencias interpretadas a partir de esas respuestas
          (destinatario, número de jugadores, duración, presupuesto y similares).
        </li>
        <li>Los juegos que finalmente se te recomendaron.</li>
        <li>
          Un <strong>identificador de sesión aleatorio</strong> que se genera en
          tu navegador y se guarda en su almacenamiento local. No está vinculado
          a tu identidad ni a tu dirección IP.
        </li>
      </ul>
      <p>
        <strong>Finalidad:</strong> generar las recomendaciones y entender de
        forma agregada qué busca la gente, para mejorar el servicio.{' '}
        <strong>Base jurídica:</strong> interés legítimo (art. 6.1.f RGPD) en
        prestar y mejorar un servicio que has solicitado activamente.
      </p>
      <p>
        Importante: el texto que escribes <strong>se envía a NVIDIA</strong>, cuyo
        modelo de lenguaje interpreta las respuestas (ver la tabla del apartado
        4). Por eso te pedimos que{' '}
        <strong>
          no escribas datos personales, ni tuyos ni de terceros, en el campo de
          texto libre
        </strong>
        : para recomendarte un juego no necesitamos saber nombres, edades exactas
        ni ninguna circunstancia personal.
      </p>

      <h3>2.2. Formulario de contacto</h3>
      <p>
        Se tratan el nombre, la dirección de correo, el asunto y el mensaje que
        introduces. <strong>Finalidad:</strong> responder a tu consulta.{' '}
        <strong>Base jurídica:</strong> tu consentimiento (art. 6.1.a RGPD), que
        prestas marcando la casilla del formulario. El envío se realiza a través
        de un proveedor externo de entrega de correo (ver la tabla del apartado
        4). Puedes retirarlo en cualquier
        momento respondiendo al correo con el que te contestemos, o desde el{' '}
        <Link href="/contact">formulario de contacto</Link>.
      </p>

      <h3>2.3. Analítica web</h3>
      <p>
        Si aceptas las cookies analíticas, Google Analytics 4 recoge datos de
        navegación (páginas vistas, procedencia, tipo de dispositivo) asociados a
        un identificador de cookie. <strong>Finalidad:</strong> medir el uso del
        sitio de forma agregada. <strong>Base jurídica:</strong> tu consentimiento
        (art. 6.1.a RGPD). Si lo rechazas,{' '}
        <strong>Analytics no se carga en absoluto</strong>. El detalle está en la{' '}
        <Link href={LEGAL_ROUTES.COOKIES}>política de cookies</Link>.
      </p>

      <h3>2.4. Registros técnicos</h3>
      <p>
        El proveedor de alojamiento registra la dirección IP y datos técnicos de
        cada petición. <strong>Finalidad:</strong> seguridad, prevención de abuso
        y diagnóstico de errores. <strong>Base jurídica:</strong> interés
        legítimo (art. 6.1.f RGPD) en mantener el servicio disponible y seguro.
      </p>

      <h2>3. Cuánto tiempo conservamos los datos</h2>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Dato</th>
              <th>Plazo de conservación</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Conversaciones y preferencias del recomendador</td>
              <td>
                {CHAT_RETENTION_MONTHS} meses desde la última actividad de la
                sesión; después se suprimen automáticamente
              </td>
            </tr>
            <tr>
              <td>Mensajes del formulario de contacto</td>
              <td>
                El tiempo necesario para atender la consulta y, después, hasta un
                año por si hay seguimiento
              </td>
            </tr>
            <tr>
              <td>Datos de Google Analytics</td>
              <td>14 meses (plazo configurado en la propiedad de Analytics)</td>
            </tr>
            <tr>
              <td>Registros técnicos del servidor</td>
              <td>Según la política del proveedor de alojamiento</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>4. Quién más trata tus datos</h2>
      <p>
        No vendemos ni cedemos datos personales. Para prestar el servicio
        recurrimos a los siguientes proveedores, que actúan como encargados del
        tratamiento o como responsables independientes:
      </p>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Proveedor</th>
              <th>Para qué</th>
              <th>Qué recibe</th>
              <th>Ubicación</th>
            </tr>
          </thead>
          <tbody>
            {PROCESSORS.map((processor) => (
              <tr key={processor.name}>
                <td>
                  <a
                    href={processor.privacyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {processor.name}
                  </a>
                </td>
                <td>{processor.purpose}</td>
                <td>{processor.data}</td>
                <td>{processor.transfer}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        <strong>Transferencias internacionales:</strong> algunos de estos
        proveedores están en Estados Unidos. Dichas transferencias se amparan en
        el Marco de Privacidad de Datos UE-EEUU cuando el proveedor está
        certificado, o en cláusulas contractuales tipo aprobadas por la Comisión
        Europea.
      </p>
      <p>
        Cuando pulsas un enlace a Amazon sales de este sitio; a partir de ese
        momento se aplica la política de privacidad de Amazon.
      </p>

      <h2>5. Tus derechos</h2>
      <p>
        Puedes ejercer los derechos de <strong>acceso</strong>,{' '}
        <strong>rectificación</strong>, <strong>supresión</strong>,{' '}
        <strong>oposición</strong>, <strong>limitación</strong> del tratamiento y{' '}
        <strong>portabilidad</strong>, así como retirar el consentimiento que
        hubieras dado, escribiendo a{' '}
        <a href={`mailto:${LEGAL_HOLDER.email}`}>{LEGAL_HOLDER.email}</a> o desde
        el <Link href="/contact">formulario de contacto</Link>.
      </p>
      <p>
        <strong>Sobre las conversaciones del recomendador:</strong> como no
        pedimos datos identificativos, para localizar tu sesión necesitamos el
        identificador aleatorio que guarda tu navegador. Puedes obtenerlo abriendo
        las herramientas de desarrollo del navegador y consultando la clave{' '}
        <code>chat_session_id</code> en el almacenamiento local. Si prefieres no
        hacerlo, borrar los datos del sitio en tu navegador desvincula
        definitivamente esa sesión de ti, y en todo caso se suprimirá en el plazo
        del apartado 3.
      </p>
      <p>
        Si consideras que no hemos atendido correctamente tu solicitud, puedes
        reclamar ante la{' '}
        <a
          href="https://www.aepd.es"
          target="_blank"
          rel="noopener noreferrer"
        >
          Agencia Española de Protección de Datos
        </a>
        .
      </p>

      <h2>6. Menores de edad</h2>
      <p>
        El sitio está dirigido a personas mayores de 14 años. No solicitamos
        deliberadamente datos de menores. Si detectas que un menor ha
        proporcionado datos a través del formulario de contacto,{' '}
        <Link href="/contact">avísanos</Link> y los suprimiremos.
      </p>

      <h2>7. Seguridad</h2>
      <p>
        Aplicamos medidas técnicas y organizativas razonables para proteger los
        datos: cifrado en tránsito (HTTPS), acceso restringido a la base de datos
        mediante credenciales de servidor, y limitación de peticiones para
        prevenir el abuso automatizado. Ningún sistema es infalible, pero
        trabajamos para reducir el riesgo.
      </p>

      <h2>8. Cambios en esta política</h2>
      <p>
        Si el tratamiento cambia de forma significativa, actualizaremos esta
        página y su fecha de última modificación. Te recomendamos revisarla
        periódicamente.
      </p>
    </LegalLayout>
  );
}
