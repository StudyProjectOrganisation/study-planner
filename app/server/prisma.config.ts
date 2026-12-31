import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { defineConfig } from "prisma/config";
import { appConfig } from "@/config/config.js";

const envPath = resolve(process.cwd(), "../../.env");
if (existsSync(envPath)) {
	process.loadEnvFile(envPath);
}

export default defineConfig({
	schema: "prisma/schema.prisma",
	migrations: {
		path: "prisma/migrations",
		seed: "bun prisma/seed.ts",
	},
	datasource: {
		url: appConfig().dbUrl,
	},
});
