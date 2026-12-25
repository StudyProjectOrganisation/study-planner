import { Module } from "@nestjs/common";
import { BetterAuthModule } from "@/library/better-auth/better-auth.module.js";
import { PinoModule } from "@/library/pino/pino.module.js";
import { PrismaModule } from "@/library/prisma/prisma.module.js";

@Module({
	imports: [PinoModule, PrismaModule, BetterAuthModule],
	exports: [PinoModule, PrismaModule, BetterAuthModule],
})
export class LibraryModule {}
