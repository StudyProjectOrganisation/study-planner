import { beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "@/library/axios";
import { getPlannerStatus, sendPlannerMessage, uploadPlannerPdf } from "./hook";

vi.mock("@/library/axios", () => ({
	api: {
		get: vi.fn(),
		post: vi.fn(),
	},
}));

const get = vi.mocked(api.get);
const post = vi.mocked(api.post);

const validReply = {
	reply: "I found 2 topics.",
	mode: "exam-plan",
	plan: {
		title: "Linear Algebra",
		totalMinutes: 105,
		blocks: [
			{
				id: "focus-1",
				kind: "focus",
				minutes: 105,
				topics: [{ title: "Eigenvalues", minutes: 45 }],
			},
		],
	},
	subjectId: null,
	topicsCreated: 0,
	uploadId: null,
};

describe("sendPlannerMessage", () => {
	beforeEach(() => {
		get.mockReset();
		post.mockReset();
	});

	it("posts to the planner endpoint with credentials and parses the reply", async () => {
		post.mockResolvedValue({ data: validReply });

		const result = await sendPlannerMessage({
			message: "Linear Algebra: eigenvalues",
			mode: "exam-plan",
		});

		expect(post).toHaveBeenCalledWith(
			"/planner/messages",
			{ message: "Linear Algebra: eigenvalues", mode: "exam-plan" },
			expect.objectContaining({ withCredentials: true }),
		);
		expect(result.plan?.title).toBe("Linear Algebra");
	});

	it("throws a friendly error when the response does not match the schema", async () => {
		post.mockResolvedValue({ data: { reply: 6 } });

		await expect(
			sendPlannerMessage({ message: "Hi", mode: "qa" }),
		).rejects.toThrow(
			"Could not get a reply from the planner. Please try again.",
		);
	});
});

describe("getPlannerStatus", () => {
	beforeEach(() => {
		get.mockReset();
		post.mockReset();
	});

	it("fetches the status endpoint and parses it", async () => {
		get.mockResolvedValue({ data: { ok: true, model: "llama3.2" } });

		const result = await getPlannerStatus();

		expect(get).toHaveBeenCalledWith("/planner/status", {
			withCredentials: true,
		});
		expect(result).toEqual({ ok: true, model: "llama3.2" });
	});
});

describe("uploadPlannerPdf", () => {
	beforeEach(() => {
		get.mockReset();
		post.mockReset();
	});

	it("posts the file as multipart and parses the upload", async () => {
		post.mockResolvedValue({
			data: {
				id: "11111111-1111-4111-8111-111111111111",
				userId: "22222222-2222-4222-8222-222222222222",
				originalName: "cells.pdf",
				fileName: "cells.pdf",
				mimeType: "application/pdf",
				size: 1024,
				createdAt: "2026-01-12T09:00:00.000Z",
				updatedAt: "2026-01-12T09:00:00.000Z",
			},
		});

		const file = new File(["%PDF"], "cells.pdf", {
			type: "application/pdf",
		});
		const result = await uploadPlannerPdf(file);

		expect(result.originalName).toBe("cells.pdf");
	});
});
