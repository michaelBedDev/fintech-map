# Desplegar FinXMap en un VPS con Dokploy

`docker-compose.prod.yml` levanta las migraciones, la API y la web, que es la única
accesible desde fuera. La base de datos va en el Postgres central del servidor, un
servicio aparte de Dokploy que comparten varios proyectos.

En local (ver [README.md](README.md)) se usa la instancia de desarrollo de Clerk,
`pk_test_`, con sus credenciales de X. Producción lleva la suya, `pk_live_`, con
credenciales propias.

## 1. Clerk

1. Crear la aplicación y, dentro, la instancia de **producción** con el dominio
   de la web. Clerk da unos registros CNAME que hay que añadir en el DNS, sin
   proxy (en Cloudflare, *DNS only*).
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
GitHub (`.github/workflows/images.yml`) con cada push y el servidor las descarga.
No llevan ninguna clave: se leen de las variables al arrancar.

La primera vez hay que hacer públicos los dos paquetes, `finxmap-api` y
`finxmap-web`: *Package settings* → *Change visibility*.

## 4. Base de datos

En el Postgres central, con su usuario administrador, una sola vez:

```bash
ssh -t SERVIDOR docker exec -it CONTENEDOR_POSTGRES psql -U ADMIN -d postgres
```

```sql
CREATE ROLE finxmap LOGIN CONNECTION LIMIT 20;
\password finxmap
CREATE DATABASE finxmap OWNER finxmap;
REVOKE ALL ON DATABASE finxmap FROM PUBLIC;
```

`\password` la pide sin dejarla en ningún historial. El usuario solo es dueño de su
base: no tiene permiso sobre las tablas de los demás proyectos.

## 5. Dokploy

1. Crear un servicio **Compose** con la ruta `docker-compose.prod.yml`. Como
   proveedor, **GitHub** y la rama `production`, nunca `main`: con ella, Dokploy
   desplegaría antes de que las imágenes estén listas.
2. Definir las variables:

   | Variable | Valor |
   | --- | --- |
   | `DB_HOST` | el *Internal Host* del Postgres central |
   | `DB_PASSWORD` | la del usuario `finxmap`, de `openssl rand -hex 32` (Dokploy altera `#` y `$`) |
   | `CLERK_PUBLISHABLE_KEY` | `pk_live_...` |
   | `CLERK_SECRET_KEY` | `sk_live_...` |
   | `ALLOWED_ORIGINS` | `https://` + el dominio, sin barra final |
   | `SENTRY_DSN` | opcional: la dirección del proyecto de Sentry que recibe los errores |
   | `IMAGE_TAG` | opcional: el commit al que volver atrás |

3. Añadir el dominio apuntando al servicio `finxmap-web`, puerto **8080**, con HTTPS.
4. Apuntar el DNS del dominio al servidor y desplegar. En Cloudflare puede ir con
   proxy, que oculta la IP del servidor; los CNAME de Clerk, no.

### Despliegue automático

Al fusionar en `main`, GitHub pasa las comprobaciones, construye las imágenes y mueve la
rama `production` a ese commit. Dokploy despliega esa rama. Si algo falla, no se mueve y
producción se queda como estaba. Para activarlo:

1. En Dokploy, *Settings* → *Git*, conectar la GitHub App y darle acceso al repositorio.
2. En el servicio, *Provider* → *GitHub*, con el repositorio, la rama `production`,
   `./docker-compose.prod.yml` y *Autodeploy* activado.
3. En GitHub, *Settings* → *Environments* → `production`: limitarlo a la rama `main`.

A `production` no se sube nada a mano. Si se lanza el workflow sin cambios en el código,
la rama no se mueve y hay que pulsar *Deploy* en Dokploy.

Avisa GitHub y no una llamada desde el workflow porque el *Bot Fight Mode* de Cloudflare
bloquea a las máquinas de GitHub Actions y no admite excepciones.

Las demás ramas se despliegan a mano. Para volver atrás, `IMAGE_TAG` con el commit
anterior completo y *Deploy*.

## 6. Comprobar

Tras el primer despliegue, antes de traer los datos:

- [ ] `https://DOMINIO/api/v1/utils/health` responde y `https://DOMINIO/api/docs` da 404.
- [ ] En Dokploy, `finxmap-api` está *healthy* y `finxmap-migrate` terminó con código 0.
- [ ] Entrar con X, elegir provincia, mover el marcador, salir y volver a entrar.
- [ ] Escribir en el chat con otra ventana abierta: el mensaje aparece sin recargar.
- [ ] Lo mismo desde un móvil, con datos y no con la wifi.
- [ ] La consola del navegador no enseña errores de *Content Security Policy*.
- [ ] Los logs de `finxmap-web` muestran IP distintas, y no son las de Cloudflare.
- [ ] Borrar una cuenta de prueba la quita del mapa y de Clerk.
- [ ] `free -h` en el servidor: queda memoria para los demás proyectos, que siguen bien.
- [ ] La primera copia de seguridad está en el almacenamiento externo y se restaura.

Tras importar los datos y redirigir la web antigua:

- [ ] El número de perfiles coincide con el que enseñó la importación.
- [ ] Alguien de la web antigua entra y conserva su provincia y sus mensajes.
- [ ] `https://fintech-map.vercel.app/privacy` lleva a `https://DOMINIO/privacy`.
- [ ] Una fusión en `main` pasa las comprobaciones y se despliega sola.
- [ ] `main` está protegida: solo pull requests, con `api` y `web` en verde.
- [ ] Los volcados con datos personales están borrados.

## 7. Datos de Supabase

Solo una vez, con la web nueva ya desplegada y justo antes de redirigir la
antigua: lo que se escriba en ella después del volcado se pierde. La dirección
está en el panel de Supabase, *Connect* → *Session pooler*; quitándole la
contraseña, `pg_dump` la pide. En local:

```bash
pg_dump "postgresql://postgres.PROYECTO@HOST:5432/postgres" --data-only \
  -t auth.identities -t public.profiles -t public.mensajes_chat -f ~/supabase.sql
python api/scripts/import_supabase.py ~/supabase.sql ~/STORAGE.zip > ~/import.sql
ssh SERVIDOR 'docker exec -i CONTENEDOR_POSTGRES psql -U finxmap' < ~/import.sql
```

El zip son las fotos de los usuarios: *Download backups* → *storage*. Es opcional; sin
él se ven las iniciales hasta que cada uno vuelva a entrar.

Al final enseña cuántos perfiles y mensajes han entrado. Cada persona recupera su
provincia y sus mensajes al volver a entrar con la misma cuenta de X. Repetirlo no
duplica nada, pero devolvería a quien haya borrado su cuenta entretanto.

Los tres archivos llevan datos personales: fuera del repositorio, y borrarlos al
terminar.

## 8. Redirigir la web antigua

`fintech-map.vercel.app` redirige con `vercel-redirect/vercel.json`. Vercel publica
`main`, así que el orden importa:

1. Hasta entonces, Dokploy despliega la rama `feature/clerk-fastapi`.
2. En Vercel, *Settings* → *Build and Deployment* → *Root Directory*:
   `vercel-redirect`. No afecta a lo que ya está publicado.
3. Importar los datos (paso 7) y fusionar en `main`: Vercel publica la redirección.
4. Pasar Dokploy a la rama `production` y desplegar. Desde aquí ya es automático.
5. Pasados unos días sin problemas, `"permanent": true`.

El proyecto de Vercel no se puede borrar: la redirección vive en él.

## Seguridad

- Los límites de peticiones van por IP y dependen de la que pasan Traefik y
  Cloudflare (sus rangos están en `web/nginx.conf.template`). Tras
  desplegar, los logs de `finxmap-web` tienen que mostrar IP públicas distintas; si todas
  son la misma, los visitantes comparten el límite y verán errores 429.
- Los parches de las imágenes base entran al construir: conviene lanzar el workflow
  a mano y desplegar de vez en cuando, aunque el código no cambie.
- Dependencias: `pnpm audit` en `web/` y, en `api/`,
  `uv export --no-dev --no-emit-project | uvx pip-audit --disable-pip -r /dev/stdin`.

## Copias de seguridad

Dokploy copia base por base: que otra del mismo Postgres tenga copia no incluye esta.
En el servicio del Postgres central, *Backups* → *Create Backup*:

| Campo | Valor |
| --- | --- |
| Destination | un almacenamiento externo (S3, Backblaze B2...), nunca el propio servidor |
| Database | `finxmap` |
| Schedule | `0 4 * * *` (cada noche) |
| Prefix | `finxmap/` |
| Keep the latest | `14` |

Lanzar la primera a mano y activar en *Notifications* el aviso de copias, para
enterarse si un día fallan.

Una copia que no se ha restaurado no es una copia. Para probarla, descargarla y en
local, con la base de `docker-compose.dev.yml` levantada:

```bash
docker compose -f docker-compose.dev.yml exec db createdb -U finxmap prueba
gunzip -c COPIA.sql.gz | docker compose -f docker-compose.dev.yml exec -T db \
  pg_restore -U finxmap -d prueba --no-owner
docker compose -f docker-compose.dev.yml exec db \
  psql -U finxmap -d prueba -c 'SELECT count(*) FROM profiles'
docker compose -f docker-compose.dev.yml exec db dropdb -U finxmap prueba
```

A mano, antes de un cambio delicado:

```bash
ssh SERVIDOR 'docker exec CONTENEDOR_POSTGRES pg_dump -U finxmap -Fc finxmap' > finxmap.dump
```
