import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import { hashPassword } from "better-auth/crypto";
import {
	type PriorityEnum,
	PrismaClient,
	type TaskStatus,
} from "../generated/prisma/client.js";

const envPath = resolve(import.meta.dirname, "../../../.env");
if (existsSync(envPath)) {
	process.loadEnvFile(envPath);
}

function startOfWeekUtc(date: Date): Date {
	const start = new Date(
		Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
	);
	// getUTCDay(): 0 = Sunday … 6 = Saturday. Shift back to Monday.
	const daysSinceMonday = (start.getUTCDay() + 6) % 7;
	start.setUTCDate(start.getUTCDate() - daysSinceMonday);
	return start;
}

function addDays(date: Date, days: number): Date {
	const result = new Date(date);
	result.setUTCDate(result.getUTCDate() + days);
	return result;
}

function atTime(date: Date, hour: number, minute = 0): Date {
	const result = new Date(date);
	result.setUTCHours(hour, minute, 0, 0);
	return result;
}

function daysFromNow(days: number, hour = 9, minute = 0): Date {
	return atTime(addDays(new Date(), days), hour, minute);
}

type SubjectSeed = {
	id: string;
	name: string;
	color: string;
};

type TaskSeed = {
	id: string;
	subjectId: string;
	title: string;
	description: string;
	dueAt: Date | null;
	priority: PriorityEnum;
	status: TaskStatus;
	estimatedMinutes: number;
	completedAt: Date | null;
};

type StudySessionSeed = {
	id: string;
	taskId: string;
	plannedStart: Date;
	plannedEnd: Date;
	actualStart: Date | null;
	actualEnd: Date | null;
	notes: string | null;
};

// Deterministic ids keep the seed idempotent: re-running it upserts the
// same subjects, tasks and sessions instead of creating duplicates.
function buildSeedData() {
	const monday = startOfWeekUtc(new Date());
	const lastMonday = addDays(monday, -7);
	const onWeekday = (base: Date, dayOffset: number, hour: number, minute = 0) =>
		atTime(addDays(base, dayOffset), hour, minute);

	const linearAlgebraId = "11111111-1111-4111-8111-111111111111";
	const databasesId = "22222222-2222-4222-8222-222222222222";
	const physicsId = "33333333-3333-4333-8333-333333333333";

	const eigenvaluesId = "44444444-4444-4444-8444-444444444444";
	const determinantsId = "55555555-5555-4555-8555-555555555555";
	const diagonalizationId = "66666666-6666-4666-8666-666666666666";
	const sqlJoinsId = "77777777-7777-4777-8777-777777777777";
	const normalFormsId = "88888888-8888-4888-8888-888888888888";
	const newtonsLawsId = "99999999-9999-4999-8999-999999999999";
	const thermodynamicsId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";

	const subjects: SubjectSeed[] = [
		{ id: linearAlgebraId, name: "Linear Algebra", color: "#2b9df4" },
		{ id: databasesId, name: "Databases", color: "#6d5cff" },
		{ id: physicsId, name: "Physics", color: "#ff7a18" },
	];

	const tasks: TaskSeed[] = [
		{
			id: eigenvaluesId,
			subjectId: linearAlgebraId,
			title: "Eigenvalues",
			description:
				"Characteristic polynomials and eigenvectors of 2x2 matrices.",
			dueAt: null,
			priority: "IMPORTANT",
			status: "DONE",
			estimatedMinutes: 45,
			completedAt: atTime(addDays(lastMonday, 1), 10, 30),
		},
		{
			id: determinantsId,
			subjectId: linearAlgebraId,
			title: "Determinants",
			description: "Cofactor expansion for 3x3 matrices and row operations.",
			dueAt: daysFromNow(-2, 17),
			priority: "URGENT",
			status: "TODO",
			estimatedMinutes: 30,
			completedAt: null,
		},
		{
			id: diagonalizationId,
			subjectId: linearAlgebraId,
			title: "Diagonalization",
			description:
				"Diagonalizable matrices, change of basis and the spectral theorem.",
			dueAt: daysFromNow(5, 17),
			priority: "MEDIUM",
			status: "TODO",
			estimatedMinutes: 60,
			completedAt: null,
		},
		{
			id: sqlJoinsId,
			subjectId: databasesId,
			title: "SQL joins",
			description:
				"INNER, LEFT and CROSS joins with multi-table practice queries.",
			dueAt: null,
			priority: "IMPORTANT",
			status: "DONE",
			estimatedMinutes: 60,
			completedAt: atTime(addDays(lastMonday, 2), 11),
		},
		{
			id: normalFormsId,
			subjectId: databasesId,
			title: "Normal forms",
			description: "1NF to 3NF, functional dependencies and decomposition.",
			dueAt: daysFromNow(7, 17),
			priority: "LOW",
			status: "TODO",
			estimatedMinutes: 45,
			completedAt: null,
		},
		{
			id: newtonsLawsId,
			subjectId: physicsId,
			title: "Newton's laws",
			description: "Free-body diagrams, inclined planes and friction.",
			dueAt: daysFromNow(2, 17),
			priority: "IMPORTANT",
			status: "IN_PROGRESS",
			estimatedMinutes: 45,
			completedAt: null,
		},
		{
			id: thermodynamicsId,
			subjectId: physicsId,
			title: "Thermodynamics",
			description: "First law, heat capacity and adiabatic processes.",
			dueAt: daysFromNow(10, 17),
			priority: "LOW",
			status: "TODO",
			estimatedMinutes: 75,
			completedAt: null,
		},
	];

	const studySessions: StudySessionSeed[] = [
		{
			id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
			taskId: eigenvaluesId,
			plannedStart: onWeekday(lastMonday, 1, 9),
			plannedEnd: onWeekday(lastMonday, 1, 10),
			actualStart: onWeekday(lastMonday, 1, 9),
			actualEnd: onWeekday(lastMonday, 1, 9, 45),
			notes: "Characteristic polynomial and 2x2 examples.",
		},
		{
			id: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
			taskId: sqlJoinsId,
			plannedStart: onWeekday(lastMonday, 2, 10),
			plannedEnd: onWeekday(lastMonday, 2, 11),
			actualStart: onWeekday(lastMonday, 2, 10, 5),
			actualEnd: onWeekday(lastMonday, 2, 10, 55),
			notes: "INNER vs LEFT JOIN practice queries.",
		},
		{
			id: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
			taskId: newtonsLawsId,
			plannedStart: onWeekday(monday, 0, 9),
			plannedEnd: onWeekday(monday, 0, 9, 45),
			actualStart: onWeekday(monday, 0, 9, 2),
			actualEnd: onWeekday(monday, 0, 9, 40),
			notes: "Reworked free-body diagrams for inclined planes.",
		},
		{
			id: "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee",
			taskId: determinantsId,
			plannedStart: onWeekday(monday, 1, 10),
			plannedEnd: onWeekday(monday, 1, 10, 30),
			actualStart: null,
			actualEnd: null,
			notes: null,
		},
		{
			id: "ffffffff-ffff-4fff-8fff-ffffffffffff",
			taskId: diagonalizationId,
			plannedStart: onWeekday(monday, 2, 9),
			plannedEnd: onWeekday(monday, 2, 10),
			actualStart: null,
			actualEnd: null,
			notes: "Spectral theorem statement and proof sketch.",
		},
		{
			id: "12121212-1212-4212-8212-121212121212",
			taskId: thermodynamicsId,
			plannedStart: onWeekday(monday, 4, 11),
			plannedEnd: onWeekday(monday, 4, 12, 15),
			actualStart: null,
			actualEnd: null,
			notes: null,
		},
	];

	return { subjects, tasks, studySessions };
}

async function main() {
	if (process.env.NODE_ENV !== "development") {
		throw new Error(
			"The users seeder can only run in development (NODE_ENV=development).",
		);
	}

	const name = process.env.SEED_USER_NAME?.trim();
	const email = process.env.SEED_USER_EMAIL?.trim().toLowerCase();
	const password = process.env.SEED_USER_PASSWORD;

	if (!name || !email || !password) {
		throw new Error(
			"SEED_USER_NAME, SEED_USER_EMAIL and SEED_USER_PASSWORD must be set.",
		);
	}

	const prisma = new PrismaClient({
		adapter: new PrismaLibSql({
			url: process.env.DB_URL ?? "file:./prisma/dev.db",
		}),
	});

	try {
		const user = await prisma.user.upsert({
			where: { email },
			update: { name, emailVerified: true },
			create: { name, email, emailVerified: true },
		});

		const passwordHash = await hashPassword(password);
		const existingAccount = await prisma.account.findFirst({
			where: { userId: user.id, providerId: "credential" },
		});

		if (existingAccount) {
			await prisma.account.update({
				where: { id: existingAccount.id },
				data: { accountId: user.id, password: passwordHash },
			});
		} else {
			await prisma.account.create({
				data: {
					userId: user.id,
					providerId: "credential",
					accountId: user.id,
					password: passwordHash,
				},
			});
		}

		const { subjects, tasks, studySessions } = buildSeedData();

		for (const subject of subjects) {
			await prisma.subject.upsert({
				where: { id: subject.id },
				update: {
					name: subject.name,
					color: subject.color,
					userId: user.id,
				},
				create: {
					id: subject.id,
					name: subject.name,
					color: subject.color,
					userId: user.id,
				},
			});
		}

		for (const task of tasks) {
			await prisma.task.upsert({
				where: { id: task.id },
				update: {
					subjectId: task.subjectId,
					title: task.title,
					description: task.description,
					dueAt: task.dueAt,
					priority: task.priority,
					status: task.status,
					estimatedMinutes: task.estimatedMinutes,
					completedAt: task.completedAt,
				},
				create: {
					id: task.id,
					subjectId: task.subjectId,
					title: task.title,
					description: task.description,
					dueAt: task.dueAt,
					priority: task.priority,
					status: task.status,
					estimatedMinutes: task.estimatedMinutes,
					completedAt: task.completedAt,
				},
			});
		}

		for (const studySession of studySessions) {
			await prisma.studySession.upsert({
				where: { id: studySession.id },
				update: {
					taskId: studySession.taskId,
					plannedStart: studySession.plannedStart,
					plannedEnd: studySession.plannedEnd,
					actualStart: studySession.actualStart,
					actualEnd: studySession.actualEnd,
					notes: studySession.notes,
				},
				create: {
					id: studySession.id,
					taskId: studySession.taskId,
					plannedStart: studySession.plannedStart,
					plannedEnd: studySession.plannedEnd,
					actualStart: studySession.actualStart,
					actualEnd: studySession.actualEnd,
					notes: studySession.notes,
				},
			});
		}

		console.log(
			`Seeded development user ${email} with ${subjects.length} subjects, ${tasks.length} tasks and ${studySessions.length} study sessions`,
		);
	} finally {
		await prisma.$disconnect();
	}
}

main().catch((error) => {
	console.error(error);
	process.exitCode = 1;
});
