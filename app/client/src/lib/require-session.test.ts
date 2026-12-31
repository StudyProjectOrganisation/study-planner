import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { requireSession } from "./require-session";

vi.mock("next/headers", () => ({
	headers: vi.fn(),
}));

vi.mock("next/navigation", () => ({
	redirect: vi.fn((url: string) => {
		throw new Error(`NEXT_REDIRECT:${url}`);
	}),
}));

const headersMock = vi.mocked(headers);
const redirectMock = vi.mocked(redirect);
const fetchMock = vi.fn<typeof fetch>();

function mockCookieHeader(cookie: string | null) {
	headersMock.mockResolvedValue(
		new Headers(cookie ? { cookie } : undefined) as Awaited<
			ReturnType<typeof headers>
		>,
	);
}

const sessionPayload = {
	session: { id: "session-1", userId: "user-1" },
	user: { id: "user-1", email: "you@example.com" },
};

describe("requireSession", () => {
	beforeEach(() => {
		vi.stubGlobal("fetch", fetchMock);
		fetchMock.mockReset();
		redirectMock.mockClear();
		delete process.env.SERVER_PORT;
	});

	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it("redirects to /sign-in without calling NestJS when there is no cookie", async () => {
		mockCookieHeader(null);

		await expect(requireSession()).rejects.toThrow("NEXT_REDIRECT:/sign-in");
		expect(redirectMock).toHaveBeenCalledWith("/sign-in");
		expect(fetchMock).not.toHaveBeenCalled();
	});

	it("forwards the cookie to the NestJS get-session endpoint and returns the session", async () => {
		mockCookieHeader("better-auth.session_token=abc123");
		fetchMock.mockResolvedValue({
			ok: true,
			json: async () => sessionPayload,
		} as Response);

		await expect(requireSession()).resolves.toEqual(sessionPayload);
		expect(fetchMock).toHaveBeenCalledWith(
			"http://127.0.0.1:8000/api/auth/get-session",
			{
				headers: { cookie: "better-auth.session_token=abc123" },
				cache: "no-store",
			},
		);
		expect(redirectMock).not.toHaveBeenCalled();
	});

	it("uses SERVER_PORT for the NestJS endpoint when set", async () => {
		process.env.SERVER_PORT = "9000";
		mockCookieHeader("better-auth.session_token=abc123");
		fetchMock.mockResolvedValue({
			ok: true,
			json: async () => sessionPayload,
		} as Response);

		await expect(requireSession()).resolves.toEqual(sessionPayload);
		expect(fetchMock).toHaveBeenCalledWith(
			expect.stringContaining("http://127.0.0.1:9000/"),
			expect.anything(),
		);
	});

	it("redirects to /sign-in when NestJS reports no session (forged/expired cookie)", async () => {
		mockCookieHeader("better-auth.session_token=forged");
		fetchMock.mockResolvedValue({
			ok: true,
			json: async () => null,
		} as Response);

		await expect(requireSession()).rejects.toThrow("NEXT_REDIRECT:/sign-in");
	});

	it("redirects to /sign-in when the session payload is incomplete", async () => {
		mockCookieHeader("better-auth.session_token=forged");
		fetchMock.mockResolvedValue({
			ok: true,
			json: async () => ({ session: null, user: null }),
		} as Response);

		await expect(requireSession()).rejects.toThrow("NEXT_REDIRECT:/sign-in");
	});

	it("redirects to /sign-in on a non-ok response from NestJS", async () => {
		mockCookieHeader("better-auth.session_token=abc123");
		fetchMock.mockResolvedValue({ ok: false } as Response);

		await expect(requireSession()).rejects.toThrow("NEXT_REDIRECT:/sign-in");
	});

	it("redirects to /sign-in when NestJS is unreachable", async () => {
		mockCookieHeader("better-auth.session_token=abc123");
		fetchMock.mockRejectedValue(new Error("ECONNREFUSED"));

		await expect(requireSession()).rejects.toThrow("NEXT_REDIRECT:/sign-in");
	});
});
