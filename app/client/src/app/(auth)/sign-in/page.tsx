import type { Metadata } from "next";
import { SignInSection } from "./_sections/SignInSection";
import { StudyImageSection } from "./_sections/StudyImageSection";

export const metadata: Metadata = {
	title: "Sign in — Study Planner",
	description:
		"Sign in to Study Planner to continue your study plan and stay on track with your study blocks.",
};

export default function Page() {
	return (
		<main className="grid min-h-svh bg-background lg:grid-cols-2">
			<SignInSection />
			<StudyImageSection />
		</main>
	);
}
