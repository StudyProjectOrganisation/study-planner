import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { appConfig, authConfig } from "@/config/config.js";
import { LibraryModule } from "@/library/library.module.js";
import { AppController } from "@/module/app.controller.js";
import { AppService } from "@/module/app.service.js";

@Module({
	imports: [
		ConfigModule.forRoot({
			isGlobal: true,
			load: [appConfig, authConfig],
		}),
		LibraryModule,
	],
	controllers: [AppController],
	providers: [AppService],
})
export class AppModule {}
