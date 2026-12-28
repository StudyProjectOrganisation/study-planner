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
		dotColor: "bg-accent-blue",
		topics: ["Gradient descent", "Linear regression", "Covariance"],
	},
];

export function TopicClusters() {
	return (
		<article className="rounded-lg border border-outline bg-background p-5 sm:p-6">
			<div className="flex items-start justify-between gap-4">
				<div>
					<h3 className="type-headline-md text-on-surface">
						Related topics, grouped
					</h3>
					<p className="mt-1 type-body-sm text-on-surface-muted">
						Similar concepts from different courses sit together.
					</p>
				</div>
				<span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-surface-container-low text-primary">
					<Network aria-hidden="true" className="size-4.5" strokeWidth={1.75} />
				</span>
			</div>

			<div className="mt-5 space-y-4 rounded-lg bg-surface-container-low p-4 sm:p-5">
				{clusters.map((cluster) => (
					<div key={cluster.label}>
						<p className="flex items-center gap-2 type-caption font-medium text-on-surface">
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
									className="rounded-md border border-outline bg-background px-2.5 py-1 type-caption text-on-surface-muted"
								>
									{topic}
								</li>
							))}
						</ul>
					</div>
				))}
			</div>
		</article>
	);
}
