"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type HighlightTone = "yellow" | "orange" | "blue" | "teal" | "peach";

const toneClasses: Record<HighlightTone, string> = {
	yellow: "bg-highlight-yellow text-on-surface",
	orange: "bg-highlight-orange text-white",
	blue: "bg-primary text-white",
	teal: "bg-highlight-teal text-on-surface",
	peach: "bg-highlight-peach text-on-surface",
};

type HighlightProps = {
	children: ReactNode;
	tone?: HighlightTone;
	/** Animation delay in seconds — stagger consecutive highlights. */
	delay?: number;
	className?: string;
};

/** Marker-pen highlight that pops in with a spring (video design). */
export function Highlight({
	children,
	tone = "yellow",
	delay = 0,
	className,
}: HighlightProps) {
	return (
		<motion.span
			className={cn(
				"inline-block rounded-[4px] px-1.5 py-0.5 leading-[1.1] box-decoration-clone",
				toneClasses[tone],
				className,
			)}
			initial={{ opacity: 0, scale: 0.8, rotate: -4 }}
			whileInView={{ opacity: 1, scale: 1, rotate: -1 }}
			viewport={{ once: true, margin: "-40px" }}
			transition={{ type: "spring", stiffness: 320, damping: 22, delay }}
		>
			{children}
		</motion.span>
	);
}
