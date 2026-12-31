import { Sparkle, ThumbsUp, Zap } from "lucide-react";
import { Highlight } from "../_components/Highlight";
import { Reveal } from "../_components/Reveal";

function IconChip({
	className,
	tone,
}: {
	className: string;
	tone: "yellow" | "blue" | "orange";
}) {
	const tones = {
		yellow: "bg-highlight-yellow text-on-surface",
		blue: "bg-primary text-white",
		orange: "bg-highlight-orange text-white",
	} as const;
	return (
		<span
			aria-hidden="true"
			className={`mx-1 inline-flex size-6 shrink-0 translate-y-1 items-center justify-center rounded-lg align-baseline text-xs font-bold sm:size-7 sm:text-sm ${tones[tone]} ${className}`}
		>
			{tone === "yellow" ? (
				"≠"
			) : tone === "blue" ? (
				<ThumbsUp className="size-4" />
			) : (
				<Zap className="size-4" />
			)}
		</span>
	);
}

/** Large marker-highlighted manifesto statement (video beat 2). */
export function ManifestoSection() {
	return (
		<section className="px-4 py-16 sm:px-10 sm:py-28 lg:px-16">
			<div className="relative mx-auto max-w-[860px]">
				<Sparkle
					aria-hidden="true"
					className="absolute -left-12 -top-10 hidden size-10 text-primary sm:block"
					strokeWidth={1.5}
				/>
				<Reveal>
					<p className="font-heading text-[clamp(1.45rem,3.4vw,2.6rem)] font-medium leading-[1.4] tracking-[-0.01em] text-on-surface sm:leading-[1.35]">
						Copying notes <IconChip tone="yellow" className="" /> learning. Use
						Study Planner to{" "}
						<Highlight tone="orange" delay={0.15}>
							identify
						</Highlight>{" "}
						your Weaknesses and High Priority topics.{" "}
						<Highlight tone="blue" delay={0.3}>
							Start
						</Highlight>{" "}
						learning in balanced blocks and practising with a plan that fits
						your week to <IconChip tone="orange" className="" /> get your{" "}
						<Highlight tone="yellow" delay={0.45}>
							top scores.
						</Highlight>
						<IconChip tone="blue" className="ml-2" />
					</p>
				</Reveal>
			</div>
		</section>
	);
}
