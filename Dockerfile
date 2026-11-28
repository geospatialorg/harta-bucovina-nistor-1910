# =============================================================================
# Multi-stage Dockerfile — Harta Etnografică a Bucovinei (Ion I. Nistor, 1910)
# Stage 1: Vite production bundle · Stage 2: Geospatial-tuned Nginx 1.27 Alpine
# =============================================================================

FROM node:22-alpine AS builder

WORKDIR /app
RUN corepack enable && corepack prepare pnpm@10.12.1 --activate

COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

COPY index.html vite.config.js ./
COPY src ./src
COPY public ./public

ARG VITE_BASE_PATH=./
RUN ./node_modules/.bin/vite build --base="${VITE_BASE_PATH}"

# -----------------------------------------------------------------------------
FROM nginx:1.27-alpine AS runtime

LABEL org.opencontainers.image.title="Harta Etnografică a Bucovinei (1910 · Ion I. Nistor)" \
      org.opencontainers.image.description="Ediție cartografică interactivă (MapLibre GL JS, PMTiles, GeoParquet, uPlot) — geo-spatial.org" \
      org.opencontainers.image.source="https://github.com/geospatialorg/harta-bucovina-nistor-1910" \
      org.opencontainers.image.licenses="MIT"

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1/favicon.svg >/dev/null 2>&1 || exit 1
