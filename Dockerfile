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

FROM base AS ai-python
RUN apt-get update \
	&& apt-get install -y --no-install-recommends python3 python3-venv curl zstd \
	&& rm -rf /var/lib/apt/lists/*
COPY requirements.txt ./requirements.txt
# CPU-only torch first: KeyBERT pulls in torch, and the default PyPI wheel
# bundles CUDA libraries (several GB). The CPU wheel runs identical code.
RUN --mount=type=cache,target=/root/.cache/pip python3 -m venv /opt/ai-venv \
	&& /opt/ai-venv/bin/pip install --upgrade pip \
	&& /opt/ai-venv/bin/pip install --index-url https://download.pytorch.org/whl/cpu torch \
	&& /opt/ai-venv/bin/pip install -r requirements.txt
# Strip the CUDA Python packages (torch is already the CPU wheel, but
# langchain/keybert deps can still drag some in).
RUN python3 -c "import pathlib, shutil; [shutil.rmtree(p) for p in pathlib.Path('/opt/ai-venv').glob('lib/*/site-packages/nvidia*')] ; [shutil.rmtree(p, ignore_errors=True) for p in [pathlib.Path('/opt/ai-venv/lib/python3.13/site-packages/deepsparse'), pathlib.Path('/opt/ai-venv/lib/python3.13/site-packages/onnxruntime_gpu'), pathlib.Path('/opt/ai-venv/lib/python3.13/site-packages/bitsandbytes'), pathlib.Path('/opt/ai-venv/lib/python3.13/site-packages/compressed_tensors'), pathlib.Path('/opt/ai-venv/lib/python3.13/site-packages/vllm')]]"

# Pre-bake the Ollama server and every model the AI code uses, so end users
# only need Docker -- no host Ollama install, no model downloads at runtime.
# Keep the model pulls in their own stages and DO NOT combine them with the
# venv install above: BuildKit caches a layer only while every input to it
# is unchanged, so one combined stage meant any requirements.txt or
# Ollama-version change invalidated the multi-GB model downloads too.
# The pulls are additionally backed by per-model cache mounts, so even a
# cache miss reuses the blobs already on disk instead of re-downloading.
FROM base AS ai-ollama
ARG OLLAMA_VERSION=v0.16.3
RUN apt-get update \
	&& apt-get install -y --no-install-recommends curl zstd \
	&& rm -rf /var/lib/apt/lists/*
RUN curl -fsSL "https://github.com/ollama/ollama/releases/download/${OLLAMA_VERSION}/ollama-linux-amd64.tar.zst" \
		-o /tmp/ollama.tar.zst \
	&& mkdir -p /opt/ollama \
	&& tar --zstd -xvf /tmp/ollama.tar.zst -C /opt/ollama \
	&& rm /tmp/ollama.tar.zst \
	# Strip every GPU runtime this app will never use on a user's laptop:
	# CUDA, ROCm, MLX, Vulkan.
	&& rm -rf /opt/ollama/lib/ollama/cuda_v12 /opt/ollama/lib/ollama/cuda_v13 \
		/opt/ollama/lib/ollama/mlx_cuda_v13 /opt/ollama/lib/ollama/rocm_v7_1 \
		/opt/ollama/lib/ollama/vulkan

# One stage per model, each backed by its own cache mount (separate mounts
# so a stage's layer holds only its own model, not its siblings' blobs too).
# `ollama pull` checks the registry manifest but downloads nothing when the
# blob digests are already present, so a rebuild after a cache miss is cheap.
# Bump a tag here (and in app/ai) to change a model; only that stage re-pulls.
# Each stage also serves on its OWN port: stages build in parallel, and on
# host-networked builders they share one network namespace, so a shared
# port would make one stage's server answer another stage's pull (blobs
# landing in the wrong cache, then dying when that stage kills its server).
# Pulls retry a few times (flaky connections drop mid-download), and
# partial blobs are deleted before copying so a failed pull never ships.
FROM ai-ollama AS ai-model-llama
ARG OLLAMA_LLAMA_MODEL=llama3.2:latest
RUN --mount=type=cache,target=/root/.ollama/models,id=ollama-llama3.2,sharing=locked \
	(OLLAMA_HOST=127.0.0.1:11435 /opt/ollama/bin/ollama serve >/tmp/ollama-serve.log 2>&1 & echo $! > /tmp/ollama.pid) \
	&& for i in $(seq 1 30); do \
		curl -fs http://127.0.0.1:11435/api/version >/dev/null 2>&1 && break || sleep 1; \
	done \
	&& curl -fs http://127.0.0.1:11435/api/version >/dev/null \
	&& (ok=0; for attempt in 1 2 3; do \
		if OLLAMA_HOST=127.0.0.1:11435 /opt/ollama/bin/ollama pull "${OLLAMA_LLAMA_MODEL}"; then ok=1; break; fi; \
		sleep 5; \
	done; [ "$ok" = 1 ]) \
	&& (kill "$(cat /tmp/ollama.pid)" || true) \
	&& sleep 2 \
	&& rm -f /tmp/ollama-serve.log /tmp/ollama.pid \
	&& find /root/.ollama/models -name '*-partial' -delete \
	&& mkdir -p /usr/share/ollama/.ollama/models \
	&& cp -a /root/.ollama/models/. /usr/share/ollama/.ollama/models/

FROM ai-ollama AS ai-model-nomic
ARG OLLAMA_NOMIC_MODEL=nomic-embed-text:latest
RUN --mount=type=cache,target=/root/.ollama/models,id=ollama-nomic-embed-text,sharing=locked \
	(OLLAMA_HOST=127.0.0.1:11436 /opt/ollama/bin/ollama serve >/tmp/ollama-serve.log 2>&1 & echo $! > /tmp/ollama.pid) \
	&& for i in $(seq 1 30); do \
		curl -fs http://127.0.0.1:11436/api/version >/dev/null 2>&1 && break || sleep 1; \
	done \
	&& curl -fs http://127.0.0.1:11436/api/version >/dev/null \
	&& (ok=0; for attempt in 1 2 3; do \
		if OLLAMA_HOST=127.0.0.1:11436 /opt/ollama/bin/ollama pull "${OLLAMA_NOMIC_MODEL}"; then ok=1; break; fi; \
		sleep 5; \
	done; [ "$ok" = 1 ]) \
	&& (kill "$(cat /tmp/ollama.pid)" || true) \
	&& sleep 2 \
	&& rm -f /tmp/ollama-serve.log /tmp/ollama.pid \
	&& find /root/.ollama/models -name '*-partial' -delete \
	&& mkdir -p /usr/share/ollama/.ollama/models \
	&& cp -a /root/.ollama/models/. /usr/share/ollama/.ollama/models/

FROM ai-ollama AS ai-model-qwen
ARG OLLAMA_QWEN_MODEL=qwen2.5:1.5b
RUN --mount=type=cache,target=/root/.ollama/models,id=ollama-qwen2.5-1.5b,sharing=locked \
	(OLLAMA_HOST=127.0.0.1:11437 /opt/ollama/bin/ollama serve >/tmp/ollama-serve.log 2>&1 & echo $! > /tmp/ollama.pid) \
	&& for i in $(seq 1 30); do \
		curl -fs http://127.0.0.1:11437/api/version >/dev/null 2>&1 && break || sleep 1; \
	done \
	&& curl -fs http://127.0.0.1:11437/api/version >/dev/null \
	&& (ok=0; for attempt in 1 2 3; do \
		if OLLAMA_HOST=127.0.0.1:11437 /opt/ollama/bin/ollama pull "${OLLAMA_QWEN_MODEL}"; then ok=1; break; fi; \
		sleep 5; \
	done; [ "$ok" = 1 ]) \
	&& (kill "$(cat /tmp/ollama.pid)" || true) \
	&& sleep 2 \
	&& rm -f /tmp/ollama-serve.log /tmp/ollama.pid \
	&& find /root/.ollama/models -name '*-partial' -delete \
	&& mkdir -p /usr/share/ollama/.ollama/models \
	&& cp -a /root/.ollama/models/. /usr/share/ollama/.ollama/models/

FROM base AS app
ARG CLIENT_PORT=3000
ARG SERVER_PORT=8000
ARG AI_PORT=8001
ENV NODE_ENV=production
ENV AI_DIR=/app/app/ai
ENV PYTHONPATH=/app/app/ai
ENV PATH=/opt/ai-venv/bin:/opt/ollama/bin:$PATH
ENV OLLAMA_HOST=127.0.0.1:11434
ENV OLLAMA_MODELS=/usr/share/ollama/.ollama/models
# Planner AI service (app/ai/planner_service.py): docker-entrypoint.sh
# starts uvicorn on AI_PORT and the NestJS server calls it via AI_SERVICE_URL.
# Internal only — never published by Compose. Override AI_PORT at build or
# runtime if 8001 collides with something else in the container network.
ENV AI_PORT=${AI_PORT}
ENV AI_SERVICE_URL=http://127.0.0.1:${AI_PORT}
ENV CLIENT_PORT=${CLIENT_PORT}
ENV SERVER_PORT=${SERVER_PORT}
ENV DB_URL=file:/app/data/study-planner.db
ENV UPLOADS_DIR=/app/uploads
ENV BASE_URL=http://localhost:${CLIENT_PORT}
ENV BETTER_AUTH_URL=http://localhost:${CLIENT_PORT}
RUN apt-get update \
	&& apt-get install -y --no-install-recommends python3 zstd curl \
	&& rm -rf /var/lib/apt/lists/*
COPY --from=ai-python /opt/ai-venv /opt/ai-venv
COPY --from=ai-ollama /opt/ollama /opt/ollama
# Each model lives in its own stage (see ai-model-* above), so changing one
# model invalidates only that stage's layer — and its per-model cache mount
# means even that re-pull reuses blobs already downloaded.
COPY --from=ai-model-llama /usr/share/ollama/.ollama/models /usr/share/ollama/.ollama/models
COPY --from=ai-model-nomic /usr/share/ollama/.ollama/models /usr/share/ollama/.ollama/models
COPY --from=ai-model-qwen /usr/share/ollama/.ollama/models /usr/share/ollama/.ollama/models
RUN ln -sf /opt/ollama/bin/ollama /usr/local/bin/ollama
COPY app/ai ./app/ai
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
# The entrypoint starts Ollama + the Planner AI service (uvicorn on
# AI_PORT) alongside the API and web servers — nothing to run by hand.
HEALTHCHECK --interval=30s --timeout=5s --start-period=60s --retries=3 \
	CMD curl -fs "http://127.0.0.1:${AI_PORT}/health" >/dev/null 2>&1 \
		|| curl -fs "http://127.0.0.1:${SERVER_PORT}/api" >/dev/null 2>&1 \
		|| exit 1
CMD ["bash", "/app/docker-entrypoint.sh"]
