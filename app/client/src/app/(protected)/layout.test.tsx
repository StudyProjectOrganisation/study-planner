import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { requireSession } from "@/lib/require-session";
import ProtectedLayout from "./layout";

vi.mock("@/lib/require-session", () => ({
	requireSession: vi.fn(),
}));

const requireSessionMock = vi.mocked(requireSession);

describe("ProtectedLayout", () => {
	beforeEach(() => {
		requireSessionMock.mockReset();
	});

	it("renders children when the session is valid", async () => {
		requireSessionMock.mockResolvedValue({
			session: { id: "session-1", userId: "user-1" },
			user: { id: "user-1", email: "you@example.com" },
		});

		const ui = await ProtectedLayout({ children: <p>Protected content</p> });
		render(ui);

		expect(requireSessionMock).toHaveBeenCalledTimes(1);
		expect(screen.getByText("Protected content")).toBeTruthy();
	});

	it("propagates the /sign-in redirect when there is no valid session", async () => {
		requireSessionMock.mockRejectedValue(new Error("NEXT_REDIRECT:/sign-in"));

		await expect(
			ProtectedLayout({ children: <p>Protected content</p> }),
		).rejects.toThrow("NEXT_REDIRECT:/sign-in");
	});
});
