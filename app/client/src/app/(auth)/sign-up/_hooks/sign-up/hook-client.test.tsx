import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { QueryProvider } from "@/lib/query-provider";
import type { SignUpRequest } from "./hook";
import { signUpWithEmail, signUpWithGoogle } from "./hook";
import { useGoogleSignUp, useSignUp } from "./hook-client";

vi.mock("./hook", () => ({
	signUpWithEmail: vi.fn(),
	signUpWithGoogle: vi.fn(),
}));

const mockedSignUp = vi.mocked(signUpWithEmail);
const mockedGoogle = vi.mocked(signUpWithGoogle);

const values: SignUpRequest = {
	name: "Ada Lovelace",
	email: "you@example.com",
	password: "hunter2-hunter2",
	rememberMe: false,
};

function wrapper({ children }: { children: ReactNode }) {
	return <QueryProvider>{children}</QueryProvider>;
}

describe("useSignUp", () => {
	it("delegates to signUpWithEmail and exposes the result", async () => {
		mockedSignUp.mockResolvedValue({
			token: "token-123",
			user: {
				id: "1",
				name: values.name,
				email: values.email,
				emailVerified: true,
				image: null,
				createdAt: "",
				updatedAt: "",
			},
		});
		const { result } = renderHook(() => useSignUp(), { wrapper });

		await act(async () => {
			const data = await result.current.mutateAsync(values);
			expect(data.token).toBe("token-123");
		});

		// TanStack Query passes a mutation context as the second argument.
		expect(mockedSignUp).toHaveBeenCalledWith(values, expect.anything());
	});
});

describe("useGoogleSignUp", () => {
	const originalLocation = window.location;

	afterEach(() => {
		Object.defineProperty(window, "location", {
			configurable: true,
			value: originalLocation,
		});
	});

	it("redirects to the authorize URL returned by signUpWithGoogle", async () => {
		const authorizeUrl =
			"https://accounts.google.com/o/oauth2/v2/auth?provider=google";
		mockedGoogle.mockResolvedValue(authorizeUrl);
		const fakeLocation = { origin: "http://localhost:3000", href: "" };
		Object.defineProperty(window, "location", {
			configurable: true,
			value: fakeLocation,
		});
		const { result } = renderHook(() => useGoogleSignUp(), { wrapper });

		await act(async () => {
			await result.current.mutateAsync();
		});

		expect(mockedGoogle).toHaveBeenCalledWith(
			"http://localhost:3000/dashboard",
		);
		expect(fakeLocation.href).toBe(authorizeUrl);
	});
});
