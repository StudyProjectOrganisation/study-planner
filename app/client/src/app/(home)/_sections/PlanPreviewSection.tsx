import {
	BookOpenCheck,
	CalendarDays,
	FileText,
	ListChecks,
	Network,
} from "lucide-react";
import { BlockTimeline } from "../_components/BlockTimeline";
import { TopicClusters } from "../_components/TopicClusters";
import { WeekBoard } from "../_components/WeekBoard";

const sidebarItems = [
	{ label: "Plan", icon: CalendarDays, active: true },
	{ label: "Courses", icon: FileText, active: false },
	{ label: "Topics", icon: Network, active: false },
	{ label: "Progress", icon: ListChecks, active: false },
];

export function PlanPreviewSection() {
	return (
		<section id="preview" className="scroll-mt-24 py-20 sm:py-24 lg:py-28">
			<div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12">
				<div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
					<div className="max-w-[620px]">
						<p className="inline-flex items-center rounded-md border border-outline bg-surface-container-low px-2.5 py-1 type-caption text-on-surface-muted">
							Inside the plan
						</p>
						<h2 className="mt-4 type-headline-lg text-balance text-on-surface">
							Everything in one calm, clear view.
						</h2>
					</div>
					<p className="max-w-[420px] type-body-md text-on-surface-muted">
						See your week at a glance, spot the topics that belong together, and
						follow a block structure that protects your focus.
					</p>
				</div>

				<figure data-sample="true" className="mt-12">
					<div className="cursor-default select-none overflow-hidden rounded-xl border border-outline bg-background shadow-[0_1px_3px_rgba(31,36,60,0.08)]">
						<div className="flex items-center gap-3 border-b border-outline bg-surface-container-low px-4 py-3 sm:px-5">
							<div aria-hidden="true" className="flex items-center gap-1.5">
								<span className="size-2.5 rounded-full border border-outline-variant bg-background" />
								<span className="size-2.5 rounded-full border border-outline-variant bg-background" />
								<span className="size-2.5 rounded-full border border-outline-variant bg-background" />
							</div>
							<div className="mx-auto flex min-w-0 items-center gap-2 rounded-md border border-outline bg-background px-3 py-1 type-caption text-on-surface-muted">
								<BookOpenCheck
									aria-hidden="true"
									className="size-3.5 shrink-0 text-primary"
									strokeWidth={2}
								/>
								<span className="truncate">Study Planner / Plan</span>
							</div>
							<span className="inline-flex shrink-0 items-center rounded-md border border-outline bg-background px-2 py-0.5 type-caption font-medium text-on-surface-muted">
								Sample preview
							</span>
						</div>

						<div className="grid lg:grid-cols-[200px_minmax(0,1fr)]">
							<aside
								aria-hidden="true"
								className="hidden flex-col border-r border-outline bg-background p-4 lg:flex"
							>
								<p className="px-2 type-caption uppercase tracking-[0.08em] text-on-surface-muted">
									Workspace
								</p>
								<ul className="mt-3 space-y-1">
									{sidebarItems.map(({ label, icon: Icon, active }) => (
										<li key={label}>
											<div
												className={
													active
														? "flex items-center gap-2.5 rounded-md bg-surface-container-low px-2.5 py-2 text-sm font-medium text-on-surface"
														: "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm text-on-surface-muted"
												}
											>
												<Icon
													aria-hidden="true"
													className="size-4 shrink-0"
													strokeWidth={1.75}
												/>
												{label}
											</div>
										</li>
									))}
								</ul>
								<div className="mt-auto rounded-lg border border-outline bg-surface-container-low p-3">
									<p className="type-caption font-medium text-on-surface">
										This week
									</p>
									<p className="mt-1 type-caption text-on-surface-muted">
										10 blocks across 5 days
									</p>
								</div>
							</aside>

							<div className="bg-surface-container-low p-3 sm:p-5 lg:p-6">
								<div className="grid gap-4 lg:grid-cols-2">
									<div className="min-w-0 lg:col-span-2">
										<WeekBoard />
									</div>
									<div className="min-w-0">
										<TopicClusters />
									</div>
									<div className="min-w-0">
										<BlockTimeline />
									</div>
								</div>
							</div>
						</div>
					</div>
					<figcaption className="mt-4 type-caption text-on-surface-muted">
						Sample product screen — illustrative data, not a live account.
					</figcaption>
				</figure>
			</div>
		</section>
	);
}
