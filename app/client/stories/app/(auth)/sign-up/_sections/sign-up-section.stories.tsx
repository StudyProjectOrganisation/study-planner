import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { SignUpSection } from "../../../../../src/app/(auth)/sign-up/_sections/SignUpSection";
import { QueryProvider } from "../../../../../src/lib/query-provider";

const meta = {
	title: "Pages/Sign-up/Sections/SignUpSection",
	component: SignUpSection,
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
} satisfies Meta<typeof SignUpSection>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(
			canvas.getByRole("heading", { name: "Create your account" }),
		).toBeVisible();
		await expect(canvas.getByLabelText(/e-mail/i)).toBeVisible();
		await expect(
			canvas.getByRole("button", { name: "Create account" }),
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

export const PasswordMismatch: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);

		await userEvent.type(canvas.getByLabelText(/^name$/i), "Ada Lovelace");
		await userEvent.type(canvas.getByLabelText(/e-mail/i), "you@example.com");
		await userEvent.type(
			canvas.getByLabelText(/^password$/i),
			"secret-password",
		);
		await userEvent.type(
			canvas.getByLabelText("Confirm password"),
			"other-password",
		);
		await userEvent.click(
			canvas.getByRole("button", { name: "Create account" }),
		);

		await waitFor(() => {
			expect(canvas.getByText("Passwords do not match")).toBeVisible();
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
