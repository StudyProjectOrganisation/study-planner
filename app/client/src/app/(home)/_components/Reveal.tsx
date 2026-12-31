"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

type RevealProps = {
	children: ReactNode;
	/** Transition delay in seconds — use increments to stagger siblings. */
	delay?: number;
	/** Horizontal drift (px) in addition to the vertical rise. */
	x?: number;
	y?: number;
	className?: string;
};

/** Fade-and-rise scroll reveal. Plain div for reduced-motion users. */
export function Reveal({
	children,
	delay = 0,
	x = 0,
	y = 28,
	className,
}: RevealProps) {
	const reduceMotion = useReducedMotion();

	if (reduceMotion) {
		return <div className={className}>{children}</div>;
	}

	return (
		<motion.div
			className={className}
			initial={{ opacity: 0, x, y }}
			whileInView={{ opacity: 1, x: 0, y: 0 }}
			viewport={{ once: true, margin: "-60px" }}
			transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
		>
			{children}
		</motion.div>
	);
}
