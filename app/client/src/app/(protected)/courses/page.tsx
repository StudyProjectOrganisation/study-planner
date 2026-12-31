import type { Metadata } from "next";
import { requireSession } from "@/lib/require-session";
import { CoursesSection } from "./_sections/CoursesSection";

// The session check reads headers() per request (see the protected
// layout), so this page opts out of static prerendering.
export const instant = false;

export const metadata: Metadata = {
	title: "Courses — Study Planner",
	description:
		"Your courses in one place. Add a course and its topics will appear in your plan.",
};

export default async function Page() {
	await requireSession();

	return <CoursesSection />;
}
