import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { resolve } from "node:path";

const rootDir = resolve(import.meta.dirname, "../../..");
for (const name of [".env", ".env.example"]) {
	const envPath = resolve(rootDir, name);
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

const command = process.argv[2] ?? "dev";
const clientPort = readEnv("CLIENT_PORT") ?? "3000";
const nextBin = resolve(rootDir, "app/client/node_modules/.bin/next");

const child = spawn(nextBin, [command, "--port", clientPort], {
	stdio: "inherit",
	env: process.env,
});

for (const signal of ["SIGINT", "SIGTERM"] as const) {
	process.on(signal, () => {
		child.kill(signal);
	});
}

child.on("exit", (code) => {
	process.exit(code ?? 1);
});
