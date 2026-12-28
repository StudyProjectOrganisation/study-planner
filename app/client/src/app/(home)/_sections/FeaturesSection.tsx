import {
	Blocks,
	CalendarDays,
	Clock3,
	FileText,
	ListChecks,
	Network,
} from "lucide-react";
import { FeatureCard, FeatureRow } from "../_components/FeatureCard";

const features = [
	{
		icon: FileText,
		title: "Reads your course PDFs",
		description:
			"Drop in a syllabus, lecture notes or slide deck. Study Planner extracts the course and its topics for you.",
	},
	{
		icon: Clock3,
		title: "Estimates time per topic",
		description:
			"Every topic gets a realistic study estimate, so dense subjects get the room they actually need.",
	},
	{
		icon: Network,
		title: "Connects related topics",
		description:
			"Similar concepts from different courses are grouped together so you can study them side by side.",
	},
	{
		icon: Blocks,
		title: "Builds balanced blocks",
		description:
			"Topics are packed into focused blocks of up to 90 minutes, with breaks scheduled in between.",
	},
	{
		icon: CalendarDays,
		title: "Fits your week",
		description:
			"Spreads the workload evenly across the days you have available, instead of leaving it all to exam week.",
	},
	{
		icon: ListChecks,
		title: "Always knows what's next",
		description:
			"Open the plan and start your next block. No more guessing which chapter to tackle first.",
	},
];

const [leadFeature, ...otherFeatures] = features;
const stackedFeatures = otherFeatures.slice(0, 2);
const rowFeatures = otherFeatures.slice(2);

export function FeaturesSection() {
	return (
		<section
			id="features"
			className="scroll-mt-24 border-t border-outline py-16 sm:py-20 lg:py-24"
		>
			<div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12">
				<div className="max-w-[720px]">
					<p className="flex items-center gap-2 type-label-sm text-on-surface-muted">
						<span aria-hidden="true" className="h-px w-5 bg-primary" />
						Features
					</p>
					<h2 className="mt-4 type-headline-lg text-balance text-on-surface">
						A planner that thinks like a study session.
					</h2>
					<p className="mt-4 max-w-[600px] type-body-lg text-on-surface-muted">
						From the first PDF to your daily check-off list, Study Planner is
						built to shorten the gap between sitting down and actually studying.
					</p>
				</div>

				<div className="mt-12 grid gap-4 lg:grid-cols-12">
					<FeatureCard
						{...leadFeature}
						variant="featured"
						className="lg:col-span-7"
					/>
					<div className="flex flex-col gap-4 lg:col-span-5">
						{stackedFeatures.map((feature) => (
							<FeatureCard
								key={feature.title}
								{...feature}
								className="flex-1"
							/>
						))}
					</div>
					<ul className="divide-y divide-outline overflow-hidden rounded-lg border border-outline bg-background lg:col-span-12">
						{rowFeatures.map((feature) => (
							<FeatureRow key={feature.title} {...feature} />
						))}
					</ul>
				</div>
			</div>
		</section>
	);
}
