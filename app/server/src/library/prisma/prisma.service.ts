import { Injectable, type OnModuleDestroy } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../../generated/prisma/client.js";

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleDestroy {
	constructor(config: ConfigService) {
		const { dbUrl, debug } = config.getOrThrow<{
			dbUrl: string;
			debug: boolean;
		}>("app");
		const adapter = new PrismaPg({ connectionString: dbUrl });

		super({
			adapter,
			log: debug ? ["query", "info", "warn", "error"] : [],
		});
	}

	async onModuleDestroy() {
		await this.$disconnect();
	}
}
