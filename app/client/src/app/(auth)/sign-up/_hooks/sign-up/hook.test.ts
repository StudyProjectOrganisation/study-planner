import { beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "@/library/axios";
import { signUpWithEmail, signUpWithGoogle } from "./hook";

vi.mock("@/library/axios", () => ({
	api: {
		post: vi.fn(),
	},
}));

const post = vi.mocked(api.post);

const validValues = {
	name: "Ada Lovelace",
	email: "you@example.com",
	password: "hunter2-hunter2",
	rememberMe: true,
};

describe("signUpWithEmail", () => {
	beforeEach(() => {
		post.mockReset();
	});

	it("posts credentials to the sign-up/email endpoint with credentials", async () => {
		post.mockResolvedValue({
			data: {
				token: "token-123",
				user: { id: "1", email: validValues.email },
			},
		});

		const result = await signUpWithEmail(validValues);

		expect(post).toHaveBeenCalledWith("/auth/sign-up/email", validValues, {
			withCredentials: true,
		});
		expect(result.token).toBe("token-123");
	});

	it("maps a USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL error to an existing-account message", async () => {
		post.mockRejectedValue({
			isAxiosError: true,
			response: {
				status: 422,
				data: {
					code: "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL",
					message: "User already exists. Use another email.",
				},
			},
		});

		await expect(signUpWithEmail(validValues)).rejects.toThrow(
			"An account with this email already exists. Try signing in instead.",
		);
	});

	it("maps a PASSWORD_TOO_SHORT error to a minimum-length message", async () => {
		post.mockRejectedValue({
			isAxiosError: true,
			response: {
				status: 400,
				data: { code: "PASSWORD_TOO_SHORT" },
			},
		});

		await expect(signUpWithEmail(validValues)).rejects.toThrow(
			"Use at least 8 characters.",
		);
	});

	it("maps a 429 error to a rate-limit message", async () => {
		post.mockRejectedValue({
			isAxiosError: true,
			response: {
				status: 429,
				data: {},
			},
		});

		await expect(signUpWithEmail(validValues)).rejects.toThrow(
			"Too many sign-up attempts. Please wait a moment and try again.",
		);
	});

	it("falls back to a generic message for unexpected failures", async () => {
		post.mockRejectedValue(new Error("Network Error"));

		await expect(signUpWithEmail(validValues)).rejects.toThrow(
			"Could not create your account right now. Please try again.",
		);
	});
});

describe("signUpWithGoogle", () => {
	beforeEach(() => {
		post.mockReset();
	});

	it("posts to the sign-in/social endpoint and returns the authorize URL", async () => {
		const authorizeUrl =
			"https://accounts.google.com/o/oauth2/v2/auth?provider=google";
		post.mockResolvedValue({
			data: { redirect: true, url: authorizeUrl },
		});

		const result = await signUpWithGoogle("http://localhost:3000/");

		expect(post).toHaveBeenCalledWith(
			"/auth/sign-in/social",
			{ provider: "google", callbackURL: "http://localhost:3000/" },
			{ withCredentials: true },
		);
		expect(result).toBe(authorizeUrl);
	});

	it("throws when the response has no authorize URL", async () => {
		post.mockResolvedValue({ data: { redirect: false } });

		await expect(signUpWithGoogle("http://localhost:3000/")).rejects.toThrow(
			"Could not start Google sign-up. Please try again.",
		);
	});
});
