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
ARG NEXT_PUBLIC_API_URL=/api
ENV NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL}
COPY . .
RUN --mount=type=cache,target=/app/app/client/.next/cache bun --filter client build

FROM base AS production-dependencies
COPY package.json bun.lock ./
COPY app/client/package.json ./app/client/package.json
COPY app/server/package.json ./app/server/package.json
COPY app/shared/package.json ./app/shared/package.json
RUN --mount=type=cache,target=/root/.bun/install/cache bun install --production --frozen-lockfile --ignore-scripts

FROM base AS runner
ENV NODE_ENV=production
COPY --from=production-dependencies /app/node_modules ./node_modules
COPY --from=production-dependencies /app/app/client/node_modules ./app/client/node_modules
COPY --from=builder /app/app/client/.next ./app/client/.next
COPY --from=builder /app/app/client/public ./app/client/public
COPY --from=builder /app/app/client/package.json ./app/client/package.json
COPY --from=builder /app/app/client/next.config.ts ./app/client/next.config.ts
COPY --from=builder /app/app/client/tsconfig.json ./app/client/tsconfig.json
COPY --from=builder /app/app/client/src/config ./app/client/src/config
COPY --from=builder /app/app/shared ./app/shared
COPY --from=builder /app/package.json ./package.json
WORKDIR /app/app/client
EXPOSE 3000
CMD ["bun", "run", "start", "--", "--hostname", "0.0.0.0"]
