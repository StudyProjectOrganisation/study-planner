import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { QueryProvider } from "@/lib/query-provider";
import { SignUpSection } from "./SignUpSection";

const mocks = vi.hoisted(() => ({
	push: vi.fn(),
	refresh: vi.fn(),
	signUpMutate: vi.fn(),
	googleMutate: vi.fn(),
	signUpState: {
		isPending: false,
		isError: false,
		error: null as Error | null,
	},
	googlePending: false,
}));

vi.mock("next/navigation", () => ({
	useRouter: () => ({ push: mocks.push, refresh: mocks.refresh }),
}));

vi.mock("../_hooks/sign-up/hook-client", () => ({
	useSignUp: () => ({
		mutate: mocks.signUpMutate,
		isPending: mocks.signUpState.isPending,
		isError: mocks.signUpState.isError,
		error: mocks.signUpState.error,
	}),
	useGoogleSignUp: () => ({
		mutate: mocks.googleMutate,
		isPending: mocks.googlePending,
	}),
}));

function renderSection() {
	return render(
		<QueryProvider>
			<SignUpSection />
		</QueryProvider>,
	);
}

function fillValidForm() {
	fireEvent.change(screen.getByLabelText(/^name$/i), {
		target: { value: "Ada Lovelace" },
	});
	fireEvent.change(screen.getByLabelText(/e-mail/i), {
		target: { value: "you@example.com" },
	});
	fireEvent.change(screen.getByLabelText(/^password$/i), {
		target: { value: "hunter2-hunter2" },
	});
	fireEvent.change(screen.getByLabelText("Confirm password"), {
		target: { value: "hunter2-hunter2" },
	});
}

describe("SignUpSection", () => {
	beforeEach(() => {
		vi.clearAllMocks();
		mocks.signUpState = { isPending: false, isError: false, error: null };
		mocks.googlePending = false;
		mocks.signUpMutate.mockImplementation((_values, options) => {
			options?.onSuccess?.();
		});
	});

	it("renders the name/email/password form and social sign-up", () => {
		renderSection();

		expect(
			screen.getByRole("heading", { name: "Create your account" }),
		).toBeTruthy();
		expect(screen.getByLabelText(/^name$/i)).toBeTruthy();
		expect(screen.getByLabelText(/e-mail/i)).toBeTruthy();
		expect(screen.getByLabelText(/^password$/i)).toBeTruthy();
		expect(screen.getByLabelText("Confirm password")).toBeTruthy();
		expect(screen.getByRole("button", { name: "Create account" })).toBeTruthy();
		expect(
			screen.getByRole("button", { name: /continue with google/i }),
		).toBeTruthy();
		expect(
			screen.getByRole("link", { name: "Sign in" }).getAttribute("href"),
		).toBe("/sign-in");
	});

	it("shows validation errors for empty fields and a short password", async () => {
		renderSection();

		fireEvent.change(screen.getByLabelText(/e-mail/i), {
			target: { value: "not-an-email" },
		});
		fireEvent.change(screen.getByLabelText(/^password$/i), {
			target: { value: "short" },
		});
		fireEvent.click(screen.getByRole("button", { name: "Create account" }));

		await waitFor(() => {
			expect(screen.getByText("Enter your name")).toBeTruthy();
			expect(screen.getByText("Enter a valid email address")).toBeTruthy();
			expect(screen.getByText("Use at least 8 characters")).toBeTruthy();
			expect(screen.getByText("Confirm your password")).toBeTruthy();
		});
		expect(mocks.signUpMutate).not.toHaveBeenCalled();
	});

	it("shows a mismatch error when the passwords differ", async () => {
		renderSection();
		fillValidForm();
		fireEvent.change(screen.getByLabelText("Confirm password"), {
			target: { value: "hunter2-hunter3" },
		});

		fireEvent.click(screen.getByRole("button", { name: "Create account" }));

		await waitFor(() => {
			expect(screen.getByText("Passwords do not match")).toBeTruthy();
		});
		expect(mocks.signUpMutate).not.toHaveBeenCalled();
	});

	it("submits valid values without confirmPassword, then navigates home on success", async () => {
		renderSection();
		fillValidForm();

		fireEvent.click(screen.getByRole("button", { name: "Create account" }));

		await waitFor(() => {
			expect(mocks.signUpMutate).toHaveBeenCalledWith(
				{
					name: "Ada Lovelace",
					email: "you@example.com",
					password: "hunter2-hunter2",
					rememberMe: false,
				},
				expect.anything(),
			);
			expect(mocks.push).toHaveBeenCalledWith("/dashboard");
			expect(mocks.refresh).toHaveBeenCalled();
		});
	});

	it("toggles password and confirm password visibility independently", () => {
		renderSection();

		const passwordInput = screen.getByLabelText(/^password$/i);
		const confirmInput = screen.getByLabelText("Confirm password");

		fireEvent.click(screen.getByRole("button", { name: "Show password" }));
		expect(passwordInput.getAttribute("type")).toBe("text");
		expect(confirmInput.getAttribute("type")).toBe("password");

		fireEvent.click(
			screen.getByRole("button", { name: "Show confirm password" }),
		);
		expect(confirmInput.getAttribute("type")).toBe("text");

		fireEvent.click(screen.getByRole("button", { name: "Hide password" }));
		expect(passwordInput.getAttribute("type")).toBe("password");
		fireEvent.click(
			screen.getByRole("button", { name: "Hide confirm password" }),
		);
		expect(confirmInput.getAttribute("type")).toBe("password");
	});

	it("checks Remember me", () => {
		renderSection();

		fireEvent.click(screen.getByText("Remember me"));

		const checked = screen
			.getAllByRole("checkbox")
			.some((checkbox) => checkbox.getAttribute("aria-checked") === "true");
		expect(checked).toBe(true);
	});

	it("shows the mutation error as an alert", () => {
		mocks.signUpState = {
			isPending: false,
			isError: true,
			error: new Error(
				"An account with this email already exists. Try signing in instead.",
			),
		};
		renderSection();

		expect(screen.getByRole("alert").textContent).toContain("already exists");
	});

	it("starts Google sign-up when the social button is clicked", () => {
		renderSection();

		fireEvent.click(
			screen.getByRole("button", { name: /continue with google/i }),
		);

		expect(mocks.googleMutate).toHaveBeenCalledOnce();
	});

	it("disables the social button while Google sign-up is pending", () => {
		mocks.googlePending = true;
		renderSection();

		expect(
			screen.getByRole("button", { name: /continue with google/i }),
		).toHaveProperty("disabled", true);
	});
});
