import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";

export type VerifiedSession = {
	session: {
		id: string;
		userId: string;
		[key: string]: unknown;
	};
	user: {
		id: string;
		email: string;
		[key: string]: unknown;
	};
};

const SIGN_IN_ROUTE = "/sign-in";

// Better Auth runs on the NestJS server (see app/server/src/library/
// better-auth/auth.ts), so validate by forwarding the incoming `cookie`
// header to its existing get-session endpoint. SERVER_PORT is set by
// next.config.ts (same source the /api rewrites use, default 8000).
function getSessionEndpoint(): string {
	const port = process.env.SERVER_PORT ?? "8000";
	return `http://127.0.0.1:${port}/api/auth/get-session`;
}

/**
 * Real session validation for protected Server Components (defense in depth
 * behind the optimistic cookie check in proxy.ts). Call at the top of a
 * protected page; redirects to /sign-in when there is no valid session.
 *
 * Memoized per render (React cache), so calling it from both a protected
 * segment layout and the page itself only fetches once.
 *
 * Note: this reads headers(), so with Cache Components enabled a protected
 * page must either wrap the calling component in <Suspense> or opt out of
 * the static shell with `export const instant = false`.
 */
export const requireSession = cache(async (): Promise<VerifiedSession> => {
	const cookie = (await headers()).get("cookie");

	if (!cookie) {
		redirect(SIGN_IN_ROUTE);
	}

	let data: VerifiedSession | null = null;

	try {
		const response = await fetch(getSessionEndpoint(), {
			headers: { cookie },
			// Sessions must always be checked against the current cookie.
			cache: "no-store",
		});

		if (response.ok) {
			data = (await response.json()) as VerifiedSession | null;
		}
	} catch {
		data = null;
	}

	if (!data?.session || !data.user) {
		redirect(SIGN_IN_ROUTE);
	}

	return data;
});
