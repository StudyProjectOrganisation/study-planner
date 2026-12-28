import { ArrowRight, Check } from "lucide-react";
import { CtaLink } from "../_components/CtaLink";
import { HeroPlanPreview } from "../_components/HeroPlanPreview";

const reassurances = [
	"Built from your own course PDFs",
	"Realistic time estimates",
	"Balanced study blocks",
];

export function HeroSection() {
	return (
		<section className="relative overflow-hidden">
			<div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-14 px-5 pb-20 pt-14 sm:px-8 sm:pt-20 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-12 lg:px-12 lg:pb-28 lg:pt-24">
				<div className="min-w-0 max-w-155">
					<h1 className="type-display-hero text-balance text-on-surface">
						Turn any syllabus into a{" "}
						<span className="relative inline-block text-primary">
							study plan
							<svg
								aria-hidden="true"
								viewBox="0 0 200 12"
								preserveAspectRatio="none"
								className="absolute -bottom-1 left-0 h-2 w-full text-primary/30"
							>
								<path
									d="M2 8.5C48 3 148 2.5 198 7.5"
									fill="none"
									stroke="currentColor"
									strokeWidth="3"
									strokeLinecap="round"
								/>
							</svg>
						</span>{" "}
						that fits your week.
					</h1>

					<p className="mt-6 max-w-[540px] type-body-lg text-on-surface-muted">
						Upload your course PDFs. Study Planner pulls out the topics,
						estimates how long each one takes, and packs them into balanced
						study blocks around your schedule.
					</p>

					<div className="mt-8 flex flex-wrap items-center gap-3">
						<CtaLink href="/sign-up">
							Plan my semester
							<ArrowRight
								aria-hidden="true"
								className="size-4 transition-transform duration-150 ease-out group-hover/button:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover/button:translate-x-0"
							/>
						</CtaLink>
						<CtaLink href="#how-it-works" variant="outline">
							See how it works
						</CtaLink>
					</div>

					<ul className="mt-8 flex flex-wrap gap-x-5 gap-y-2.5">
						{reassurances.map((item) => (
							<li
								key={item}
								className="flex items-center gap-1.5 type-body-sm text-on-surface-muted"
							>
								<Check
									aria-hidden="true"
									className="size-4 shrink-0 text-primary"
									strokeWidth={2}
								/>
								{item}
							</li>
						))}
					</ul>
				</div>

				<HeroPlanPreview />
			</div>
		</section>
	);
}
