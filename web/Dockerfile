FROM node:22-slim AS build
WORKDIR /app
RUN corepack enable

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

COPY . .
RUN pnpm build

FROM nginxinc/nginx-unprivileged:stable-alpine
# Al arrancar, la imagen rellena la plantilla con las variables CLERK_*: así no
# lleva dentro la clave de nadie y sirve para cualquier despliegue.
ENV NGINX_ENVSUBST_FILTER=^CLERK_
COPY --chmod=755 clerk-domain.envsh /docker-entrypoint.d/15-clerk-domain.envsh
COPY nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 8080
