import type { Metadata } from "next";
import { SignUpSection } from "./_sections/SignUpSection";
import { StudyImageSection } from "./_sections/StudyImageSection";

export const metadata: Metadata = {
	title: "Sign up — Study Planner",
	description:
		"Create a Study Planner account to build a study plan that fits your week and stay on track with your study blocks.",
};

export default function Page() {
	return (
		<main className="grid min-h-svh bg-background lg:grid-cols-2">
			<SignUpSection />
			<StudyImageSection />
		</main>
	);
}
