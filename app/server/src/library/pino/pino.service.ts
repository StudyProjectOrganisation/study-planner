import type { LoggerService } from "@nestjs/common";
import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import pino, { type Level, type Logger as PinoLogger } from "pino";

@Injectable()
export class PinoLoggerService implements LoggerService {
	private readonly logger: PinoLogger;

	constructor(config: ConfigService) {
		const app = config.getOrThrow<{
			nodeEnv: string;
			debug: boolean;
		}>("app");

		this.logger = pino({
			level: app.debug ? "debug" : "info",
			transport:
				app.nodeEnv === "production"
					? undefined
					: { target: "pino-pretty", options: { colorize: true } },
		});
	}

	log(message: unknown, ...optionalParams: unknown[]) {
		this.write("info", message, optionalParams);
	}

	error(message: unknown, ...optionalParams: unknown[]) {
		this.write("error", message, optionalParams);
	}

	warn(message: unknown, ...optionalParams: unknown[]) {
		this.write("warn", message, optionalParams);
	}

	debug(message: unknown, ...optionalParams: unknown[]) {
		this.write("debug", message, optionalParams);
	}

	verbose(message: unknown, ...optionalParams: unknown[]) {
		this.write("trace", message, optionalParams);
	}

	fatal(message: unknown, ...optionalParams: unknown[]) {
		this.write("fatal", message, optionalParams);
	}

	setLogLevels(
		levels: Array<"log" | "error" | "warn" | "debug" | "verbose" | "fatal">,
	) {
		const mappedLevels: Record<(typeof levels)[number], Level> = {
			log: "info",
			error: "error",
			warn: "warn",
			debug: "debug",
			verbose: "trace",
			fatal: "fatal",
		};
		this.logger.level = levels.length
			? levels
					.map((level) => mappedLevels[level])
					.sort((a, b) => pino.levels.values[a] - pino.levels.values[b])[0]
			: "silent";
	}

	private write(level: Level, message: unknown, optionalParams: unknown[]) {
		const context = optionalParams.at(-1);
		const bindings = {
			...(typeof context === "string" ? { context } : {}),
			...(message instanceof Error ? { err: message } : {}),
		};
		const text =
			message instanceof Error
				? message.message
				: typeof message === "string"
					? message
					: (JSON.stringify(message) ?? String(message));
		this.logger[level](bindings, text);
	}
}
