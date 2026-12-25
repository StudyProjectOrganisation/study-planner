import { Module } from "@nestjs/common";
import { PinoModule } from "@/library/pino/pino.module.js";
import { PrismaModule } from "@/library/prisma/prisma.module.js";

@Module({
	imports: [PinoModule, PrismaModule],
	exports: [PinoModule, PrismaModule],
})
export class LibraryModule {}
