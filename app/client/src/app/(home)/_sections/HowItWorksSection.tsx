import { CalendarCheck, Check, Clock3, Upload } from "lucide-react";
import { StepItem } from "../_components/StepItem";

const steps = [
	{
		number: "01",
		icon: Upload,
		title: "Upload your materials",
		description:
			"Add the PDFs you already have, from syllabi and lecture notes to slide decks. The course title and topic list are pulled out automatically.",
		detail: "PDF in, topics out",
	},
	{
		number: "02",
		icon: Clock3,
		title: "Get realistic time estimates",
		description:
			"Each topic is sized in minutes, then related topics across your courses are clustered so nothing gets studied in isolation.",
		detail: "Example: 18 topics · 6h 45m estimated",
	},
	{
		number: "03",
		icon: CalendarCheck,
		title: "Follow a balanced plan",
		description:
			"Topics are packed into focus blocks of up to 90 minutes with 15-minute breaks. Open your plan and start the next block.",
		detail: "45 min focus · 15 min break",
	},
];

export function HowItWorksSection() {
	return (
		<section
			id="how-it-works"
			className="scroll-mt-24 border-y border-outline bg-surface-container-low"
		>
			<div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-12 px-5 py-20 sm:px-8 sm:py-24 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16 lg:px-12 lg:py-28">
				<div className="lg:sticky lg:top-28 lg:self-start">
					<p className="type-caption font-medium uppercase tracking-[0.08em] text-primary">
						How it works
					</p>
					<h2 className="mt-4 type-headline-lg text-balance text-on-surface">
						Three steps from syllabus to study session.
					</h2>
					<p className="mt-4 max-w-[420px] type-body-lg text-on-surface-muted">
						No manual outlining, no spreadsheet gymnastics. Study Planner turns
						the material you already have into a plan you can start today.
					</p>

					<div className="mt-8 hidden max-w-[380px] rounded-lg border border-outline bg-background p-5 lg:block">
						<p className="type-caption uppercase tracking-[0.08em] text-on-surface-muted">
							Built into every plan
						</p>
						<ul className="mt-4 space-y-3">
							<li className="flex items-center gap-2.5 type-body-sm text-on-surface">
								<Check
									aria-hidden="true"
									className="size-4 shrink-0 text-primary"
									strokeWidth={2}
								/>
								Automatic topic extraction
							</li>
							<li className="flex items-center gap-2.5 type-body-sm text-on-surface">
								<Check
									aria-hidden="true"
									className="size-4 shrink-0 text-primary"
									strokeWidth={2}
								/>
								Time estimates per topic
							</li>
							<li className="flex items-center gap-2.5 type-body-sm text-on-surface">
								<Check
									aria-hidden="true"
									className="size-4 shrink-0 text-primary"
									strokeWidth={2}
								/>
								Balanced blocks with breaks
							</li>
						</ul>
					</div>
				</div>

				<ol className="flex flex-col gap-4">
					{steps.map((step) => (
						<StepItem key={step.number} {...step} />
					))}
				</ol>
			</div>
		</section>
	);
}
