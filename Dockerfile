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

FROM dependencies AS client-builder
COPY . .
ARG NEXT_PUBLIC_API_URL=/api
ENV NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL}
RUN --mount=type=cache,target=/app/app/client/.next/cache bun --filter client build

FROM base AS production-dependencies
COPY package.json bun.lock ./
COPY app/client/package.json ./app/client/package.json
COPY app/server/package.json ./app/server/package.json
COPY app/shared/package.json ./app/shared/package.json
RUN --mount=type=cache,target=/root/.bun/install/cache bun install --production --frozen-lockfile --ignore-scripts

FROM base AS app
ENV NODE_ENV=production
ENV DB_URL=file:/app/data/study-planner.db
ENV BASE_URL=http://localhost:3000
ENV BETTER_AUTH_URL=http://localhost:3000
COPY --from=production-dependencies /app/node_modules ./node_modules
COPY --from=production-dependencies /app/app/client/node_modules ./app/client/node_modules
COPY --from=production-dependencies /app/app/server/node_modules ./app/server/node_modules
COPY --from=client-builder /app/app/client/.next ./app/client/.next
COPY --from=client-builder /app/app/client/public ./app/client/public
COPY --from=client-builder /app/app/client/package.json ./app/client/package.json
COPY --from=client-builder /app/app/client/next.config.ts ./app/client/next.config.ts
COPY --from=client-builder /app/app/client/tsconfig.json ./app/client/tsconfig.json
COPY --from=client-builder /app/app/client/src/config ./app/client/src/config
COPY --from=builder /app/app/server/dist ./app/server/dist
COPY --from=builder /app/app/server/package.json ./app/server/package.json
COPY --from=builder /app/app/server/prisma.config.ts ./app/server/prisma.config.ts
COPY --from=builder /app/app/server/tsconfig.json ./app/server/tsconfig.json
COPY --from=builder /app/app/server/prisma/schema.prisma ./app/server/prisma/schema.prisma
COPY --from=builder /app/app/server/prisma/migrations ./app/server/prisma/migrations
COPY --from=builder /app/app/server/src/config ./app/server/src/config
COPY --from=builder /app/app/shared ./app/shared
COPY --from=builder /app/package.json ./package.json
COPY docker-entrypoint.sh ./docker-entrypoint.sh
VOLUME ["/app/data"]
EXPOSE 3000
EXPOSE 8000
CMD ["bash", "/app/docker-entrypoint.sh"]
