FROM node:22-slim AS build
WORKDIR /app
RUN corepack enable

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

COPY . .
# Vite la incrusta en el JavaScript al compilar. Es pública.
ARG VITE_CLERK_PUBLISHABLE_KEY
RUN pnpm build
# La clave lleva dentro el dominio de Clerk, que la CSP tiene que permitir.
RUN domain=$(echo "$VITE_CLERK_PUBLISHABLE_KEY" | cut -d_ -f3 | base64 -d 2>/dev/null | tr -d '$'); \
    echo "$domain" | grep -Eqx '[a-z0-9.-]+\.[a-z]+' \
      || { echo "CLERK_PUBLISHABLE_KEY no es válida" >&2; exit 1; }; \
    sed -i "s/https:\/\/CLERK_DOMAIN/https:\/\/$domain/g" nginx.conf

FROM nginxinc/nginx-unprivileged:stable-alpine
COPY --from=build /app/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 8080
