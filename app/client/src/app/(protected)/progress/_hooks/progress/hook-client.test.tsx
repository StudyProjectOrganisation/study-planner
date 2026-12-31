import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { QueryProvider } from "@/lib/query-provider";
import { getProgress } from "./hook";
import { useProgress } from "./hook-client";

vi.mock("./hook", () => ({
	getProgress: vi.fn(),
}));

const mockedGetProgress = vi.mocked(getProgress);

function wrapper({ children }: { children: ReactNode }) {
	return <QueryProvider>{children}</QueryProvider>;
}

describe("useProgress", () => {
	beforeEach(() => {
		mockedGetProgress.mockReset();
	});

	it("exposes the progress from getProgress", async () => {
		mockedGetProgress.mockResolvedValue({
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
			courses: [],
			recentCompleted: [],
			overdueTopics: [],
		});

		const { result } = renderHook(() => useProgress(), { wrapper });

		await waitFor(() => expect(result.current.isSuccess).toBe(true));
		expect(result.current.data?.percent).toBe(100);
		expect(mockedGetProgress).toHaveBeenCalledTimes(1);
	});
});
