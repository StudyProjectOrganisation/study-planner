import { ArrowRight } from "lucide-react";
import { CtaLink } from "../_components/CtaLink";

export function CtaSection() {
	return (
		<section id="get-started" className="scroll-mt-24 pb-16 sm:pb-20 lg:pb-24">
			<div className="mx-auto w-full max-w-5xl px-5 sm:px-8 lg:px-12">
				<div className="relative overflow-hidden rounded-lg border border-outline bg-surface-container-low px-6 py-14 sm:px-10 sm:py-16 lg:px-16 lg:py-20">
					<div
						aria-hidden="true"
						className="absolute -right-10 -top-10 size-32 rounded-full border border-outline"
					/>
					<div
						aria-hidden="true"
						className="absolute -bottom-12 -left-12 size-36 rounded-full border border-outline"
					/>

					<div className="relative mx-auto max-w-[680px] text-center">
						<p className="type-label-sm text-on-surface-muted">
							Ready when you are
						</p>
						<h2 className="mt-3 type-headline-display text-balance text-on-surface">
							Stop wondering what to study next.
						</h2>
						<p className="mx-auto mt-5 max-w-[520px] type-body-lg text-on-surface-muted">
							Upload a syllabus and get a balanced, time-aware study plan in
							minutes.
						</p>
						<div className="mt-8 flex flex-wrap items-center justify-center gap-3">
							<CtaLink href="/sign-up">
								Create my study plan
								<ArrowRight
									aria-hidden="true"
									className="size-4 transition-transform duration-150 ease-out group-hover/button:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover/button:translate-x-0"
								/>
							</CtaLink>
							<CtaLink href="#features" variant="outline">
								Explore features
							</CtaLink>
						</div>
						<p className="mt-5 type-caption text-on-surface-muted">
							Free to start · Built for course PDFs
						</p>
					</div>
				</div>
			</div>
		</section>
	);
}
