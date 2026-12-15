# ---------- deps ----------
# Base image: the public node:24-alpine. When the CRM gets its own registry,
# mirror the image there and change the FROM lines (Talazo does the same so a
# build does not depend on an outside Docker mirror).
FROM node:24-alpine AS deps
WORKDIR /app

RUN apk add --no-cache libc6-compat && rm -rf /var/cache/apk/*

COPY package*.json ./

# To use a mirror inside Iran, set NPM_REGISTRY (for example https://mirror-npm.runflare.com/).
ARG NPM_REGISTRY=https://registry.npmjs.org/
RUN npm config set registry "$NPM_REGISTRY" && npm ci --include=optional

# ---------- build ----------
FROM node:24-alpine AS build
WORKDIR /app

RUN apk add --no-cache libc6-compat && rm -rf /var/cache/apk/*

ENV NEXT_TELEMETRY_DISABLED=1
# NEXT_PUBLIC_* values are inlined at build time.
ARG NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL}
# Sent with support chats and browser error reports (29.07, 16.17).
ARG NEXT_PUBLIC_APP_VERSION=dev
ENV NEXT_PUBLIC_APP_VERSION=${NEXT_PUBLIC_APP_VERSION}

COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# ---------- run ----------
FROM node:24-alpine AS runner
WORKDIR /app

RUN apk add --no-cache libc6-compat dumb-init && rm -rf /var/cache/apk/*

ENV NODE_ENV=production
ENV PORT=3001
ENV HOSTNAME=0.0.0.0

COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/public ./public
COPY --from=build --chown=node:node /app/.next/static ./.next/static

USER node
EXPOSE 3001

HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 \
    CMD ["node", "-e", "require('http').get('http://127.0.0.1:3001/', r => { r.resume(); process.exit(r.statusCode < 500 ? 0 : 1); }).on('error', () => process.exit(1))"]

ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "server.js"]
