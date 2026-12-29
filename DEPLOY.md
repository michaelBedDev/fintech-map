# Desplegar FinXMap en un VPS con Dokploy

`docker-compose.prod.yml` levanta la base de datos, las migraciones, la API y la
web. Solo la web es accesible desde fuera.

## 1. Clerk

1. Crear la aplicación y, dentro, la instancia de **producción** con el dominio
   de la web. Clerk da unos registros CNAME que hay que añadir en el DNS.
2. En los métodos de entrada, dejar **solo X**: ni email, ni contraseña, ni
   teléfono. El email no puede ser obligatorio, porque X puede no darlo y el alta
   se quedaría a medias.
3. En la conexión de X, activar las credenciales propias y copiar la *Callback URL*.

## 2. X

En el [portal de desarrolladores](https://developer.x.com), en la configuración
de autenticación de la aplicación: **OAuth 2.0**, tipo *Web App*, y como callback
la URL copiada de Clerk. El *Client ID* y el *Client Secret* de OAuth 2.0 se
pegan en Clerk.

## 3. Dokploy

1. Crear un servicio **Compose** con este repositorio y la ruta
   `docker-compose.prod.yml`.
2. Definir las variables:

   | Variable | Valor |
   | --- | --- |
   | `DB_PASSWORD` | `openssl rand -hex 32` (en hexadecimal: Dokploy altera `#` y `$`) |
   | `CLERK_PUBLISHABLE_KEY` | `pk_live_...` |
   | `CLERK_SECRET_KEY` | `sk_live_...` |
   | `ALLOWED_ORIGINS` | `https://` + el dominio, sin barra final |

3. Añadir el dominio apuntando al servicio `web`, puerto **8080**, con HTTPS.
4. Apuntar el DNS del dominio al servidor y desplegar.

`DB_PASSWORD` solo se aplica al crear la base: cambiarla después en el panel no
cambia la del Postgres. Si cambia `CLERK_PUBLISHABLE_KEY` hay que volver a
construir la web, porque va dentro del JavaScript.

## 4. Comprobar

- `https://DOMINIO/api/v1/utils/health` responde.
- Entrar con X, elegir provincia y escribir en el chat con otra ventana abierta:
  el mensaje tiene que aparecer sin recargar.

## Copias de seguridad

La base vive en el volumen `db` de este compose; ninguna copia de otro proyecto
la incluye. Programar una copia en Dokploy y probar a restaurarla. A mano:

```bash
docker exec CONTENEDOR_DB pg_dump -U finxmap -Fc finxmap > finxmap.dump
```
