import type { Metadata } from "next";
import { requireSession } from "@/lib/require-session";
import { ProgressSection } from "./_sections/ProgressSection";

// The session check reads headers() per request (see the protected
// layout), so this page opts out of static prerendering.
export const instant = false;

export const metadata: Metadata = {
	title: "Progress — Study Planner",
	description:
		"How far you have got: completed topics overall and per course, studied time from your sessions, and anything overdue.",
};

export default async function Page() {
	await requireSession();

	return <ProgressSection />;
}
