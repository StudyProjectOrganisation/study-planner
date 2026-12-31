"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
	BookOpen,
	CalendarDays,
	Clock3,
	FileText,
	ListChecks,
	Network,
	Search,
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { FeatureCard } from "../_components/FeatureCard";
import { SectionBadge } from "../_components/SectionBadge";

const tabs = [
	{
		id: "pdfs",
		label: "Course PDFs",
		title: "Course PDFs",
		description:
			"Drop in syllabi, lecture notes or slide decks. Study Planner extracts the course and its topics for you.",
		icon: FileText,
	},
	{
		id: "estimates",
		label: "Time estimates",
		title: "Time estimates",
		description:
			"Every topic gets a realistic study estimate, so dense subjects get the room they actually need.",
		icon: Clock3,
	},
	{
		id: "clusters",
		label: "Topic clusters",
		title: "Topic clusters",
		description:
			"Similar concepts from different courses are grouped together so you can study them side by side.",
		icon: Network,
	},
	{
		id: "week",
		label: "Week plan",
		title: "Week plan",
		description:
			"Topics are packed into blocks of up to 90 minutes and spread evenly across your week, breaks included.",
		icon: CalendarDays,
	},
	{
		id: "next",
		label: "What's next",
		title: "Always knows what's next",
		description:
			"Open the plan and start your next block. No more guessing which chapter to tackle first.",
		icon: ListChecks,
	},
] as const;

const tiles = [
	{ icon: FileText, title: "Course PDFs" },
	{ icon: Clock3, title: "Time estimates" },
	{ icon: Network, title: "Topic clusters" },
	{ icon: CalendarDays, title: "Week plan" },
];

function MockWindow({
	wide = false,
	delay = 0,
}: {
	wide?: boolean;
	delay?: number;
}) {
	return (
		<motion.div
			className="overflow-hidden rounded-[20px] bg-white shadow-[0_16px_40px_rgba(11,13,26,0.18)]"
			initial={{ opacity: 0, y: 36 }}
			whileInView={{ opacity: 1, y: 0 }}
			viewport={{ once: true, margin: "-60px" }}
			transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
			whileHover={{ y: -4 }}
		>
			<div className="flex items-center justify-between border-b border-outline px-4 py-3">
				<span className="flex items-center gap-1.5 text-xs font-semibold text-on-surface">
					<span
						aria-hidden="true"
						className="size-4 rounded bg-[linear-gradient(135deg,var(--highlight-teal),var(--primary))]"
					/>
					study planner
				</span>
				<span className="text-[10px] text-on-surface-muted">
					you@student.edu
				</span>
			</div>
			<div
				className={cn("grid gap-3 p-4", wide ? "grid-cols-4" : "grid-cols-2")}
			>
				{(wide ? tiles : tiles.slice(0, 2)).map((tile) => (
					<FeatureCard
						key={tile.title}
						{...tile}
						description=""
						variant="tile"
						className="py-5"
					/>
				))}
			</div>
			<div className="flex items-center justify-between gap-3 px-4 pb-4">
				<span className="flex items-center gap-1.5 rounded-full bg-surface-container-low px-3 py-1.5 text-[11px] text-on-surface-muted">
					<Search aria-hidden="true" className="size-3" /> Search topics…
				</span>
				<span className="flex gap-2">
					<span className="rounded-full bg-primary px-3 py-1.5 text-[11px] font-medium text-white">
						Upload PDF
					</span>
					<span className="rounded-full bg-inverse-surface px-3 py-1.5 text-[11px] font-medium text-white">
						View plan
					</span>
				</span>
			</div>
		</motion.div>
	);
}

export function FeaturesSection() {
	const [activeId, setActiveId] = useState<(typeof tabs)[number]["id"]>("pdfs");
	const active = tabs.find((tab) => tab.id === activeId) ?? tabs[0];
	const ActiveIcon = active.icon;

	return (
		<section
			id="features"
			className="scroll-mt-24 px-4 pb-20 sm:px-6 sm:pb-28 lg:px-8"
		>
			<div className="overflow-hidden rounded-[28px] bg-[linear-gradient(118deg,var(--accent-mint)_0%,var(--primary)_38%,var(--accent-purple)_78%,var(--accent-violet)_100%)] px-5 pb-8 pt-12 sm:px-10 sm:pt-16">
				<motion.div
					className="text-center"
					initial={{ opacity: 0, y: 24 }}
					whileInView={{ opacity: 1, y: 0 }}
					viewport={{ once: true, margin: "-80px" }}
					transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
				>
					<SectionBadge variant="outlineLight">Features</SectionBadge>
					<h2 className="mt-5 font-heading text-[clamp(2rem,4vw,3.2rem)] font-semibold tracking-[-0.01em] text-white">
						<span className="underline decoration-dashed decoration-2 underline-offset-8">
							Your
						</span>{" "}
						toolkit
					</h2>
					<fieldset className="mt-7 flex flex-wrap justify-center gap-2">
						<legend className="sr-only">Toolkit features</legend>
						{tabs.map((tab) => {
							const isActive = activeId === tab.id;
							return (
								<button
									key={tab.id}
									type="button"
									aria-pressed={isActive}
									onClick={() => setActiveId(tab.id)}
									className={cn(
										"relative rounded-full px-4 py-2 text-sm font-medium transition-colors duration-150 motion-reduce:transition-none",
										isActive
											? "text-on-surface"
											: "text-white hover:bg-white/10",
									)}
								>
									{isActive && (
										<motion.span
											layoutId="toolkit-active-tab"
											className="absolute inset-0 rounded-full bg-white"
											transition={{
												type: "spring",
												stiffness: 420,
												damping: 34,
											}}
										/>
									)}
									<span className="relative z-10">{tab.label}</span>
								</button>
							);
						})}
					</fieldset>
				</motion.div>

				<div className="relative mx-auto mt-10 grid max-w-[1080px] gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
					<MockWindow wide />
					<MockWindow delay={0.12} />
					<AnimatePresence mode="wait" initial={false}>
						<motion.div
							key={active.id}
							initial={{ opacity: 0, y: 14 }}
							animate={{ opacity: 1, y: 0 }}
							exit={{ opacity: 0, y: -10 }}
							transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
						>
							<FeatureCard
								icon={ActiveIcon}
								title={active.title}
								description={active.description}
							/>
						</motion.div>
					</AnimatePresence>
					<FeatureCard
						icon={BookOpen}
						title="Week plan"
						description="Organize topics the way your week actually looks. Get a clear one-page view of every study block."
					/>
				</div>

				<p className="mx-auto mt-8 max-w-[560px] text-center text-sm text-white/85">
					From the first PDF to your daily check-off list — a planner that
					thinks like a study session.
				</p>
			</div>
		</section>
	);
}
