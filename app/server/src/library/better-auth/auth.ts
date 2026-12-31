import { existsSync } from "node:fs";
import { resolve } from "node:path";
import type { OpenAPIObject } from "@nestjs/swagger";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { openAPI } from "better-auth/plugins";
import { appConfig, authConfig } from "@/config/config.js";
import { PrismaClient } from "../../../generated/prisma/client.js";

const envPath = resolve(process.cwd(), "../../.env");
if (existsSync(envPath)) {
	process.loadEnvFile(envPath);
}

const { dbUrl, googleId, googleSecret, clientPort } = appConfig();
const { secret, baseUrl } = authConfig();

const prisma = new PrismaClient({
	adapter: new PrismaLibSql({ url: dbUrl }),
});

export const auth = betterAuth({
	secret,
	baseURL: baseUrl,
	trustedOrigins: [`http://localhost:${clientPort}`],
	database: prismaAdapter(prisma, { provider: "sqlite" }),
	emailAndPassword: {
		enabled: true,
	},
	socialProviders: {
		google: {
			// biome-ignore lint/style/noNonNullAssertion: This is always gonna be fill
			clientId: googleId!,
			clientSecret: googleSecret,
		},
	},
	advanced: {
		database: {
			generateId: "uuid",
		},
	},
	plugins: [openAPI()],
});

export async function generateSwaggerAuthRoute(): Promise<
	Pick<OpenAPIObject, "paths" | "components" | "tags">
> {
	const authSchema = await (
		auth.api as unknown as {
			generateOpenAPISchema: () => Promise<Partial<OpenAPIObject>>;
		}
	).generateOpenAPISchema();

	const basePath = auth.options.basePath ?? "/api/auth";

	const paths = Object.fromEntries(
		Object.entries(authSchema.paths ?? {}).map(([path, methods]) => {
			const updatedMethods = Object.fromEntries(
				Object.entries(methods ?? {}).map(([method, operation]) => [
					method,
					{
						...operation,
						tags: operation.tags?.map((tag: string) =>
							tag.toLowerCase() === "default" ? "Auth" : tag,
						) ?? ["Auth"],
					},
				]),
			);
			return [`${basePath}${path}`, updatedMethods];
		}),
	) as OpenAPIObject["paths"];

	const tags = (authSchema.tags ?? []).map((tag) =>
		tag.name.toLowerCase() === "default" ? { ...tag, name: "Auth" } : tag,
	);

	return {
		paths,
		components: {
			schemas: authSchema.components?.schemas ?? {},
		},
		tags,
	};
}
