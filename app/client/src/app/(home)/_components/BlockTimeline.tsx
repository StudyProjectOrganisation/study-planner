"use client";

import { motion } from "framer-motion";
import { Blocks } from "lucide-react";

export function BlockTimeline() {
	return (
		<motion.article
			className="h-full rounded-[24px] bg-white p-4 shadow-[0_1px_3px_rgba(11,13,26,0.07)] sm:p-6"
			initial={{ opacity: 0, y: 24 }}
			whileInView={{ opacity: 1, y: 0 }}
			viewport={{ once: true, margin: "-60px" }}
			transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
		>
			<div className="flex items-start gap-3">
				<span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-surface-tint text-primary">
					<Blocks aria-hidden="true" className="size-4.5" strokeWidth={1.75} />
				</span>
				<div>
					<h3 className="text-lg font-semibold text-on-surface">
						Focus blocks that fit
					</h3>
					<p className="mt-1 text-sm text-on-surface-muted">
						Long topics split into parts, never past 90 minutes.
					</p>
				</div>
			</div>

			<div className="mt-5 rounded-[20px] bg-background p-3.5 sm:p-5">
				<div className="flex items-stretch gap-1 sm:gap-1.5">
					<div className="flex h-11 min-w-0 flex-1 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-medium whitespace-nowrap text-white sm:px-2 sm:text-xs">
						45 min focus
					</div>
					<div className="flex h-11 w-16 shrink-0 items-center justify-center rounded-full border border-dashed border-outline-variant bg-white px-1 text-center text-[10px] whitespace-nowrap text-on-surface-muted sm:w-16 sm:text-xs">
						15m break
					</div>
					<div className="flex h-11 min-w-0 flex-1 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-medium whitespace-nowrap text-white sm:px-2 sm:text-xs">
						45 min focus
					</div>
				</div>
				<p className="mt-3 text-xs text-on-surface-muted">
					A clear finish line for every session, with a real pause before the
					next one.
				</p>
			</div>
		</motion.article>
	);
}
