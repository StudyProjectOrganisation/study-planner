import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { QueryProvider } from "@/lib/query-provider";
import { SignInSection } from "./SignInSection";

const mocks = vi.hoisted(() => ({
	push: vi.fn(),
	refresh: vi.fn(),
	signInMutate: vi.fn(),
	googleMutate: vi.fn(),
	signInState: {
		isPending: false,
		isError: false,
		error: null as Error | null,
	},
	googlePending: false,
}));

vi.mock("next/navigation", () => ({
	useRouter: () => ({ push: mocks.push, refresh: mocks.refresh }),
}));

vi.mock("../_hooks/sign-in/hook-client", () => ({
	useSignIn: () => ({
		mutate: mocks.signInMutate,
		isPending: mocks.signInState.isPending,
		isError: mocks.signInState.isError,
		error: mocks.signInState.error,
	}),
	useGoogleSignIn: () => ({
		mutate: mocks.googleMutate,
		isPending: mocks.googlePending,
	}),
}));

function renderSection() {
	return render(
		<QueryProvider>
			<SignInSection />
		</QueryProvider>,
	);
}

describe("SignInSection", () => {
	beforeEach(() => {
		vi.clearAllMocks();
		mocks.signInState = { isPending: false, isError: false, error: null };
		mocks.googlePending = false;
		mocks.signInMutate.mockImplementation((_values, options) => {
			options?.onSuccess?.();
		});
	});

	it("renders the email/password form and social sign-in", () => {
		renderSection();

		expect(
			screen.getByRole("heading", { name: "Sign in to Study Planner" }),
		).toBeTruthy();
		expect(screen.getByLabelText(/e-mail/i)).toBeTruthy();
		expect(screen.getByLabelText(/^password$/i)).toBeTruthy();
		expect(screen.getByRole("button", { name: "Sign in" })).toBeTruthy();
		expect(
			screen.getByRole("button", { name: /continue with google/i }),
		).toBeTruthy();
		expect(
			screen
				.getByRole("link", { name: "Forgot password?" })
				.getAttribute("href"),
		).toBe("/forgot-password");
		expect(
			screen
				.getByRole("link", { name: "Create an account" })
				.getAttribute("href"),
		).toBe("/sign-up");
	});

	it("shows validation errors for an invalid email and empty password", async () => {
		renderSection();

		fireEvent.change(screen.getByLabelText(/e-mail/i), {
			target: { value: "not-an-email" },
		});
		fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

		await waitFor(() => {
			expect(screen.getByText("Enter a valid email address")).toBeTruthy();
			expect(screen.getByText("Enter your password")).toBeTruthy();
		});
		expect(mocks.signInMutate).not.toHaveBeenCalled();
	});

	it("submits valid values, then navigates home on success", async () => {
		renderSection();

		fireEvent.change(screen.getByLabelText(/e-mail/i), {
			target: { value: "you@example.com" },
		});
		fireEvent.change(screen.getByLabelText(/^password$/i), {
			target: { value: "hunter2-hunter2" },
		});
		fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

		await waitFor(() => {
			expect(mocks.signInMutate).toHaveBeenCalledWith(
				{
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

	it("toggles password visibility", () => {
		renderSection();

		const input = screen.getByLabelText(/^password$/i);
		expect(input.getAttribute("type")).toBe("password");

		fireEvent.click(screen.getByRole("button", { name: "Show password" }));
		expect(input.getAttribute("type")).toBe("text");

		fireEvent.click(screen.getByRole("button", { name: "Hide password" }));
		expect(input.getAttribute("type")).toBe("password");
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
		mocks.signInState = {
			isPending: false,
			isError: true,
			error: new Error("Invalid email or password. Please try again."),
		};
		renderSection();

		expect(screen.getByRole("alert").textContent).toContain(
			"Invalid email or password",
		);
	});

	it("starts Google sign-in when the social button is clicked", () => {
		renderSection();

		fireEvent.click(
			screen.getByRole("button", { name: /continue with google/i }),
		);

		expect(mocks.googleMutate).toHaveBeenCalledOnce();
	});

	it("disables the social button while Google sign-in is pending", () => {
		mocks.googlePending = true;
		renderSection();

		expect(
			screen.getByRole("button", { name: /continue with google/i }),
		).toHaveProperty("disabled", true);
	});
});
