# syntax=docker/dockerfile:1

# ==============================================================================
# Stage 1: Build Backend TypeScript & bundle Drizzle SQL migrations
# ==============================================================================
FROM node:22-bookworm-slim AS backend-builder
WORKDIR /build/backend

COPY backend/package.json backend/package-lock.json ./
RUN npm ci

COPY backend/tsconfig.json ./
COPY backend/src ./src
RUN npm run build \
  && mkdir -p dist/db/migrations \
  && cp src/db/migrations/*.sql dist/db/migrations/

# ==============================================================================
# Stage 2: Build Frontend SPA bundle (Vite + TypeScript)
# ==============================================================================
FROM node:22-bookworm-slim AS frontend-builder
WORKDIR /build/frontend

COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci

COPY frontend/ ./
ARG VITE_SUPPORT_CONTACT=""
ENV VITE_SUPPORT_CONTACT=${VITE_SUPPORT_CONTACT}
RUN npm run build

# ==============================================================================
# Stage 3: Production Runtime (Non-root, FFmpeg video runtime, Deep Healthcheck)
# ==============================================================================
FROM node:22-bookworm-slim AS runtime

ARG APP_VERSION="dev"
LABEL org.opencontainers.image.title="SmashPro Badminton Platform" \
      org.opencontainers.image.description="Monolithic PERN application image for Badminton Ecosystem Digital Platform" \
      org.opencontainers.image.version="${APP_VERSION}"

# Install FFmpeg/ffprobe for private MP4 validation & poster generation (Plan 25)
RUN apt-get update \
  && apt-get install -y --no-install-recommends ffmpeg ca-certificates \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /srv/smashpro/backend

# Install production-only dependencies matching Debian bookworm native architecture (sharp, etc.)
COPY backend/package.json backend/package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

# Copy compiled backend, SQL migrations, and static frontend bundle
COPY --from=backend-builder /build/backend/dist ./dist
COPY --from=frontend-builder /build/frontend/dist /srv/smashpro/frontend/dist

# Prepare persistent mount points and version stamp with least-privilege ownership
RUN mkdir -p /srv/smashpro/backend/uploads /srv/smashpro-data/private-uploads \
  && printf '%s\n' "${APP_VERSION}" > /srv/smashpro/REVISION \
  && chown -R node:node /srv/smashpro /srv/smashpro-data

ENV NODE_ENV=production \
    PORT=3000 \
    APP_VERSION=${APP_VERSION} \
    PRIVATE_UPLOADS_DIR=/srv/smashpro-data/private-uploads

USER node
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:' + (process.env.PORT || 3000) + '/health/ready').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "dist/index.js"]
