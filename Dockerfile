# Stage 1: production dependencies, no install script runs (see .npmrc)
FROM node:26.15.1-alpine3.25@sha256:5f34ae846dc28d3666d2929d94301a3cf79ca946c36f467525ee869dfb171e33 AS deps

WORKDIR /app
COPY package.json package-lock.json .npmrc ./
RUN npm ci --omit=dev

# Stage 2: runtime
FROM node:26.15.1-alpine3.25@sha256:5f34ae846dc28d3666d2929d94301a3cf79ca946c36f467525ee869dfb171e33

ENV NODE_ENV=production DATA_DIR=/data
WORKDIR /app

# The server needs Node alone: package managers only widen the attack surface.
RUN rm -rf /usr/local/lib/node_modules /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack \
    && addgroup -S echo && adduser -S echo -G echo \
    && mkdir -p /data && chown echo:echo /data

# Owned by root: the service can read its own code, never change it.
COPY --from=deps /app/node_modules ./node_modules
COPY package.json server.js ./
COPY signals ./signals
COPY public ./public

EXPOSE 3000
USER echo

HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:'+(process.env.PORT||3000)+'/health').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"]

# Node's permission model: no subprocess, no file outside the code and the database.
CMD ["node", "--permission", "--allow-net", "--allow-addons", "--allow-fs-read=/app", "--allow-fs-read=/data", "--allow-fs-write=/data", "server.js"]
