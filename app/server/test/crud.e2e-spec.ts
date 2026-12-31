import type { INestApplication } from "@nestjs/common";
import { Test, type TestingModule } from "@nestjs/testing";
import request from "supertest";
import type { App } from "supertest/types.js";
import { AppModule } from "@/app.module.js";

describe("CRUD authentication (e2e)", () => {
	let app: INestApplication<App>;

	beforeEach(async () => {
		const moduleFixture: TestingModule = await Test.createTestingModule({
			imports: [AppModule],
		}).compile();

		app = moduleFixture.createNestApplication({ bodyParser: false });
		app.setGlobalPrefix("api");
		await app.init();
	});

	it.each([
		["post", "/api/subjects"],
		["get", "/api/subjects"],
		["get", "/api/subjects/11111111-1111-4111-8111-111111111111"],
		["patch", "/api/subjects/11111111-1111-4111-8111-111111111111"],
		["delete", "/api/subjects/11111111-1111-4111-8111-111111111111"],
		["post", "/api/tasks"],
		["get", "/api/tasks"],
		["post", "/api/study-sessions"],
		["get", "/api/study-sessions"],
		["post", "/api/uploads"],
	] as const)("requires authentication for %s %s", async (method, path) => {
		await request(app.getHttpServer())[method](path).expect(401);
	});

	afterEach(async () => {
		await app.close();
	});
});
