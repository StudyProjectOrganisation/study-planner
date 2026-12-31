import { MotionConfig } from "framer-motion";
import type { Metadata } from "next";
import { FaqSection } from "./_sections/FaqSection";
import { FeaturesSection } from "./_sections/FeaturesSection";
import { HeroSection } from "./_sections/HeroSection";
import { HowItWorksSection } from "./_sections/HowItWorksSection";
import { LearnersSection } from "./_sections/LearnersSection";
import { ManifestoSection } from "./_sections/ManifestoSection";
import { PlanPreviewSection } from "./_sections/PlanPreviewSection";
import { ProofSection } from "./_sections/ProofSection";
import { TestimonialsSection } from "./_sections/TestimonialsSection";
import { TickerSection } from "./_sections/TickerSection";

export const metadata: Metadata = {
	title: "Study Planner — Turn any syllabus into a study plan",
	description:
		"Upload your course PDFs. Study Planner extracts the topics, estimates how long each one takes, and builds balanced study blocks around your week.",
};

export default function Page() {
	return (
		<MotionConfig reducedMotion="user">
			<HeroSection />
			<TickerSection />
			<ManifestoSection />
			<ProofSection />
			<FeaturesSection />
			<HowItWorksSection />
			<PlanPreviewSection />
			<LearnersSection />
			<TestimonialsSection />
			<FaqSection />
		</MotionConfig>
	);
}
