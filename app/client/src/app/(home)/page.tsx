import type { Metadata } from "next";
import { CtaSection } from "./_sections/CtaSection";
import { FaqSection } from "./_sections/FaqSection";
import { FeaturesSection } from "./_sections/FeaturesSection";
import { HeroSection } from "./_sections/HeroSection";
import { HowItWorksSection } from "./_sections/HowItWorksSection";
import { PlanPreviewSection } from "./_sections/PlanPreviewSection";
import { StatsSection } from "./_sections/StatsSection";

export const metadata: Metadata = {
	title: "Study Planner — Turn any syllabus into a study plan",
	description:
		"Upload your course PDFs. Study Planner extracts the topics, estimates how long each one takes, and builds balanced study blocks around your week.",
};

export default function Page() {
	return (
		<>
			<HeroSection />
			<StatsSection />
			<FeaturesSection />
			<HowItWorksSection />
			<PlanPreviewSection />
			<FaqSection />
			<CtaSection />
		</>
	);
}
