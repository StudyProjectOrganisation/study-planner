import { ConfigService } from "@nestjs/config";
import { NestFactory } from "@nestjs/core";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { cleanupOpenApiDoc } from "nestjs-zod";
import { AppModule } from "@/app.module.js";
import { StandardSchemaValidationPipe } from "@/library/nestjs-zod/nestjs-zod.js";
import { PinoLoggerService } from "@/library/pino/pino.service.js";
import { generateSwaggerAuthRoute } from "./library/better-auth/auth.js";

async function bootstrap() {
	const app = await NestFactory.create(AppModule, {
		bodyParser: false,
	});

	// App config
	app.setGlobalPrefix("api");
	app.enableShutdownHooks();

	// Logging
	app.useLogger(app.get(PinoLoggerService));

	// Zod validation pipeline
	app.useGlobalPipes(new StandardSchemaValidationPipe());

	const appConfig = app.get(ConfigService).getOrThrow<{ port: number }>("app");

	// Swagger
	const config = new DocumentBuilder()
		.setTitle("Study Planner API")
		.setDescription("Study Planner server API")
		.setVersion("1.0")
		.addCookieAuth("better-auth.session_token")
		.build();

	const document = cleanupOpenApiDoc(SwaggerModule.createDocument(app, config));
	const authSwagger = await generateSwaggerAuthRoute();

	document.paths = {
		...document.paths,
		...authSwagger.paths,
	};

	document.components = {
		...document.components,
		schemas: {
			...document.components?.schemas,
			...authSwagger.components?.schemas,
		},
	};

	document.tags = [...(document.tags ?? []), ...(authSwagger.tags ?? [])];

	SwaggerModule.setup("api/docs", app, document);

	await app.listen(appConfig.port);
}
await bootstrap();
