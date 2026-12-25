import { Global, Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { PinoLoggerService } from "@/library/pino/pino.service.js";

@Global()
@Module({
	imports: [ConfigModule],
	providers: [PinoLoggerService],
	exports: [PinoLoggerService],
})
export class PinoModule {}
