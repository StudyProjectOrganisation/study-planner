import { Injectable, type OnModuleDestroy } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import { PrismaClient } from "../../../generated/prisma/client.js";

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleDestroy {
	constructor(config: ConfigService) {
		const { dbUrl, debug } = config.getOrThrow<{
			dbUrl: string;
			debug: boolean;
		}>("app");
		const adapter = new PrismaLibSql({ url: dbUrl });

		super({
			adapter,
			log: debug ? ["query", "info", "warn", "error"] : [],
		});
	}

	async onModuleDestroy() {
		await this.$disconnect();
	}
}
