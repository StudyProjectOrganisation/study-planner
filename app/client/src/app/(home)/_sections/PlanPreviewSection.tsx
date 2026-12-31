import {
	BookOpenCheck,
	CalendarDays,
	FileText,
	ListChecks,
	Network,
} from "lucide-react";
import { BlockTimeline } from "../_components/BlockTimeline";
import { Highlight } from "../_components/Highlight";
import { Reveal } from "../_components/Reveal";
import { SectionBadge } from "../_components/SectionBadge";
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
		<section
			id="preview"
			className="scroll-mt-24 px-4 pb-16 sm:px-6 sm:pb-28 lg:px-8"
		>
			<Reveal>
				<div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
					<div className="max-w-[620px]">
						<SectionBadge>Inside the plan</SectionBadge>
						<h2 className="mt-5 font-heading text-[clamp(1.8rem,3.4vw,2.6rem)] font-semibold leading-[1.15] tracking-[-0.01em] text-on-surface">
							Everything in one{" "}
							<Highlight tone="blue" delay={0.15}>
								calm, clear view.
							</Highlight>
						</h2>
					</div>
					<p className="max-w-[420px] text-base leading-relaxed text-on-surface-muted">
						See your week at a glance, spot the topics that belong together, and
						follow a block structure that protects your focus.
					</p>
				</div>
			</Reveal>

			<Reveal y={40} delay={0.1}>
				<figure data-sample="true" className="mt-10">
					<div className="select-none overflow-hidden rounded-[24px] bg-white shadow-[0_16px_40px_rgba(11,13,26,0.10)] sm:rounded-[28px]">
						<div className="flex items-center gap-3 border-b border-outline bg-white px-4 py-3 sm:px-5">
							<div
								aria-hidden="true"
								className="flex shrink-0 items-center gap-1.5"
							>
								<span className="size-2.5 rounded-full bg-highlight-orange" />
								<span className="size-2.5 rounded-full bg-highlight-yellow" />
								<span className="size-2.5 rounded-full bg-highlight-teal" />
							</div>
							<div className="mx-auto flex min-w-0 items-center gap-2 rounded-full bg-surface-container-low px-3 py-1 text-xs text-on-surface-muted">
								<BookOpenCheck
									aria-hidden="true"
									className="size-3.5 shrink-0 text-primary"
									strokeWidth={2}
								/>
								<span className="truncate">Study Planner / Plan</span>
							</div>
							<span className="hidden shrink-0 items-center rounded-full bg-surface-container-low px-2.5 py-1 text-xs font-medium whitespace-nowrap text-on-surface-muted sm:inline-flex">
								Sample preview
							</span>
						</div>

						<div className="grid lg:grid-cols-[200px_minmax(0,1fr)]">
							<aside
								aria-hidden="true"
								className="hidden flex-col border-r border-outline bg-white p-4 lg:flex"
							>
								<p className="px-2 text-xs font-medium uppercase tracking-[0.08em] text-on-surface-muted">
									Workspace
								</p>
								<ul className="mt-3 space-y-1">
									{sidebarItems.map(({ label, icon: Icon, active }) => (
										<li key={label}>
											<div
												className={
													active
														? "flex items-center gap-2.5 rounded-full bg-surface-tint px-3 py-2 text-sm font-medium text-on-surface"
														: "flex items-center gap-2.5 rounded-full px-3 py-2 text-sm text-on-surface-muted"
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
								<div className="mt-auto rounded-[20px] bg-background p-3.5">
									<p className="text-xs font-medium text-on-surface">
										This week
									</p>
									<p className="mt-1 text-xs text-on-surface-muted">
										10 blocks across 5 days
									</p>
								</div>
							</aside>

							<div className="bg-background p-3 sm:p-5 lg:p-6">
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
					<figcaption className="mt-4 text-xs text-on-surface-muted">
						Sample product screen — illustrative data, not a live account.
					</figcaption>
				</figure>
			</Reveal>
		</section>
	);
}
