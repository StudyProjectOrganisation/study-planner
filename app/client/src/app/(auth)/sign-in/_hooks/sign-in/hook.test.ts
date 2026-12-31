import { beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "@/library/axios";
import { signInWithEmail, signInWithGoogle } from "./hook";

vi.mock("@/library/axios", () => ({
	api: {
		post: vi.fn(),
	},
}));

const post = vi.mocked(api.post);

const validValues = {
	email: "you@example.com",
	password: "hunter2-hunter2",
	rememberMe: true,
};

describe("signInWithEmail", () => {
	beforeEach(() => {
		post.mockReset();
	});

	it("posts credentials to the sign-in/email endpoint with credentials", async () => {
		post.mockResolvedValue({
			data: {
				redirect: false,
				token: "token-123",
				url: null,
				user: { id: "1", email: validValues.email },
			},
		});

		const result = await signInWithEmail(validValues);

		expect(post).toHaveBeenCalledWith("/auth/sign-in/email", validValues, {
			withCredentials: true,
		});
		expect(result.token).toBe("token-123");
	});

	it("maps an INVALID_EMAIL_OR_PASSWORD error to an invalid-credentials message", async () => {
		post.mockRejectedValue({
			isAxiosError: true,
			response: {
				status: 401,
				data: {
					code: "INVALID_EMAIL_OR_PASSWORD",
					message: "Invalid email or password",
				},
			},
		});

		await expect(signInWithEmail(validValues)).rejects.toThrow(
			"Invalid email or password. Please try again.",
		);
	});

	it("maps an EMAIL_NOT_VERIFIED error to a verify-email message", async () => {
		post.mockRejectedValue({
			isAxiosError: true,
			response: {
				status: 403,
				data: { code: "EMAIL_NOT_VERIFIED" },
			},
		});

		await expect(signInWithEmail(validValues)).rejects.toThrow(
			"Please verify your email before signing in. Check your inbox for the verification link.",
		);
	});

	it("falls back to a generic message for unexpected failures", async () => {
		post.mockRejectedValue(new Error("Network Error"));

		await expect(signInWithEmail(validValues)).rejects.toThrow(
			"Could not sign in right now. Please try again.",
		);
	});
});

describe("signInWithGoogle", () => {
	beforeEach(() => {
		post.mockReset();
	});

	it("posts to the sign-in/social endpoint and returns the authorize URL", async () => {
		const authorizeUrl =
			"https://accounts.google.com/o/oauth2/v2/auth?provider=google";
		post.mockResolvedValue({
			data: { redirect: true, url: authorizeUrl },
		});

		const result = await signInWithGoogle("http://localhost:3000/");

		expect(post).toHaveBeenCalledWith(
			"/auth/sign-in/social",
			{ provider: "google", callbackURL: "http://localhost:3000/" },
			{ withCredentials: true },
		);
		expect(result).toBe(authorizeUrl);
	});

	it("throws when the response has no authorize URL", async () => {
		post.mockResolvedValue({ data: { redirect: false } });

		await expect(signInWithGoogle("http://localhost:3000/")).rejects.toThrow(
			"Could not start Google sign-in. Please try again.",
		);
	});
});
