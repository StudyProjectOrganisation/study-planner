import type { Metadata } from "next";
import { requireSession } from "@/lib/require-session";
import { PlannerSection } from "./_sections/PlannerSection";

// The session check reads headers() per request (see the protected
// layout), so this page opts out of static prerendering.
export const instant = false;

export const metadata: Metadata = {
	title: "Planner — Study Planner",
	description:
		"Chat with the local planner: describe an exam or attach a course PDF and get a timed study plan you can save.",
};

export default async function Page() {
	await requireSession();

	return <PlannerSection />;
}
