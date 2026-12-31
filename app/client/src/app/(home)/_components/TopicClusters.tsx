"use client";

import { motion } from "framer-motion";
import { Network } from "lucide-react";
import { cn } from "@/lib/cn";

const clusters = [
	{
		label: "Linear systems",
		dotColor: "bg-primary",
		topics: ["Eigenvalues", "Diagonalization", "PCA", "Quantum states"],
	},
	{
		label: "Models & data",
		dotColor: "bg-highlight-teal",
		topics: ["Gradient descent", "Linear regression", "Covariance"],
	},
];

export function TopicClusters() {
	return (
		<motion.article
			className="h-full rounded-[24px] bg-white p-4 shadow-[0_1px_3px_rgba(11,13,26,0.07)] sm:p-6"
			initial={{ opacity: 0, y: 24 }}
			whileInView={{ opacity: 1, y: 0 }}
			viewport={{ once: true, margin: "-60px" }}
			transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
		>
			<div className="flex items-start justify-between gap-4">
				<div>
					<h3 className="text-lg font-semibold text-on-surface">
						Related topics, grouped
					</h3>
					<p className="mt-1 text-sm text-on-surface-muted">
						Similar concepts from different courses sit together.
					</p>
				</div>
				<span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-surface-tint text-primary">
					<Network aria-hidden="true" className="size-4.5" strokeWidth={1.75} />
				</span>
			</div>

			<div className="mt-5 space-y-4 rounded-[20px] bg-background p-3.5 sm:p-5">
				{clusters.map((cluster) => (
					<div key={cluster.label}>
						<p className="flex items-center gap-2 text-xs font-medium text-on-surface">
							<span
								aria-hidden="true"
								className={cn("size-1.5 rounded-full", cluster.dotColor)}
							/>
							{cluster.label}
						</p>
						<ul className="mt-2 flex flex-wrap gap-1.5">
							{cluster.topics.map((topic) => (
								<li
									key={topic}
									className="rounded-full bg-white px-2.5 py-1 text-xs text-on-surface-muted shadow-[0_1px_2px_rgba(11,13,26,0.05)]"
								>
									{topic}
								</li>
							))}
						</ul>
					</div>
				))}
			</div>
		</motion.article>
	);
}
