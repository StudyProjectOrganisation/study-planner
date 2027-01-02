import { existsSync } from "node:fs";
import { resolve } from "node:path";
import type { NextConfig } from "next";

for (const name of [".env", ".env.example"]) {
	const envPath = resolve(process.cwd(), "../../", name);
	if (existsSync(envPath)) {
		process.loadEnvFile(envPath);
		break;
	}
}

function readEnv(name: string, stack: string[] = []): string | undefined {
	if (stack.includes(name)) {
		return undefined;
	}

	const value = process.env[name];
	if (!value) {
		return undefined;
	}

	return value.replace(
		/\$\{([A-Za-z0-9_]+)\}/g,
		(match: string, ref: string) => {
			return readEnv(ref, [...stack, name]) ?? match;
		},
	);
}

const serverPort = readEnv("SERVER_PORT") ?? "8000";
const clientPort = readEnv("CLIENT_PORT") ?? "3000";

// Browser calls same origin; rewrites() below proxy /api to the API server.
process.env.NEXT_PUBLIC_API_URL = readEnv("NEXT_PUBLIC_API_URL") ?? "/api";
process.env.CLIENT_PORT = clientPort;
process.env.SERVER_PORT = serverPort;

const nextConfig: NextConfig = {
	output: "standalone",
	transpilePackages: ["@study-planner/shared"],
	cacheComponents: true,
	partialPrefetching: true,
	reactCompiler: true,
	turbopack: {
		rules: {
			"*.css": {
				loaders: ["@tailwindcss/turbopack"],
				as: "*.css",
			},
		},
	},
	// The /api rewrite below proxies to NestJS, which waits up to 120s for
	// the local AI service (and uploads allow 25MB files) — both exceed the
	// 30s / 10MB proxy defaults, which would abort long planner requests
	// and truncate large uploads with a bare 500.
	experimental: {
		proxyTimeout: 180_000,
		proxyClientMaxBodySize: "25mb",
	},
	async rewrites() {
		return [
			{
				source: "/api/:path*",
				destination: `http://127.0.0.1:${serverPort}/api/:path*`,
			},
		];
	},
};

export default nextConfig;
