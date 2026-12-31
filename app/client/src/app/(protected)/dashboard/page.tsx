import type { Metadata } from "next";
import { requireSession } from "@/lib/require-session";
import { DashboardSection } from "./_sections/DashboardSection";

// The session check reads headers() per request (see the protected
// layout), so this page opts out of static prerendering.
export const instant = false;

export const metadata: Metadata = {
	title: "Dashboard — Study Planner",
	description:
		"Your week of study blocks at a glance, with related topics grouped and focus blocks that fit your day.",
};

export default async function Page() {
	await requireSession();

	return <DashboardSection />;
}
