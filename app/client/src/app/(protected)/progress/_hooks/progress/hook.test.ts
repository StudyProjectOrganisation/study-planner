import { beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "@/library/axios";
import { getProgress } from "./hook";

vi.mock("@/library/axios", () => ({
	api: {
		get: vi.fn(),
	},
}));

const get = vi.mocked(api.get);

const validProgress = {
	hasCourses: true,
	totalTopics: 1,
	doneTopics: 1,
	inProgressTopics: 0,
	todoTopics: 0,
	percent: 100,
	doneEstimatedMinutes: 45,
	studiedMinutes: 0,
	plannedSessionMinutes: 60,
	sessionCount: 1,
	courses: [
		{
			id: "11111111-1111-4111-8111-111111111111",
			label: "Linear Algebra",
			color: "#2b9df4",
			totalTopics: 1,
			doneTopics: 1,
			inProgressTopics: 0,
			percent: 100,
			estimatedMinutes: 45,
			studiedMinutes: 0,
		},
	],
	recentCompleted: [
		{
			id: "33333333-3333-4333-8333-333333333333",
			title: "Eigenvalues",
			subjectName: "Linear Algebra",
			completedAt: "2026-01-20T09:00:00.000Z",
		},
	],
	overdueTopics: [],
};

describe("getProgress", () => {
	beforeEach(() => {
		get.mockReset();
	});

	it("fetches the progress endpoint with credentials and parses the response", async () => {
		get.mockResolvedValue({ data: validProgress });

		const result = await getProgress();

		expect(get).toHaveBeenCalledWith("/progress", {
			withCredentials: true,
		});
		expect(result.percent).toBe(100);
		expect(result.courses[0].label).toBe("Linear Algebra");
	});

	it("throws a friendly error when the response does not match the schema", async () => {
		get.mockResolvedValue({ data: [{ percent: "a lot" }] });

		await expect(getProgress()).rejects.toThrow(
			"Could not load your progress. Please try again.",
		);
	});
});
