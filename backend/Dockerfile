# ---------- npm base ----------
# Base image: the public node:24-alpine. When the CRM gets its own registry,
# mirror the image there and change the FROM lines (Talazo did the same so a
# build does not depend on an outside Docker mirror).
FROM node:24-alpine AS npm-base
WORKDIR /app

ENV HUSKY=0

COPY package.json package-lock.json* ./

# Stable npm config for CI networks. To use a mirror inside Iran, set the
# NPM_REGISTRY build arg (for example https://mirror-npm.runflare.com).
ARG NPM_REGISTRY=https://registry.npmjs.org/
RUN npm config set registry "$NPM_REGISTRY" \
    && npm config set fetch-retries 5 \
    && npm config set fetch-retry-mintimeout 20000 \
    && npm config set fetch-retry-maxtimeout 120000 \
    && npm config set fetch-timeout 300000 \
    && npm config set maxsockets 4


# ---------- deps (install dependencies) ----------
FROM npm-base AS deps

RUN npm ci --no-audit --no-fund


# ---------- prod-deps (install runtime dependencies) ----------
FROM npm-base AS prod-deps

RUN npm ci --omit=dev --ignore-scripts --no-audit --no-fund


# ---------- build ----------
FROM node:24-alpine AS build
WORKDIR /app

ARG BUILD_GIT_SHA=unknown
ARG BUILD_TIME=
ENV BUILD_GIT_SHA=${BUILD_GIT_SHA}
ENV BUILD_TIME=${BUILD_TIME}

COPY --from=deps /app/node_modules ./node_modules
COPY . .

RUN rm -rf dist && npm run build


# ---------- runner ----------
FROM node:24-alpine AS runner
WORKDIR /app

ARG BUILD_GIT_SHA=unknown
ARG BUILD_TIME=
ENV BUILD_GIT_SHA=${BUILD_GIT_SHA}
ENV BUILD_TIME=${BUILD_TIME}

RUN apk add --no-cache libc6-compat dumb-init \
    && rm -rf /var/cache/apk/*

COPY --from=prod-deps --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/dist ./dist
COPY --from=build --chown=node:node /app/package.json ./package.json
COPY --from=build --chown=node:node /app/scripts/healthcheck.js ./scripts/healthcheck.js

# Uploaded attachments (15.12); docker-compose mounts a volume here.
RUN mkdir -p /app/uploads && chown node:node /app/uploads

USER node

EXPOSE 3002

HEALTHCHECK --interval=30s --timeout=5s --start-period=60s --retries=3 \
    CMD ["node", "scripts/healthcheck.js"]

ENTRYPOINT ["dumb-init", "--"]

CMD ["node", "dist/src/main.js"]
