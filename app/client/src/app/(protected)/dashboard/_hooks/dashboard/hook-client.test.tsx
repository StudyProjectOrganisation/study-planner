import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { QueryProvider } from "@/lib/query-provider";
import { getDashboardWeek } from "./hook";
import { useDashboardWeek } from "./hook-client";

vi.mock("./hook", () => ({
	getDashboardWeek: vi.fn(),
}));

const mockedGetDashboardWeek = vi.mocked(getDashboardWeek);

function wrapper({ children }: { children: ReactNode }) {
	return <QueryProvider>{children}</QueryProvider>;
}

describe("useDashboardWeek", () => {
	beforeEach(() => {
		mockedGetDashboardWeek.mockReset();
	});

	it("exposes the dashboard week from getDashboardWeek", async () => {
		mockedGetDashboardWeek.mockResolvedValue({
			weekStart: "2026-02-02",
			weekLabel: "Week 6",
			days: [{ date: "2026-02-02", blocks: [] }],
			topicGroups: [],
			focusBlocks: [],
		});

		const { result } = renderHook(() => useDashboardWeek("2026-02-04"), {
			wrapper,
		});

		await waitFor(() => expect(result.current.isSuccess).toBe(true));
		expect(result.current.data?.weekLabel).toBe("Week 6");
		expect(mockedGetDashboardWeek).toHaveBeenCalledTimes(1);
		expect(mockedGetDashboardWeek).toHaveBeenCalledWith("2026-02-04");
	});
});
