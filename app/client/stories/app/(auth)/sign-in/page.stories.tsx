import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import Page from "../../../../src/app/(auth)/sign-in/page";
import { QueryProvider } from "../../../../src/lib/query-provider";

const meta = {
	title: "Pages/Sign-in",
	component: Page,
	parameters: {
		layout: "fullscreen",
		nextjs: {
			appDirectory: true,
		},
	},
	decorators: [
		(Story) => (
			<QueryProvider>
				<Story />
			</QueryProvider>
		),
	],
} satisfies Meta<typeof Page>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);

		await expect(
			canvas.getByRole("heading", { name: "Sign in to Study Planner" }),
		).toBeVisible();
		await expect(canvas.getByLabelText(/e-mail/i)).toBeVisible();
		await expect(canvas.getByLabelText(/^password$/i)).toBeVisible();
		await expect(canvas.getByRole("button", { name: "Sign in" })).toBeVisible();
		await expect(
			canvas.getByRole("button", { name: /continue with google/i }),
		).toBeVisible();
	},
};

export const ValidationErrors: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);

		await userEvent.type(canvas.getByLabelText(/e-mail/i), "not-an-email");
		await userEvent.click(canvas.getByRole("button", { name: "Sign in" }));

		await waitFor(() => {
			expect(canvas.getByText("Enter a valid email address")).toBeVisible();
			expect(canvas.getByText("Enter your password")).toBeVisible();
		});
	},
};

export const PasswordVisibilityAndRememberMe: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const passwordInput = canvas.getByLabelText(/^password$/i);

		await userEvent.type(passwordInput, "secret-password");
		await userEvent.click(
			canvas.getByRole("button", { name: "Show password" }),
		);

		expect(passwordInput.getAttribute("type")).toBe("text");
		await expect(
			canvas.getByRole("button", { name: "Hide password" }),
		).toBeVisible();

		await userEvent.click(canvas.getByText("Remember me"));
		await waitFor(() => {
			const checkboxes = canvas.getAllByRole("checkbox");
			expect(
				checkboxes.some(
					(checkbox) => checkbox.getAttribute("aria-checked") === "true",
				),
			).toBe(true);
		});
	},
};
