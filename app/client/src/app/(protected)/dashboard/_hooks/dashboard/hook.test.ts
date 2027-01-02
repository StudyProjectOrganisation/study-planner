import { beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "@/library/axios";
import { getDashboardWeek } from "./hook";

vi.mock("@/library/axios", () => ({
	api: {
		get: vi.fn(),
	},
}));

const get = vi.mocked(api.get);

const validResponse = {
	weekStart: "2026-02-02",
	weekLabel: "Week 6",
	days: [
		{
			date: "2026-02-02",
			blocks: [
				{
					id: "11111111-1111-4111-8111-111111111111",
					title: "Eigenvalues",
					minutes: 45,
					subjectName: "Linear systems",
					subjectColor: "#2b9df4",
					taskId: "33333333-3333-4333-8333-333333333333",
					subjectId: "22222222-2222-4222-8222-222222222222",
				},
			],
		},
	],
	topicGroups: [
		{
			id: "22222222-2222-4222-8222-222222222222",
			label: "Linear systems",
			color: "#2b9df4",
			topics: [
				{ id: "33333333-3333-4333-8333-333333333333", title: "Eigenvalues" },
				{
					id: "44444444-4444-4444-8444-444444444444",
					title: "Diagonalization",
				},
			],
		},
	],
	focusBlocks: [{ id: "focus-1", kind: "focus", minutes: 45 }],
};

describe("getDashboardWeek", () => {
	beforeEach(() => {
		get.mockReset();
	});

	it("fetches the dashboard week endpoint with credentials", async () => {
		get.mockResolvedValue({ data: validResponse });

		const result = await getDashboardWeek();

		expect(get).toHaveBeenCalledWith("/dashboard/week", {
			withCredentials: true,
		});
		expect(result.weekLabel).toBe("Week 6");
		expect(result.days[0].blocks[0].title).toBe("Eigenvalues");
	});

	it("passes the date as a query param when one is given", async () => {
		get.mockResolvedValue({ data: validResponse });

		await getDashboardWeek("2026-02-04");

		expect(get).toHaveBeenCalledWith("/dashboard/week", {
			withCredentials: true,
			params: { date: "2026-02-04" },
		});
	});

	it("throws a friendly error when the response does not match the schema", async () => {
		get.mockResolvedValue({ data: { weekLabel: 6 } });

		await expect(getDashboardWeek()).rejects.toThrow(
			"Could not load your week. Please try again.",
		);
	});
});
