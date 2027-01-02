import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { registerAs } from "@nestjs/config";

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

	return value.replace(/\$\{([A-Za-z0-9_]+)\}/g, (match, ref: string) => {
		return readEnv(ref, [...stack, name]) ?? match;
	});
}

function getAppConfig() {
	const port = Number(readEnv("SERVER_PORT") ?? 8000);
	const clientPort = Number(readEnv("CLIENT_PORT") ?? 3000);
	const maxUploadFileSizeMb = Number(readEnv("UPLOAD_MAX_FILE_SIZE_MB") ?? 25);

	return {
		// App config
		nodeEnv: readEnv("NODE_ENV") ?? "development",
		port,
		clientPort,
		debug: readEnv("DEBUG") === "true",
		// Public origin is the Next.js server (it proxies /api to this API).
		baseUrl: readEnv("BASE_URL") ?? `http://localhost:${clientPort}`,

		// Database (SQLite)
		dbUrl: readEnv("DB_URL") ?? "file:./prisma/dev.db",

		// Uploads
		uploadsDir: resolve(readEnv("UPLOADS_DIR") ?? "uploads"),
		maxUploadFileSizeBytes:
			(Number.isFinite(maxUploadFileSizeMb) && maxUploadFileSizeMb > 0
				? maxUploadFileSizeMb
				: 25) *
			1024 *
			1024,

		// Google
		googleId: readEnv("GOOGLE_ID"),
		googleSecret: readEnv("GOOGLE_SECRET"),

		// Planner AI service (Python/Ollama bridge in app/ai/planner_service.py).
		// In Docker the entrypoint starts it on AI_PORT; locally run uvicorn there.
		aiPort: Number(readEnv("AI_PORT") ?? 8001),
		aiServiceUrl:
			readEnv("AI_SERVICE_URL") ??
			`http://127.0.0.1:${Number(readEnv("AI_PORT") ?? 8001)}`,
		aiModel: readEnv("AI_MODEL") ?? "llama3.2",
	};
}

export const appConfig = registerAs("app", getAppConfig);

export const authConfig = registerAs("auth", () => {
	const app = getAppConfig();

	return {
		secret: readEnv("BETTER_AUTH_SECRET"),
		baseUrl: readEnv("BETTER_AUTH_URL") ?? app.baseUrl,
	};
});
