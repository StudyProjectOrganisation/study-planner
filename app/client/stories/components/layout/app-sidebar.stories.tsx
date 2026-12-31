import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { AppSidebar } from "../../../src/components/layout/AppSidebar";
import {
	SidebarInset,
	SidebarProvider,
	SidebarTrigger,
} from "../../../src/components/ui/sidebar";

// AppSidebar must render inside a SidebarProvider (see the protected
// layout), so the decorator recreates that shell: provider, sidebar, and
// an inset with the trigger that collapses it. The active route comes
// from the nextjs-vite navigation mock (meta sets the pathname, stories
// override it) — no router mock of our own.
const meta = {
	title: "Components/Layout/AppSidebar",
	component: AppSidebar,
	parameters: {
		layout: "fullscreen",
		nextjs: {
			appDirectory: true,
			navigation: {
				pathname: "/dashboard",
			},
		},
	},
	decorators: [
		(Story) => (
			<SidebarProvider>
				<Story />
				<SidebarInset>
					<header className="flex h-12 items-center border-b border-outline px-3">
						<SidebarTrigger />
					</header>
					<div className="p-6">
						<p className="text-sm text-on-surface-muted">Page content</p>
					</div>
				</SidebarInset>
			</SidebarProvider>
		),
	],
} satisfies Meta<typeof AppSidebar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);

		await expect(canvas.getByText("Workspace")).toBeVisible();
		for (const [label, href] of [
			["Plan", "/dashboard"],
			["Courses", "/courses"],
			["Topics", "/topics"],
			["Progress", "/progress"],
		] as const) {
			await expect(
				canvas.getByRole("link", { name: label }).getAttribute("href"),
			).toBe(href);
		}

		const plan = canvas.getByRole("link", { name: "Plan" });
		await expect(plan.getAttribute("aria-current")).toBe("page");
		await expect(plan.getAttribute("data-active")).toBe("");
		for (const label of ["Courses", "Topics", "Progress"]) {
			const link = canvas.getByRole("link", { name: label });
			await expect(link.getAttribute("aria-current")).toBeNull();
			await expect(link.getAttribute("data-active")).toBeNull();
		}

		await expect(canvas.getByText("This week")).toBeVisible();
		await expect(canvas.getByText("10 blocks across 5 days")).toBeVisible();

		// Collapsing via the trigger hides the footer card (icon mode).
		await userEvent.click(
			canvas.getByRole("button", { name: "Toggle Sidebar" }),
		);
		await waitFor(() => {
			expect(canvas.getByText("This week")).not.toBeVisible();
		});
	},
};

export const CoursesActive: Story = {
	parameters: {
		nextjs: {
			appDirectory: true,
			navigation: {
				pathname: "/courses",
			},
		},
	},
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);

		const courses = canvas.getByRole("link", { name: "Courses" });
		await expect(courses.getAttribute("aria-current")).toBe("page");
		await expect(courses.getAttribute("data-active")).toBe("");
		await expect(
			canvas.getByRole("link", { name: "Plan" }).getAttribute("aria-current"),
		).toBeNull();
	},
};

export const TopicsNestedActive: Story = {
	parameters: {
		nextjs: {
			appDirectory: true,
			navigation: {
				pathname: "/topics/graph-theory",
			},
		},
	},
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);

		const topics = canvas.getByRole("link", { name: "Topics" });
		await expect(topics.getAttribute("aria-current")).toBe("page");
		await expect(
			canvas.getByRole("link", { name: "Plan" }).getAttribute("aria-current"),
		).toBeNull();
		await expect(
			canvas
				.getByRole("link", { name: "Courses" })
				.getAttribute("aria-current"),
		).toBeNull();
	},
};
