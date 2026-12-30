import { createFileRoute } from "@tanstack/react-router";
import { TextPage, TextSection } from "@/app/layout/TextPage";

export const Route = createFileRoute("/privacy")({ component: PrivacyPage });

const contact = (
  <a href='mailto:miguelcaamanomartinez@gmail.com'>miguelcaamanomartinez@gmail.com</a>
);

function PrivacyPage() {
  return (
    <TextPage title='Política de Privacidad'>
      <p className='text-muted-foreground'>
        Última actualización: 30 de diciembre de 2026
      </p>

      <TextSection title='1. Responsable del tratamiento'>
        <p>
          El responsable de los datos recogidos en este sitio web es{" "}
          <strong>Miguel Caamaño Martínez</strong>, con contacto en {contact}.
        </p>
      </TextSection>

      <TextSection title='2. Datos que recabamos'>
        <ul>
          <li>
            <strong>De tu cuenta de X:</strong> identificador, nombre de usuario
            (@handle), nombre público y foto de perfil, facilitados por X al iniciar
            sesión.
          </li>
          <li>
            <strong>Tu correo:</strong> X se lo facilita a Clerk, el servicio de inicio
            de sesión, que lo guarda junto a tu cuenta. No está en nuestra base de
            datos, y no lo usamos ni lo mostramos.
          </li>
          <li>
            <strong>Tu ubicación en el mapa:</strong> la provincia que eliges y, si
            mueves tu avatar, el punto donde lo colocas. No usamos la localización de tu
            dispositivo.
          </li>
          <li>
            <strong>Tus mensajes:</strong> los que escribes en los chats.
          </li>
        </ul>
        <p>Tu perfil, tu ubicación en el mapa y tus mensajes son públicos.</p>
      </TextSection>

      <TextSection title='3. Finalidad del tratamiento'>
        <p>Los datos se utilizan exclusivamente para:</p>
        <ul>
          <li>Mostrar tu perfil en la provincia que has elegido.</li>
          <li>Permitir el inicio de sesión y mantener tu sesión activa.</li>
          <li>Mostrar tus mensajes en los chats.</li>
        </ul>
      </TextSection>

      <TextSection title='4. Base legal'>
        <p>
          La base legal para este tratamiento es el{" "}
          <strong>consentimiento del usuario</strong> al iniciar sesión a través de X y
          utilizar las funcionalidades de la aplicación de forma voluntaria.
        </p>
      </TextSection>

      <TextSection title='5. Conservación de los datos'>
        <p>
          Tus datos se conservan mientras mantengas tu cuenta activa. Al eliminarla se
          borran de nuestra base de datos y del servicio de inicio de sesión.
        </p>
      </TextSection>

      <TextSection title='6. Destinatarios (terceros)'>
        <p>
          No vendemos ni cedemos tus datos a terceros. Utilizamos estos proveedores, que
          actúan como encargados del tratamiento:
        </p>
        <ul>
          <li>
            <strong>Clerk:</strong> gestión del inicio de sesión con X.
          </li>
          <li>
            <strong>Netcup:</strong> alojamiento de la web y de la base de datos.
          </li>
          <li>
            <strong>Cloudflare:</strong> protección de la web; las visitas pasan por su
            red.
          </li>
          <li>
            <strong>Sentry:</strong> avisos de errores técnicos del servidor. Pueden
            incluir un identificador interno, pero no tu IP, tu sesión ni tus mensajes.
          </li>
        </ul>
      </TextSection>

      <TextSection title='7. Tus derechos'>
        <p>
          Puedes ejercer tus derechos de acceso, rectificación, supresión o limitación
          escribiendo a {contact}. También puedes revocar el acceso de esta aplicación
          desde la configuración de seguridad de tu cuenta de X.
        </p>
        <p>
          Además, puedes eliminar tu cuenta y todos los datos asociados directamente
          desde la aplicación, con <strong>«Eliminar mi cuenta»</strong> en el menú de
          usuario.
        </p>
      </TextSection>
    </TextPage>
  );
}
