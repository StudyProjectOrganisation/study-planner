import { ArrowRight, Sparkles } from "lucide-react";
import { CtaLink } from "../_components/CtaLink";
import { HeroPlanPreview } from "../_components/HeroPlanPreview";
import { Highlight } from "../_components/Highlight";
import { Reveal } from "../_components/Reveal";

export function HeroSection() {
	return (
		<section className="px-4 pt-6 sm:px-6 lg:px-8">
			<div className="grid items-stretch gap-4 lg:grid-cols-2">
				<div className="relative flex flex-col justify-center overflow-hidden rounded-[28px] bg-white p-8 shadow-[0_1px_3px_rgba(11,13,26,0.06)] sm:p-12">
					{/* teal ray doodle, top-right of the headline (video) */}
					<svg
						aria-hidden="true"
						viewBox="0 0 48 40"
						className="absolute right-10 top-24 hidden size-12 text-highlight-teal sm:block"
					>
						{[
							"M24 4 V14",
							"M36 8 L31 17",
							"M42 18 L33 23",
							"M40 30 L31 29",
							"M12 8 L17 17",
							"M6 18 L15 23",
							"M8 30 L17 29",
						].map((d) => (
							<path
								key={d}
								d={d}
								stroke="currentColor"
								strokeWidth="3"
								strokeLinecap="round"
								fill="none"
							/>
						))}
					</svg>

					<Reveal y={16}>
						<span className="flex size-12 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,var(--highlight-teal),var(--primary))] text-white shadow-[0_6px_16px_rgba(37,224,184,0.40)]">
							<Sparkles aria-hidden="true" className="size-6" strokeWidth={2} />
						</span>
					</Reveal>

					<Reveal delay={0.1}>
						<h1 className="mt-7 max-w-[480px] font-heading text-[clamp(2.1rem,4.2vw,3.4rem)] font-semibold leading-[1.08] tracking-[-0.02em] text-on-surface">
							Turn any syllabus into a{" "}
							<Highlight tone="yellow" delay={0.35}>
								study plan
							</Highlight>{" "}
							that fits your week.
						</h1>
					</Reveal>

					<Reveal delay={0.2}>
						<p className="mt-5 max-w-[420px] text-base leading-relaxed text-on-surface-muted">
							Course PDFs in. Topics, time estimates and balanced study blocks
							out — planned around your week.
						</p>
					</Reveal>

					<Reveal delay={0.3}>
						<div className="mt-8 flex flex-wrap items-center gap-3">
							<CtaLink href="/sign-up">
								Get started
								<ArrowRight
									aria-hidden="true"
									className="size-4 transition-transform duration-150 ease-out group-hover/button:translate-x-0.5 motion-reduce:transition-none"
								/>
							</CtaLink>
							<CtaLink href="#how-it-works" variant="dark">
								See how it works
							</CtaLink>
						</div>
					</Reveal>

					<Reveal delay={0.4}>
						<ul className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-sm text-on-surface-muted">
							{[
								"Built from your own course PDFs",
								"Realistic time estimates",
								"Balanced study blocks",
							].map((item) => (
								<li key={item} className="flex items-center gap-1.5">
									<span
										aria-hidden="true"
										className="size-1.5 rounded-full bg-highlight-teal"
									/>
									{item}
								</li>
							))}
						</ul>
					</Reveal>
				</div>

				<HeroPlanPreview />
			</div>
		</section>
	);
}
