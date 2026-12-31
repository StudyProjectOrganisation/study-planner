import { getSessionCookie } from "better-auth/cookies";
import { type NextRequest, NextResponse } from "next/server";

// Public routes: reachable without a session. Everything else is protected
// (deny-by-default), so pages added later are covered without editing this file.
const PUBLIC_ROUTES = new Set(["/", "/sign-in", "/sign-up"]);
const AUTH_ROUTES = new Set(["/sign-in", "/sign-up"]);
const SIGN_IN_ROUTE = "/sign-in";
// Main authenticated page: sign-in/sign-up already redirect here after success.
const AUTHENTICATED_HOME_ROUTE = "/dashboard";

export function proxy(request: NextRequest) {
	const { pathname } = request.nextUrl;

	// API routes (proxied to NestJS by next.config rewrites) and internal
	// Next.js assets are never gated by page redirects. The matcher below
	// also excludes them; this keeps the function safe if called directly.
	if (pathname.startsWith("/api/") || pathname.startsWith("/_next/")) {
		return NextResponse.next();
	}

	// Public assets (files in public/, e.g. /auth-abstract-art.jpg) are
	// detected by their file extension and never gated.
	if (/\.[^/]+$/.test(pathname)) {
		return NextResponse.next();
	}

	// Optimistic check only: cookie existence, not validity. The server
	// config sets no custom cookiePrefix, so the default
	// `better-auth.session_token` lookup (including its `__Secure-`
	// variant) applies. Real validation happens server-side via
	// `requireSession()` (@/lib/require-session) on protected pages,
	// so a forged/expired cookie still cannot render those pages.
	const hasSessionCookie = Boolean(getSessionCookie(request));

	if (AUTH_ROUTES.has(pathname) && hasSessionCookie) {
		return NextResponse.redirect(
			new URL(AUTHENTICATED_HOME_ROUTE, request.url),
		);
	}

	if (!PUBLIC_ROUTES.has(pathname) && !hasSessionCookie) {
		return NextResponse.redirect(new URL(SIGN_IN_ROUTE, request.url));
	}

	return NextResponse.next();
}

// Only run on page routes that need protection (deny-by-default in the
// function above) plus the auth pages. Excludes API routes, Next.js static
// assets and image optimization, and metadata files such as favicon.ico.
export const config = {
	matcher: [
		"/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)",
	],
};
