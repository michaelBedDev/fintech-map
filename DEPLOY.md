# Desplegar FinXMap en un VPS con Dokploy

`docker-compose.prod.yml` levanta la base de datos, las migraciones, la API y la
web. Solo la web es accesible desde fuera. Hay dos entornos, con el mismo compose y
cada uno con su base de datos:

| | Pre | Producción |
| --- | --- | --- |
| Dominio | `finxmap-pre.michaelbed.dev` | `finxmap.michaelbed.dev` |
| Rama e imagen (`IMAGE_TAG`) | `pre` | `main`, `latest` |
| Instancia de Clerk | desarrollo (`pk_test_`) | producción (`pk_live_`) |
| Credenciales de X | las compartidas de Clerk | las propias |

Los dos registros DNS, en Cloudflare, sin proxy (*DNS only*): con él, los límites
por IP de nginx verían la de Cloudflare y no la del visitante.

## 1. Clerk

Pre no necesita nada: usa la instancia de desarrollo, que admite hasta 100 usuarios.
Clerk avisa de que dos instancias bajo el mismo dominio raíz pueden estorbarse; si
pasa, pre necesita un dominio raíz distinto. Para producción:

1. Crear la aplicación y, dentro, la instancia de **producción** con el dominio
   de la web. Clerk da unos registros CNAME que hay que añadir en el DNS, también
   sin proxy.
2. En los métodos de entrada, dejar **solo X**: ni email, ni contraseña, ni
   teléfono. El email no puede ser obligatorio, porque X puede no darlo y el alta
   se quedaría a medias.
3. En la conexión de X, activar las credenciales propias y copiar la *Callback URL*.

## 2. X

En el [portal de desarrolladores](https://developer.x.com), en la configuración
de autenticación de la aplicación: **OAuth 2.0**, tipo *Web App*, y como callback
la URL copiada de Clerk. El *Client ID* y el *Client Secret* de OAuth 2.0 se
pegan en Clerk.

## 3. Imágenes

El servidor no tiene memoria para compilar la web: las imágenes las construye
GitHub (`.github/workflows/images.yml`) con cada push a `pre` o a `main`, y el
servidor las descarga. No llevan ninguna clave: cada entorno pone las suyas al
arrancar, así que lo probado en pre es lo mismo que sale a producción.

La primera vez hay que hacer públicos los dos paquetes, `finxmap-api` y
`finxmap-web`: *Package settings* → *Change visibility*.

## 4. Dokploy

Una vez por entorno:

1. Crear un servicio **Compose** con este repositorio, su rama y la ruta
   `docker-compose.prod.yml`. Desactivar *Autodeploy*: desplegaría antes de que
   GitHub termine las imágenes.
2. Definir las variables:

   | Variable | Valor |
   | --- | --- |
   | `DB_PASSWORD` | `openssl rand -hex 32` (en hexadecimal: Dokploy altera `#` y `$`) |
   | `CLERK_PUBLISHABLE_KEY` | `pk_test_...` en pre, `pk_live_...` en producción |
   | `CLERK_SECRET_KEY` | la pareja de la anterior: `sk_test_...` o `sk_live_...` |
   | `ALLOWED_ORIGINS` | `https://` + el dominio, sin barra final |
   | `IMAGE_TAG` | `pre` en pre; en producción no hace falta |

3. Añadir el dominio apuntando al servicio `web`, puerto **8080**, con HTTPS.
4. Apuntar el DNS del dominio al servidor y desplegar.

`DB_PASSWORD` solo se aplica al crear la base: cambiarla después en el panel no
cambia la del Postgres.

Para publicar cambios: push a `pre`, esperar al workflow, *Deploy* en el servicio de
pre y probar; después, pull request a `main` y lo mismo en producción. Para volver
atrás, `IMAGE_TAG` con el commit anterior.

## 5. Comprobar

- `https://DOMINIO/api/v1/utils/health` responde.
- Entrar con X, elegir provincia y escribir en el chat con otra ventana abierta:
  el mensaje tiene que aparecer sin recargar.

## 6. Datos de Supabase

Solo una vez, con la web nueva ya desplegada y justo antes de redirigir la
antigua: lo que se escriba en ella después del volcado se pierde. La dirección
está en el panel de Supabase, *Connect* → *Session pooler*; quitándole la
contraseña, `pg_dump` la pide. En local:

```bash
pg_dump "postgresql://postgres.PROYECTO@HOST:5432/postgres" --data-only \
  -t auth.identities -t public.profiles -t public.mensajes_chat -f ~/supabase.sql
python api/scripts/import_supabase.py ~/supabase.sql ~/STORAGE.zip > ~/import.sql
ssh SERVIDOR 'docker exec -i CONTENEDOR_DB psql -U finxmap' < ~/import.sql
```

El zip son las fotos de los usuarios: *Download backups* → *storage*. Es opcional; sin
él se ven las iniciales hasta que cada uno vuelva a entrar.

Al final enseña cuántos perfiles y mensajes han entrado. Cada persona recupera su
provincia y sus mensajes al volver a entrar con la misma cuenta de X. Repetirlo no
duplica nada, pero devolvería a quien haya borrado su cuenta entretanto.

Los tres archivos llevan datos personales: fuera del repositorio, y borrarlos al
terminar.

## 7. Redirigir la web antigua

`fintech-map.vercel.app` redirige con `vercel-redirect/vercel.json`. Vercel publica
`main`, así que el orden importa:

1. Hasta entonces, producción se despliega desde la rama `pre` con `IMAGE_TAG=pre`.
2. En Vercel, *Settings* → *Build and Deployment* → *Root Directory*:
   `vercel-redirect`. No afecta a lo que ya está publicado.
3. Importar los datos (paso 6) y fusionar en `main`: Vercel publica la redirección.
4. Cuando el workflow termine, pasar producción a la rama `main`, quitar `IMAGE_TAG`
   y desplegar.
5. Pasados unos días sin problemas, `"permanent": true`.

El proyecto de Vercel no se puede borrar: la redirección vive en él.

## Seguridad

- Los límites de peticiones van por IP y dependen de la que pasa Traefik. Tras
  desplegar, los logs de `web` tienen que mostrar IP públicas distintas; si todas
  son la misma, los visitantes comparten el límite y verán errores 429.
- Los parches de las imágenes base entran al construir: conviene lanzar el workflow
  a mano y desplegar de vez en cuando, aunque el código no cambie.
- Dependencias: `pnpm audit` en `web/` y, en `api/`,
  `uv export --no-dev --no-emit-project | uvx pip-audit --disable-pip -r /dev/stdin`.

## Copias de seguridad

La base vive en el volumen `db` de este compose; ninguna copia de otro proyecto
la incluye. Programar una copia en Dokploy y probar a restaurarla. A mano:

```bash
docker exec CONTENEDOR_DB pg_dump -U finxmap -Fc finxmap > finxmap.dump
```
