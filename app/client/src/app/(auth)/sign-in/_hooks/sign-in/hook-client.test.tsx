import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { QueryProvider } from "@/lib/query-provider";
import type { SignInValues } from "../../_schema/sign-in";
import { signInWithEmail, signInWithGoogle } from "./hook";
import { useGoogleSignIn, useSignIn } from "./hook-client";

vi.mock("./hook", () => ({
	signInWithEmail: vi.fn(),
	signInWithGoogle: vi.fn(),
}));

const mockedSignIn = vi.mocked(signInWithEmail);
const mockedGoogle = vi.mocked(signInWithGoogle);

const values: SignInValues = {
	email: "you@example.com",
	password: "hunter2-hunter2",
	rememberMe: false,
};

function wrapper({ children }: { children: ReactNode }) {
	return <QueryProvider>{children}</QueryProvider>;
}

describe("useSignIn", () => {
	it("delegates to signInWithEmail and exposes the result", async () => {
		mockedSignIn.mockResolvedValue({
			redirect: false,
			token: "token-123",
			url: null,
			user: {
				id: "1",
				name: "Ada",
				email: values.email,
				emailVerified: true,
				image: null,
				createdAt: "",
				updatedAt: "",
			},
		});
		const { result } = renderHook(() => useSignIn(), { wrapper });

		await act(async () => {
			const data = await result.current.mutateAsync(values);
			expect(data.token).toBe("token-123");
		});

		// TanStack Query passes a mutation context as the second argument.
		expect(mockedSignIn).toHaveBeenCalledWith(values, expect.anything());
	});
});

describe("useGoogleSignIn", () => {
	const originalLocation = window.location;

	afterEach(() => {
		Object.defineProperty(window, "location", {
			configurable: true,
			value: originalLocation,
		});
	});

	it("redirects to the authorize URL returned by signInWithGoogle", async () => {
		const authorizeUrl =
			"https://accounts.google.com/o/oauth2/v2/auth?provider=google";
		mockedGoogle.mockResolvedValue(authorizeUrl);
		const fakeLocation = { origin: "http://localhost:3000", href: "" };
		Object.defineProperty(window, "location", {
			configurable: true,
			value: fakeLocation,
		});
		const { result } = renderHook(() => useGoogleSignIn(), { wrapper });

		await act(async () => {
			await result.current.mutateAsync();
		});

		expect(mockedGoogle).toHaveBeenCalledWith(
			"http://localhost:3000/dashboard",
		);
		expect(fakeLocation.href).toBe(authorizeUrl);
	});
});
