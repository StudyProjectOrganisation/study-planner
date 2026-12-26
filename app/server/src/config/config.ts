import { registerAs } from "@nestjs/config";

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
	const port = Number(readEnv("PORT") ?? 8000);

	return {
		// App config
		nodeEnv: readEnv("NODE_ENV") ?? "development",
		port,
		debug: readEnv("DEBUG") === "true",
		baseUrl: readEnv("BASE_URL") ?? `http://localhost:${port}`,

		// Database
		dbUrl: readEnv("DB_URL"),
		db: {
			port: Number(readEnv("DB_PORT") ?? 5432),
			host: readEnv("DB_HOST") ?? "localhost",
			name: readEnv("DB_NAME") ?? "study_planner",
			user: readEnv("DB_USER"),
			password: readEnv("DB_PASSWORD"),
		},

		// Google
		googleId: readEnv("GOOGLE_ID"),
		googleSecret: readEnv("GOOGLE_SECRET"),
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
