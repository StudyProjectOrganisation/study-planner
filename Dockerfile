# syntax=docker/dockerfile:1.7
FROM oven/bun:1.4.0-debian AS base
WORKDIR /app

FROM base AS dependencies
COPY package.json bun.lock ./
COPY app/client/package.json ./app/client/package.json
COPY app/server/package.json ./app/server/package.json
COPY app/shared/package.json ./app/shared/package.json
RUN --mount=type=cache,target=/root/.bun/install/cache bun install --frozen-lockfile --ignore-scripts

FROM dependencies AS server-builder
COPY . .
RUN bun --filter server db:generate
RUN bun --filter server build

FROM dependencies AS client-builder
COPY . .
ARG NEXT_PUBLIC_API_URL=/api
ARG CLIENT_PORT=3000
ARG SERVER_PORT=8000
ENV NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL}
ENV CLIENT_PORT=${CLIENT_PORT}
ENV SERVER_PORT=${SERVER_PORT}
RUN --mount=type=cache,target=/app/app/client/.next/cache bun --filter client build

FROM base AS production-dependencies
COPY package.json bun.lock ./
COPY app/client/package.json ./app/client/package.json
COPY app/server/package.json ./app/server/package.json
COPY app/shared/package.json ./app/shared/package.json
RUN --mount=type=cache,target=/root/.bun/install/cache bun install --production --frozen-lockfile --ignore-scripts

FROM base AS app
ARG CLIENT_PORT=3000
ARG SERVER_PORT=8000
ENV NODE_ENV=production
ENV CLIENT_PORT=${CLIENT_PORT}
ENV SERVER_PORT=${SERVER_PORT}
ENV DB_URL=file:/app/data/study-planner.db
ENV UPLOADS_DIR=/app/uploads
ENV BASE_URL=http://localhost:${CLIENT_PORT}
ENV BETTER_AUTH_URL=http://localhost:${CLIENT_PORT}
COPY --from=production-dependencies /app/node_modules ./node_modules
COPY --from=production-dependencies /app/app/server/node_modules ./app/server/node_modules
COPY --from=client-builder /app/app/client/.next/standalone ./app/client/.next/standalone
COPY --from=client-builder /app/app/client/.next/static ./app/client/.next/standalone/app/client/.next/static
COPY --from=client-builder /app/app/client/public ./app/client/.next/standalone/app/client/public
COPY --from=server-builder /app/app/server/dist ./app/server/dist
COPY --from=server-builder /app/app/server/package.json ./app/server/package.json
COPY --from=server-builder /app/app/server/prisma.config.ts ./app/server/prisma.config.ts
COPY --from=server-builder /app/app/server/tsconfig.json ./app/server/tsconfig.json
COPY --from=server-builder /app/app/server/prisma/schema.prisma ./app/server/prisma/schema.prisma
COPY --from=server-builder /app/app/server/prisma/migrations ./app/server/prisma/migrations
COPY --from=server-builder /app/app/server/src/config ./app/server/src/config
COPY --from=server-builder /app/app/shared ./app/shared
COPY --from=server-builder /app/package.json ./package.json
COPY docker-entrypoint.sh ./docker-entrypoint.sh
VOLUME ["/app/data", "/app/uploads"]
EXPOSE ${CLIENT_PORT}
CMD ["bash", "/app/docker-entrypoint.sh"]
