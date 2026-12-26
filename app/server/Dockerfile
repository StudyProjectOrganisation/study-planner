# syntax=docker/dockerfile:1.7
FROM oven/bun:1.4.0-debian AS base
WORKDIR /app

FROM base AS dependencies
COPY package.json bun.lock ./
COPY app/client/package.json ./app/client/package.json
COPY app/server/package.json ./app/server/package.json
COPY app/shared/package.json ./app/shared/package.json
RUN --mount=type=cache,target=/root/.bun/install/cache bun install --frozen-lockfile --ignore-scripts

FROM dependencies AS builder
COPY . .
RUN bun --filter server db:generate
RUN bun --filter server build

FROM base AS production-dependencies
COPY package.json bun.lock ./
COPY app/client/package.json ./app/client/package.json
COPY app/server/package.json ./app/server/package.json
COPY app/shared/package.json ./app/shared/package.json
RUN --mount=type=cache,target=/root/.bun/install/cache bun install --production --frozen-lockfile --ignore-scripts

FROM base AS runner
ENV NODE_ENV=production
ENV PORT=8000
COPY --from=production-dependencies /app/node_modules ./node_modules
COPY --from=production-dependencies /app/app/server/node_modules ./app/server/node_modules
COPY --from=builder /app/app/server/dist ./app/server/dist
COPY --from=builder /app/app/server/package.json ./app/server/package.json
COPY --from=builder /app/app/shared ./app/shared
COPY --from=builder /app/package.json ./package.json
WORKDIR /app/app/server
EXPOSE 8000
CMD ["bun", "run", "start:prod"]
