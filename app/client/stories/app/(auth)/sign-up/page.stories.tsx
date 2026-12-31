import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import Page from "../../../../src/app/(auth)/sign-up/page";
import { QueryProvider } from "../../../../src/lib/query-provider";

const meta = {
	title: "Pages/Sign-up",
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
			canvas.getByRole("heading", { name: "Create your account" }),
		).toBeVisible();
		await expect(canvas.getByLabelText(/^name$/i)).toBeVisible();
		await expect(canvas.getByLabelText(/e-mail/i)).toBeVisible();
		await expect(canvas.getByLabelText(/^password$/i)).toBeVisible();
		await expect(canvas.getByLabelText("Confirm password")).toBeVisible();
		await expect(
			canvas.getByRole("button", { name: "Create account" }),
		).toBeVisible();
		await expect(
			canvas.getByRole("button", { name: /continue with google/i }),
		).toBeVisible();
	},
};

export const ValidationErrors: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);

		await userEvent.type(canvas.getByLabelText(/e-mail/i), "not-an-email");
		await userEvent.type(canvas.getByLabelText(/^password$/i), "short");
		await userEvent.click(
			canvas.getByRole("button", { name: "Create account" }),
		);

		await waitFor(() => {
			expect(canvas.getByText("Enter your name")).toBeVisible();
			expect(canvas.getByText("Enter a valid email address")).toBeVisible();
			expect(canvas.getByText("Use at least 8 characters")).toBeVisible();
			expect(canvas.getByText("Confirm your password")).toBeVisible();
		});
	},
};

export const PasswordVisibilityAndRememberMe: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const passwordInput = canvas.getByLabelText(/^password$/i);
		const confirmPasswordInput = canvas.getByLabelText("Confirm password");

		await userEvent.type(passwordInput, "secret-password");
		await userEvent.type(confirmPasswordInput, "secret-password");
		await userEvent.click(
			canvas.getByRole("button", { name: "Show password" }),
		);
		await userEvent.click(
			canvas.getByRole("button", { name: "Show confirm password" }),
		);

		expect(passwordInput.getAttribute("type")).toBe("text");
		expect(confirmPasswordInput.getAttribute("type")).toBe("text");
		await expect(
			canvas.getByRole("button", { name: "Hide password" }),
		).toBeVisible();
		await expect(
			canvas.getByRole("button", { name: "Hide confirm password" }),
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
