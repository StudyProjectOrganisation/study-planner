import type { Metadata } from "next";
import { requireSession } from "@/lib/require-session";
import { TopicDetailSection } from "../_sections/TopicDetailSection";

// The session check reads headers() per request (see the protected
// layout), so this page opts out of static prerendering.
export const instant = false;

export const metadata: Metadata = {
	title: "Topic details — Study Planner",
	description:
		"See everything about one topic: its description, priority, estimated time, due and completion dates, status and the course it belongs to.",
};

export default async function Page({
	params,
}: {
	params: Promise<{ id: string }>;
}) {
	await requireSession();
	const { id } = await params;

	return <TopicDetailSection id={id} />;
}
