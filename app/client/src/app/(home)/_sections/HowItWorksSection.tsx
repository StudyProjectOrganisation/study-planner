"use client";

import { CalendarCheck, Check, Clock3, Upload } from "lucide-react";
import { Highlight } from "../_components/Highlight";
import { Reveal } from "../_components/Reveal";
import { SectionBadge } from "../_components/SectionBadge";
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
			className="scroll-mt-24 px-4 pb-20 sm:px-6 sm:pb-28 lg:px-8"
		>
			<div className="grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
				<div className="lg:sticky lg:top-32 lg:self-start">
					<Reveal>
						<SectionBadge>How it works</SectionBadge>
						<h2 className="mt-5 font-heading text-[clamp(1.8rem,3.4vw,2.6rem)] font-semibold leading-[1.15] tracking-[-0.01em] text-on-surface">
							Three steps from syllabus to{" "}
							<Highlight tone="yellow" delay={0.15}>
								study session.
							</Highlight>
						</h2>
						<p className="mt-4 max-w-[420px] text-base leading-relaxed text-on-surface-muted">
							No manual outlining, no spreadsheet gymnastics. Study Planner
							turns the material you already have into a plan you can start
							today.
						</p>
					</Reveal>
					<div className="mt-8 hidden max-w-[380px] rounded-[24px] bg-white p-6 shadow-[0_1px_3px_rgba(11,13,26,0.07)] lg:block">
						<p className="text-xs font-medium uppercase tracking-[0.08em] text-on-surface-muted">
							Built into every plan
						</p>
						<ul className="mt-4 space-y-3">
							{[
								"Automatic topic extraction",
								"Time estimates per topic",
								"Balanced blocks with breaks",
							].map((item) => (
								<li
									key={item}
									className="flex items-center gap-2.5 text-sm text-on-surface"
								>
									<Check
										aria-hidden="true"
										className="size-4 shrink-0 text-primary"
										strokeWidth={2.5}
									/>
									{item}
								</li>
							))}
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
