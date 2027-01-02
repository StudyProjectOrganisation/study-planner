import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "./AppSidebar";

const mocks = vi.hoisted(() => ({ pathname: "/dashboard" }));

vi.mock("next/navigation", () => ({
	usePathname: () => mocks.pathname,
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

function renderSidebar() {
	return render(
		<SidebarProvider>
			<AppSidebar />
		</SidebarProvider>,
	);
}

describe("AppSidebar", () => {
	afterEach(() => {
		vi.unstubAllGlobals();
		mocks.pathname = "/dashboard";
	});

	it("renders the Workspace group with links to each section", () => {
		mockViewport(1280);
		renderSidebar();

		expect(screen.getByText("Workspace")).toBeTruthy();
		for (const [label, href] of [
			["Plan", "/dashboard"],
			["Planner", "/planner"],
			["Courses", "/courses"],
			["Topics", "/topics"],
			["Progress", "/progress"],
		] as const) {
			expect(
				screen.getByRole("link", { name: label }).getAttribute("href"),
				label,
			).toBe(href);
		}
	});

	it("marks the current route as active", () => {
		mockViewport(1280);
		renderSidebar();

		const plan = screen.getByRole("link", { name: "Plan" });
		expect(plan.getAttribute("aria-current")).toBe("page");
		expect(plan.getAttribute("data-active")).toBe("");
		for (const label of ["Planner", "Courses", "Topics", "Progress"]) {
			const link = screen.getByRole("link", { name: label });
			expect(link.getAttribute("aria-current")).toBeNull();
			expect(link.getAttribute("data-active")).toBeNull();
		}
	});

	it("keeps a section active on nested routes", () => {
		mockViewport(1280);
		mocks.pathname = "/topics/abc-123";
		renderSidebar();

		expect(
			screen.getByRole("link", { name: "Topics" }).getAttribute("aria-current"),
		).toBe("page");
		expect(
			screen.getByRole("link", { name: "Plan" }).getAttribute("aria-current"),
		).toBeNull();
	});

	it("renders the This week footer card", () => {
		mockViewport(1280);
		renderSidebar();

		expect(screen.getByText("This week")).toBeTruthy();
		expect(screen.getByText("10 blocks across 5 days")).toBeTruthy();
	});
});
