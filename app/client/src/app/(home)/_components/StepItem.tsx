"use client";

import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";

type StepItemProps = {
	number: string;
	icon: LucideIcon;
	title: string;
	description: string;
	detail: string;
};

/** How-it-works step: white rounded card with a blue number chip. */
export function StepItem({
	number,
	icon: Icon,
	title,
	description,
	detail,
}: StepItemProps) {
	return (
		<motion.li
			className="rounded-[24px] bg-white p-5 shadow-[0_1px_3px_rgba(11,13,26,0.07)] sm:p-7"
			initial={{ opacity: 0, x: 40 }}
			whileInView={{ opacity: 1, x: 0 }}
			viewport={{ once: true, margin: "-60px" }}
			transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
		>
			<div className="flex items-center justify-between gap-4">
				<span className="flex size-9 items-center justify-center rounded-full bg-primary text-[13px] font-semibold text-white">
					{number}
				</span>
				<span className="flex size-10 items-center justify-center rounded-xl bg-surface-tint text-primary">
					<Icon aria-hidden="true" className="size-5" strokeWidth={1.75} />
				</span>
			</div>
			<h3 className="mt-5 text-lg font-semibold text-on-surface">{title}</h3>
			<p className="mt-2 max-w-[560px] text-sm leading-relaxed text-on-surface-muted">
				{description}
			</p>
			<p className="mt-5 inline-flex max-w-full items-center gap-2 rounded-2xl bg-surface-container-low px-3.5 py-1.5 text-xs font-medium text-on-surface-muted sm:rounded-full">
				<span
					aria-hidden="true"
					className="size-1.5 shrink-0 rounded-full bg-primary"
				/>
				{detail}
			</p>
		</motion.li>
	);
}
