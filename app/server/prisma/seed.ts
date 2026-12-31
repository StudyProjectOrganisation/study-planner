import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import { hashPassword } from "better-auth/crypto";
import { PrismaClient } from "../generated/prisma/client.js";

const envPath = resolve(import.meta.dirname, "../../../.env");
if (existsSync(envPath)) {
	process.loadEnvFile(envPath);
}

async function main() {
	if (process.env.NODE_ENV !== "development") {
		throw new Error(
			"The users seeder can only run in development (NODE_ENV=development).",
		);
	}

	const name = process.env.SEED_USER_NAME?.trim();
	const email = process.env.SEED_USER_EMAIL?.trim().toLowerCase();
	const password = process.env.SEED_USER_PASSWORD;

	if (!name || !email || !password) {
		throw new Error(
			"SEED_USER_NAME, SEED_USER_EMAIL and SEED_USER_PASSWORD must be set.",
		);
	}

	const prisma = new PrismaClient({
		adapter: new PrismaLibSql({
			url: process.env.DB_URL ?? "file:./prisma/dev.db",
		}),
	});

	try {
		const user = await prisma.user.upsert({
			where: { email },
			update: { name, emailVerified: true },
			create: { name, email, emailVerified: true },
		});

		const passwordHash = await hashPassword(password);
		const existingAccount = await prisma.account.findFirst({
			where: { userId: user.id, providerId: "credential" },
		});

		if (existingAccount) {
			await prisma.account.update({
				where: { id: existingAccount.id },
				data: { accountId: user.id, password: passwordHash },
			});
		} else {
			await prisma.account.create({
				data: {
					userId: user.id,
					providerId: "credential",
					accountId: user.id,
					password: passwordHash,
				},
			});
		}

		console.log(`Seeded development user ${email}`);
	} finally {
		await prisma.$disconnect();
	}
}

main().catch((error) => {
	console.error(error);
	process.exitCode = 1;
});
