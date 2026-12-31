"use client";

import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";

type FeatureCardProps = {
	icon: LucideIcon;
	title: string;
	description: string;
	variant?: "tile" | "wide";
	className?: string;
};

const reveal = {
	initial: { opacity: 0, y: 18 },
	whileInView: { opacity: 1, y: 0 },
	viewport: { once: true, margin: "-40px" },
	transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const },
};

/**
 * Toolkit card. `tile` is a blue-gradient app tile (+ Title) inside the mock
 * windows; `wide` is the feature card under the toolkit header.
 */
export function FeatureCard({
	icon: Icon,
	title,
	description,
	variant = "wide",
	className,
}: FeatureCardProps) {
	if (variant === "tile") {
		return (
			<motion.article
				className={cn(
					"flex min-w-0 flex-col items-center justify-center gap-2 rounded-2xl bg-[linear-gradient(135deg,var(--primary),var(--accent-purple))] px-3 py-6 text-center text-white shadow-[0_6px_16px_rgba(43,157,244,0.30)]",
					className,
				)}
				whileHover={{ y: -3 }}
				{...reveal}
			>
				<span className="flex size-9 items-center justify-center rounded-full bg-white/20 sm:size-10">
					<Icon aria-hidden="true" className="size-5" strokeWidth={2} />
				</span>
				<h3 className="flex flex-wrap items-center justify-center gap-1 text-[13px] leading-tight font-medium sm:text-sm">
					<span aria-hidden="true">+</span> {title}
				</h3>
				<p className="sr-only">{description}</p>
			</motion.article>
		);
	}

	return (
		<motion.article
			className={cn(
				"flex items-center justify-between gap-4 rounded-[20px] bg-white p-5 shadow-[0_1px_3px_rgba(11,13,26,0.07)] sm:gap-5 sm:p-6",
				className,
			)}
			{...reveal}
		>
			<div className="min-w-0">
				<h3 className="text-base font-semibold text-on-surface">{title}</h3>
				<p className="mt-1.5 max-w-[440px] text-sm leading-relaxed text-on-surface-muted">
					{description}
				</p>
			</div>
			<span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary sm:size-12">
				<Icon aria-hidden="true" className="size-6" strokeWidth={1.75} />
			</span>
		</motion.article>
	);
}
