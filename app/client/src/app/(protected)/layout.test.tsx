import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { requireSession } from "@/lib/require-session";
import ProtectedLayout from "./layout";

vi.mock("@/lib/require-session", () => ({
	requireSession: vi.fn(),
}));

vi.mock("next/navigation", () => ({
	usePathname: () => "/dashboard",
}));

// jsdom has no matchMedia; SidebarProvider (via useIsMobile) reads
// window.innerWidth against the 768px breakpoint instead.
function mockViewport(width: number) {
	Object.defineProperty(window, "innerWidth", {
		value: width,
		configurable: true,
		writable: true,
	});
	vi.stubGlobal(
		"matchMedia",
		vi.fn((query: string) => ({
			matches: width < 768,
			media: query,
			onchange: null,
			addEventListener: vi.fn(),
			removeEventListener: vi.fn(),
			dispatchEvent: vi.fn(() => false),
		})),
	);
}

const requireSessionMock = vi.mocked(requireSession);

describe("ProtectedLayout", () => {
	beforeEach(() => {
		requireSessionMock.mockReset();
		mockViewport(1280);
	});

	afterEach(() => {
		vi.unstubAllGlobals();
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

	it("renders the app sidebar and inset header alongside children", async () => {
		requireSessionMock.mockResolvedValue({
			session: { id: "session-1", userId: "user-1" },
			user: { id: "user-1", email: "you@example.com" },
		});

		const ui = await ProtectedLayout({ children: <p>Protected content</p> });
		render(ui);

		expect(screen.getByText("Workspace")).toBeTruthy();
		expect(
			screen.getByRole("link", { name: "Plan" }).getAttribute("href"),
		).toBe("/dashboard");
		expect(
			screen.getByRole("link", { name: "Plan" }).getAttribute("aria-current"),
		).toBe("page");
		expect(screen.getByRole("button", { name: "Toggle Sidebar" })).toBeTruthy();
		expect(screen.getByText("Protected content")).toBeTruthy();
	});

	it("propagates the /sign-in redirect when there is no valid session", async () => {
		requireSessionMock.mockRejectedValue(new Error("NEXT_REDIRECT:/sign-in"));

		await expect(
			ProtectedLayout({ children: <p>Protected content</p> }),
		).rejects.toThrow("NEXT_REDIRECT:/sign-in");
	});
});
