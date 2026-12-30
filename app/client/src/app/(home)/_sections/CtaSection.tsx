import { CtaLink } from "../_components/CtaLink";

export function CtaSection() {
	return (
		<section id="get-started" className="scroll-mt-24 pb-16 sm:pb-20 lg:pb-24">
			<div className="mx-auto w-full max-w-6xl px-5 sm:px-8 lg:px-12">
				<div className="grid gap-8 rounded-lg border border-outline bg-surface-container-low px-6 py-12 sm:px-10 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:items-end lg:px-12">
					<div>
						<h2 className="type-headline-display text-balance text-on-surface">
							Stop wondering what to study next.
						</h2>
						<p className="mt-4 max-w-[520px] type-body-lg text-on-surface-muted">
							Upload a syllabus PDF and get a study plan with a time estimate
							for each topic.
						</p>
					</div>
					<div className="lg:justify-self-end">
						<div className="flex flex-wrap gap-3">
							<CtaLink href="/sign-up">Create my study plan</CtaLink>
							<CtaLink href="#features" variant="outline">
								Explore features
							</CtaLink>
						</div>
						<p className="mt-4 type-caption text-on-surface-muted">
							Free to start. Built for course PDFs.
						</p>
					</div>
				</div>
			</div>
		</section>
	);
}
