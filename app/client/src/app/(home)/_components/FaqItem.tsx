"use client";

import { motion } from "framer-motion";
import { Plus } from "lucide-react";

type FaqItemProps = {
	question: string;
	answer: string;
};

/** FAQ row: white pill-shaped card with a round + toggle (video design). */
export function FaqItem({ question, answer }: FaqItemProps) {
	return (
		<motion.details
			className="group rounded-[20px] bg-white px-5 py-4 shadow-[0_1px_3px_rgba(11,13,26,0.07)] open:shadow-[0_4px_18px_rgba(11,13,26,0.10)] sm:px-6 sm:py-5"
			initial={{ opacity: 0, y: 16 }}
			whileInView={{ opacity: 1, y: 0 }}
			viewport={{ once: true, margin: "-40px" }}
			transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
		>
			<summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 sm:gap-6 [&::-webkit-details-marker]:hidden">
				<h3 className="text-[15px] font-medium leading-snug text-on-surface">
					{question}
				</h3>
				<span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-surface-container-low text-on-surface transition-colors duration-150 group-open:bg-inverse-surface group-open:text-white motion-reduce:transition-none">
					<Plus
						aria-hidden="true"
						className="size-4 transition-transform duration-150 ease-out group-open:rotate-45 motion-reduce:transition-none"
					/>
				</span>
			</summary>
			<p className="mt-3 max-w-[640px] text-sm leading-relaxed text-on-surface-muted sm:pr-4 sm:text-[15px]">
				{answer}
			</p>
		</motion.details>
	);
}
