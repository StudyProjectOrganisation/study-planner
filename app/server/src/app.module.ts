import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { appConfig } from "./config/config.js";
import { PinoModule } from "./library/pino/pino.module.js";
import { AppController } from "./module/app.controller.js";
import { AppService } from "./module/app.service.js";

@Module({
	imports: [
		ConfigModule.forRoot({ isGlobal: true, load: [appConfig] }),
		PinoModule,
	],
	controllers: [AppController],
	providers: [AppService],
})
export class AppModule {}
