import { ArrowRight, Sparkles } from "lucide-react";
import { CtaLink } from "../_components/CtaLink";
import { HeroPlanPreview } from "../_components/HeroPlanPreview";
import { Highlight } from "../_components/Highlight";
import { Reveal } from "../_components/Reveal";

export function HeroSection() {
	return (
		<section className="px-4 pt-4 sm:px-6 sm:pt-6 lg:px-8">
			<div className="grid items-stretch gap-4 lg:grid-cols-2">
				<div className="relative flex flex-col justify-center overflow-hidden rounded-[24px] bg-white p-6 shadow-[0_1px_3px_rgba(11,13,26,0.06)] sm:rounded-[28px] sm:p-12">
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
						<span className="flex size-11 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,var(--highlight-teal),var(--primary))] text-white shadow-[0_6px_16px_rgba(37,224,184,0.40)] sm:size-12">
							<Sparkles aria-hidden="true" className="size-6" strokeWidth={2} />
						</span>
					</Reveal>

					<Reveal delay={0.1}>
						<h1 className="mt-6 max-w-[480px] font-heading text-[clamp(2rem,4.2vw,3.4rem)] font-semibold leading-[1.08] tracking-[-0.02em] text-on-surface sm:mt-7">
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
						<div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
							<CtaLink
								href="/sign-up"
								className="h-12 w-full text-base sm:h-11 sm:w-auto sm:text-sm"
							>
								Get started
								<ArrowRight
									aria-hidden="true"
									className="size-4 transition-transform duration-150 ease-out group-hover/button:translate-x-0.5 motion-reduce:transition-none"
								/>
							</CtaLink>
							<CtaLink
								href="#how-it-works"
								variant="dark"
								className="h-12 w-full text-base sm:h-11 sm:w-auto sm:text-sm"
							>
								See how it works
							</CtaLink>
						</div>
					</Reveal>

					<Reveal delay={0.4}>
						<ul className="mt-7 flex flex-col gap-2 text-sm text-on-surface-muted sm:mt-8 sm:flex-row sm:flex-wrap sm:gap-x-5 sm:gap-y-2">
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
