import type { Metadata } from "next";
import { requireSession } from "@/lib/require-session";
import { CourseDetailSection } from "../_sections/CourseDetailSection";

// The session check reads headers() per request (see the protected
// layout), so this page opts out of static prerendering.
export const instant = false;

export const metadata: Metadata = {
	title: "Course details — Study Planner",
	description:
		"See everything about one course: when it was added, how its topics break down by status, and the full list of its topics.",
};

export default async function Page({
	params,
}: {
	params: Promise<{ id: string }>;
}) {
	await requireSession();
	const { id } = await params;

	return <CourseDetailSection id={id} />;
}
