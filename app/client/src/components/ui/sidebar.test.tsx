import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
	Sidebar,
	SidebarContent,
	SidebarFooter,
	SidebarGroup,
	SidebarGroupLabel,
	SidebarHeader,
	SidebarInput,
	SidebarInset,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
	SidebarProvider,
	SidebarSeparator,
	SidebarTrigger,
	useSidebar,
} from "./sidebar";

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
			addListener: vi.fn(),
			removeListener: vi.fn(),
			dispatchEvent: vi.fn(() => false),
		})),
	);
}

function SidebarProbe() {
	const { state, openMobile } = useSidebar();
	return (
		<div>
			<span>state:{state}</span>
			<span>mobile-open:{String(openMobile)}</span>
		</div>
	);
}

function SampleSidebar({
	defaultOpen,
	side,
	variant,
	collapsible,
	onOpenChange,
	open,
}: {
	defaultOpen?: boolean;
	side?: "left" | "right";
	variant?: "sidebar" | "floating" | "inset";
	collapsible?: "offcanvas" | "icon" | "none";
	onOpenChange?: (open: boolean) => void;
	open?: boolean;
}) {
	return (
		<SidebarProvider
			defaultOpen={defaultOpen}
			onOpenChange={onOpenChange}
			open={open}
		>
			<Sidebar side={side} variant={variant} collapsible={collapsible}>
				<SidebarHeader>Study Planner</SidebarHeader>
				<SidebarContent>
					<SidebarGroup>
						<SidebarGroupLabel>Plans</SidebarGroupLabel>
						<SidebarMenu>
							<SidebarMenuItem>
								<SidebarMenuButton isActive>Home</SidebarMenuButton>
							</SidebarMenuItem>
							<SidebarMenuItem>
								<SidebarMenuButton>Calendar</SidebarMenuButton>
							</SidebarMenuItem>
						</SidebarMenu>
					</SidebarGroup>
				</SidebarContent>
				<SidebarSeparator />
				<SidebarInput placeholder="Search plans" aria-label="Search plans" />
				<SidebarFooter>Footer</SidebarFooter>
			</Sidebar>
			<SidebarInset>
				<SidebarTrigger />
				<p>Main content</p>
			</SidebarInset>
			<SidebarProbe />
		</SidebarProvider>
	);
}

describe("Sidebar", () => {
	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it("renders the desktop sidebar expanded by default", () => {
		mockViewport(1280);
		const { container } = render(<SampleSidebar />);

		const sidebar = container.querySelector("[data-slot='sidebar']");
		expect(sidebar?.getAttribute("data-state")).toBe("expanded");
		expect(screen.getByText("Home")).toBeTruthy();
		expect(screen.getByText("state:expanded")).toBeTruthy();

		const button = screen.getByRole("button", { name: "Home" });
		expect(button.getAttribute("data-active")).toBe("");
		expect(screen.getByLabelText("Search plans")).toBeTruthy();
		for (const slot of [
			"sidebar-wrapper",
			"sidebar-header",
			"sidebar-content",
			"sidebar-group",
			"sidebar-group-label",
			"sidebar-menu",
			"sidebar-menu-item",
			"sidebar-separator",
			"sidebar-input",
			"sidebar-footer",
			"sidebar-inset",
		]) {
			expect(
				container.querySelector(`[data-slot='${slot}']`),
				slot,
			).not.toBeNull();
		}
	});

	it("starts collapsed when defaultOpen is false", () => {
		mockViewport(1280);
		render(<SampleSidebar defaultOpen={false} />);

		expect(screen.getByText("state:collapsed")).toBeTruthy();
	});

	it("toggles between expanded and collapsed from the trigger", () => {
		mockViewport(1280);
		render(<SampleSidebar />);

		fireEvent.click(screen.getByRole("button", { name: "Toggle Sidebar" }));
		expect(screen.getByText("state:collapsed")).toBeTruthy();
		expect(document.cookie).toContain("sidebar_state=false");

		fireEvent.click(screen.getByRole("button", { name: "Toggle Sidebar" }));
		expect(screen.getByText("state:expanded")).toBeTruthy();
		expect(document.cookie).toContain("sidebar_state=true");
	});

	it("exposes the sidebar state and controlled element on the trigger", () => {
		mockViewport(1280);
		const { container } = render(<SampleSidebar />);

		const trigger = screen.getByRole("button", { name: "Toggle Sidebar" });
		const containerId = container
			.querySelector("[data-slot='sidebar-container']")
			?.getAttribute("id");

		expect(containerId).toBeTruthy();
		expect(trigger.getAttribute("aria-controls")).toBe(containerId);
		expect(trigger.getAttribute("aria-expanded")).toBe("true");

		fireEvent.click(trigger);
		expect(trigger.getAttribute("aria-expanded")).toBe("false");
	});

	it("toggles with the Ctrl+B keyboard shortcut", () => {
		mockViewport(1280);
		render(<SampleSidebar />);

		fireEvent.keyDown(window, { key: "b", ctrlKey: true });
		expect(screen.getByText("state:collapsed")).toBeTruthy();
	});

	it("reports controlled open changes through onOpenChange", () => {
		mockViewport(1280);
		const onOpenChange = vi.fn();
		render(<SampleSidebar open onOpenChange={onOpenChange} />);

		fireEvent.click(screen.getByRole("button", { name: "Toggle Sidebar" }));

		expect(onOpenChange).toHaveBeenCalledWith(false);
		// Controlled by the prop, so the rendered state does not change.
		expect(screen.getByText("state:expanded")).toBeTruthy();
	});

	it("applies side and variant to the desktop sidebar", () => {
		mockViewport(1280);
		const { container } = render(
			<SampleSidebar side="right" variant="floating" />,
		);

		const sidebar = container.querySelector("[data-slot='sidebar']");
		expect(sidebar?.getAttribute("data-side")).toBe("right");
		expect(sidebar?.getAttribute("data-variant")).toBe("floating");
	});

	it("renders a plain, non-collapsible sidebar when collapsible is none", () => {
		mockViewport(1280);
		const { container } = render(<SampleSidebar collapsible="none" />);

		const sidebar = container.querySelector("[data-slot='sidebar']");
		expect(sidebar?.getAttribute("data-state")).toBeNull();
		expect(
			container.querySelector("[data-slot='sidebar-container']"),
		).toBeNull();
		expect(screen.getByText("Home")).toBeTruthy();
	});

	it("shows the sidebar in a sheet on mobile viewports", () => {
		mockViewport(375);
		render(<SampleSidebar />);

		// Mobile sidebar starts closed inside its sheet.
		expect(screen.getByText("mobile-open:false")).toBeTruthy();
		expect(screen.queryByText("Home")).toBeNull();

		// Capture the trigger before opening: the sheet is a modal dialog,
		// so once open it inerts the background (including this button) and
		// role queries can no longer find it.
		const trigger = screen.getByRole("button", { name: "Toggle Sidebar" });

		fireEvent.click(trigger);

		expect(screen.getByText("mobile-open:true")).toBeTruthy();
		expect(screen.getByRole("dialog")).toBeTruthy();
		expect(screen.getByText("Home")).toBeTruthy();
		// The sheet keeps a visible close affordance on mobile.
		expect(screen.getByRole("button", { name: "Close" })).toBeTruthy();
		expect(trigger.getAttribute("aria-expanded")).toBe("true");
	});

	it("throws when useSidebar is used outside a SidebarProvider", () => {
		mockViewport(1280);
		const error = vi.spyOn(console, "error").mockImplementation(() => {});

		expect(() => render(<SidebarProbe />)).toThrow(
			"useSidebar must be used within a SidebarProvider.",
		);

		error.mockRestore();
	});
});
