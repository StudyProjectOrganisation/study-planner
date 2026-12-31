import type { Metadata } from "next";
import { requireSession } from "@/lib/require-session";
import { TopicsSection } from "./_sections/TopicsSection";

// The session check reads headers() per request (see the protected
// layout), so this page opts out of static prerendering.
export const instant = false;

export const metadata: Metadata = {
	title: "Topics — Study Planner",
	description:
		"Your topics grouped by course. Add a topic, set its priority and track whether it is to do, in progress or done.",
};

export default async function Page() {
	await requireSession();

	return <TopicsSection />;
}
