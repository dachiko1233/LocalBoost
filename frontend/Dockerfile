FROM node:26.13.1-alpine3.24 AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

FROM node:26.13.1-alpine3.24 AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
# NEXT_PUBLIC_* values are inlined into the client bundle at build time.
ARG NEXT_PUBLIC_SITE_URL
ARG NEXT_PUBLIC_API_URL
ARG NEXT_PUBLIC_WHATSAPP_NUMBER
ARG NEXT_PUBLIC_DODO_CHECKOUT_START
ARG NEXT_PUBLIC_DODO_CHECKOUT_GROW
ARG NEXT_PUBLIC_DODO_CHECKOUT_LEAD
# Optional: backend origin to proxy /api/v1 to (rewrites are fixed at build time).
ARG API_PROXY_TARGET
ENV API_PROXY_TARGET=$API_PROXY_TARGET
# Set only by docker-compose: skips the production-domain check in next.config.ts for local builds.
ARG LOCAL_BUILD
ENV LOCAL_BUILD=$LOCAL_BUILD
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL \
    NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL \
    NEXT_PUBLIC_WHATSAPP_NUMBER=$NEXT_PUBLIC_WHATSAPP_NUMBER \
    NEXT_PUBLIC_DODO_CHECKOUT_START=$NEXT_PUBLIC_DODO_CHECKOUT_START \
    NEXT_PUBLIC_DODO_CHECKOUT_GROW=$NEXT_PUBLIC_DODO_CHECKOUT_GROW \
    NEXT_PUBLIC_DODO_CHECKOUT_LEAD=$NEXT_PUBLIC_DODO_CHECKOUT_LEAD
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM node:26.13.1-alpine3.24 AS runtime
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
USER node
EXPOSE 3000
CMD ["node", "server.js"]
