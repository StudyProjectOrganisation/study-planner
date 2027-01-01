import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { config, proxy } from "./proxy";

function request(pathname: string, cookie?: string) {
	return new NextRequest(`http://localhost:3000${pathname}`, {
		headers: cookie ? { cookie } : undefined,
	});
}

const SESSION_COOKIE = "better-auth.session_token=abc123";

function expectRedirectTo(response: Response, location: string) {
	expect(response.status).toBe(307);
	expect(response.headers.get("location")).toBe(
		`http://localhost:3000${location}`,
	);
}

function expectPassThrough(response: Response) {
	expect(response.headers.get("location")).toBeNull();
}

describe("proxy", () => {
	it("redirects unauthenticated requests to protected routes to /sign-in", () => {
		expectRedirectTo(proxy(request("/dashboard")), "/sign-in");
		expectRedirectTo(proxy(request("/some/future-page")), "/sign-in");
	});

	it("redirects requests with an empty session cookie to /sign-in", () => {
		expectRedirectTo(
			proxy(request("/dashboard", "better-auth.session_token=")),
			"/sign-in",
		);
	});

	it("lets requests with a session cookie through to protected routes", () => {
		expectPassThrough(proxy(request("/dashboard", SESSION_COOKIE)));
	});

	it("lets unauthenticated requests through to public routes", () => {
		expectPassThrough(proxy(request("/")));
		expectPassThrough(proxy(request("/sign-in")));
		expectPassThrough(proxy(request("/sign-up")));
	});

	it("keeps authenticated users on the public home route", () => {
		expectPassThrough(proxy(request("/", SESSION_COOKIE)));
	});

	it("redirects authenticated users from auth pages to /dashboard", () => {
		expectRedirectTo(proxy(request("/sign-in", SESSION_COOKIE)), "/dashboard");
		expectRedirectTo(proxy(request("/sign-up", SESSION_COOKIE)), "/dashboard");
	});

	it("never gates API routes, Next.js assets or public files", () => {
		expectPassThrough(proxy(request("/api/auth/get-session")));
		expectPassThrough(proxy(request("/_next/static/chunk.js")));
		expectPassThrough(proxy(request("/auth-abstract-art.jpg")));
		expectPassThrough(proxy(request("/favicon.ico")));
	});

	it("only matches page routes, excluding api, static assets and metadata files", () => {
		expect(config.matcher).toEqual([
			"/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)",
		]);
	});
});
