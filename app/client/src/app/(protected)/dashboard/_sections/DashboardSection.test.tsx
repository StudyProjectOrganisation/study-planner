import type { DashboardWeekResponse } from "@study-planner/shared/schema/dashboard";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { DashboardSection } from "./DashboardSection";

const mocks = vi.hoisted(() => ({
	data: null as DashboardWeekResponse | null,
	isPending: false,
	isError: false,
	refetch: vi.fn(),
}));

vi.mock("../_hooks/dashboard/hook-client", () => ({
	useDashboardWeek: () => ({
		data: mocks.data,
		isPending: mocks.isPending,
		isError: mocks.isError,
		refetch: mocks.refetch,
	}),
}));

const weekData: DashboardWeekResponse = {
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
					taskId: "44444444-4444-4444-8444-444444444444",
					subjectId: "33333333-3333-4333-8333-333333333333",
				},
				{
					id: "22222222-2222-4222-8222-222222222222",
					title: "Gradient descent",
					minutes: 45,
					subjectName: "Models & data",
					subjectColor: "#25e0b8",
					taskId: "55555555-5555-4555-8555-555555555555",
					subjectId: "66666666-6666-4666-8666-666666666666",
				},
			],
		},
		{ date: "2026-02-03", blocks: [] },
		{ date: "2026-02-04", blocks: [] },
		{ date: "2026-02-05", blocks: [] },
		{ date: "2026-02-06", blocks: [] },
	],
	topicGroups: [
		{
			id: "33333333-3333-4333-8333-333333333333",
			label: "Linear systems",
			color: "#2b9df4",
			topics: [
				{ id: "44444444-4444-4444-8444-444444444444", title: "Eigenvalues" },
				{
					id: "77777777-7777-4777-8777-777777777777",
					title: "Diagonalization",
				},
				{ id: "88888888-8888-4888-8888-888888888888", title: "PCA" },
			],
		},
	],
	focusBlocks: [
		{ id: "focus-1", kind: "focus", minutes: 45 },
		{ id: "break-1", kind: "break", minutes: 15 },
		{ id: "focus-2", kind: "focus", minutes: 45 },
	],
};

describe("DashboardSection", () => {
	beforeEach(() => {
		mocks.data = null;
		mocks.isPending = false;
		mocks.isError = false;
		mocks.refetch.mockReset();
	});

	it("renders the week board, topic groups and focus blocks from the data", () => {
		mocks.data = weekData;
		render(<DashboardSection />);

		expect(
			screen.getByRole("heading", { name: "Your week, balanced" }),
		).toBeTruthy();
		expect(screen.getByRole("button", { name: "Jump to date" })).toBeTruthy();
		expect(screen.getByText("Week 6")).toBeTruthy();
		expect(screen.getByText("Mon")).toBeTruthy();
		// Once as a Monday study block and once as a topic pill.
		expect(screen.getAllByText("Eigenvalues")).toHaveLength(2);
		expect(screen.getAllByText("45 min").length).toBeGreaterThan(0);
		expect(screen.getAllByText("No blocks planned")).toHaveLength(4);

		expect(
			screen.getByRole("heading", { name: "Related topics, grouped" }),
		).toBeTruthy();
		// Once as a Monday block's subject and once as a topic group label.
		expect(screen.getAllByText("Linear systems")).toHaveLength(2);
		expect(screen.getByText("Diagonalization")).toBeTruthy();
		expect(screen.getByText("PCA")).toBeTruthy();

		expect(
			screen.getByRole("heading", { name: "Focus blocks that fit" }),
		).toBeTruthy();
		expect(screen.getAllByText("45 min focus")).toHaveLength(2);
		expect(screen.getByText("15m break")).toBeTruthy();
	});

	it("links study blocks and topic groups to their topic and course details", () => {
		mocks.data = weekData;
		render(<DashboardSection />);

		// The Monday block title links to its topic; the subject label links to
		// its course. "Eigenvalues" also appears as a topic pill, so match the
		// link in the week board by href.
		const eigenvalueLinks = screen.getAllByRole("link", {
			name: "Eigenvalues",
		});
		expect(eigenvalueLinks).toHaveLength(2);
		expect(eigenvalueLinks.map((link) => link.getAttribute("href"))).toContain(
			"/topics/44444444-4444-4444-8444-444444444444",
		);
		expect(
			screen
				.getAllByRole("link", { name: "Linear systems" })
				.map((link) => link.getAttribute("href")),
		).toContain("/courses/33333333-3333-4333-8333-333333333333");
		expect(
			screen
				.getByRole("link", { name: "Gradient descent" })
				.getAttribute("href"),
		).toBe("/topics/55555555-5555-4555-8555-555555555555");
		expect(screen.getByRole("link", { name: "PCA" }).getAttribute("href")).toBe(
			"/topics/88888888-8888-4888-8888-888888888888",
		);
	});

	it("shows a loading status while the week is pending", () => {
		mocks.isPending = true;
		render(<DashboardSection />);

		expect(screen.getByRole("status").textContent).toContain(
			"Loading your week",
		);
		expect(
			screen.queryByRole("heading", { name: "Your week, balanced" }),
		).toBeNull();
	});

	it("shows an error alert and retries on click", () => {
		mocks.isError = true;
		mocks.data = null;
		render(<DashboardSection />);

		expect(screen.getByRole("alert").textContent).toContain(
			"Couldn’t load your week",
		);
		fireEvent.click(screen.getByRole("button", { name: "Try again" }));
		expect(mocks.refetch).toHaveBeenCalledTimes(1);
	});

	it("shows empty states when there is no data yet", () => {
		mocks.data = {
			weekStart: "2026-02-02",
			weekLabel: "Week 6",
			days: weekData.days.map((day) => ({ ...day, blocks: [] })),
			topicGroups: [],
			focusBlocks: [],
		};
		render(<DashboardSection />);

		expect(screen.getAllByText("No blocks planned")).toHaveLength(5);
		expect(screen.getByText(/No topics yet/)).toBeTruthy();
		expect(screen.getByText(/No focus blocks yet/)).toBeTruthy();
	});
});
