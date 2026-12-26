import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { PrismaPg } from "@prisma/adapter-pg";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { appConfig, authConfig } from "@/config/config.js";
import { PrismaClient } from "../../../generated/prisma/client.js";

const envPath = resolve(process.cwd(), ".env");
if (existsSync(envPath)) {
	process.loadEnvFile(envPath);
}

const { dbUrl } = appConfig();
const { secret, baseUrl } = authConfig();

const prisma = new PrismaClient({
	adapter: new PrismaPg({ connectionString: dbUrl ?? "" }),
});

export const auth = betterAuth({
	secret,
	baseURL: baseUrl,
	database: prismaAdapter(prisma, { provider: "postgresql" }),
	emailAndPassword: {
		enabled: true,
	},
});
