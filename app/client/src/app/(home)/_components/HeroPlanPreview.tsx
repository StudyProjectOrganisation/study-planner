"use client";

import { motion } from "framer-motion";
import { Coffee } from "lucide-react";
import { cn } from "@/lib/cn";

const weekDays = [
	{ day: "Mon", date: "11" },
	{ day: "Tue", date: "12", active: true },
	{ day: "Wed", date: "13" },
	{ day: "Thu", date: "14" },
	{ day: "Fri", date: "15" },
];

type Session =
	| {
			kind: "study";
			time: string;
			title: string;
			course: string;
			minutes: number;
			bar: string;
	  }
	| { kind: "break"; time: string; label: string };

const sessions: Session[] = [
	{
		kind: "study",
		time: "09:00",
		title: "Eigenvalues & eigenvectors",
		course: "Linear Algebra",
		minutes: 45,
		bar: "bg-primary",
	},
	{ kind: "break", time: "09:45", label: "15 min break" },
	{
		kind: "study",
		time: "10:00",
		title: "Matrix diagonalization",
		course: "Linear Algebra",
		minutes: 45,
		bar: "bg-highlight-orange",
	},
	{
		kind: "study",
		time: "14:00",
		title: "Gradient descent",
		course: "Machine Learning",
		minutes: 45,
		bar: "bg-highlight-teal",
	},
];

const chips = [
	"Topic extraction",
	"Time estimates",
	"Focus blocks",
	"Week view",
];

const listVariants = {
	hidden: {},
	visible: { transition: { staggerChildren: 0.12, delayChildren: 0.25 } },
};
const itemVariants = {
	hidden: { opacity: 0, x: -14 },
	visible: {
		opacity: 1,
		x: 0,
		transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] as const },
	},
};

/**
 * Hero visual: deep-blue panel (the video's photo card) holding the sample
 * plan, with frosted feature chips along the bottom edge.
 */
export function HeroPlanPreview() {
	return (
		<figure className="flex h-full w-full min-w-0 max-w-[540px] flex-col justify-self-center lg:justify-self-end">
			<motion.div
				className="flex-1 overflow-hidden rounded-[28px] bg-[linear-gradient(155deg,var(--inverse-surface)_0%,var(--inverse-surface-hover)_52%,var(--primary)_100%)] p-5 shadow-[0_24px_50px_rgba(11,13,26,0.22)] sm:p-6"
				initial={{ opacity: 0, y: 32, rotate: 1.5 }}
				animate={{ opacity: 1, y: 0, rotate: 0 }}
				transition={{ duration: 0.65, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
			>
				<div className="flex items-center justify-between gap-4">
					<div>
						<p className="text-[11px] font-medium uppercase tracking-[0.08em] text-white/60">
							This week
						</p>
						<p className="mt-0.5 text-lg font-semibold text-white">
							Your study plan
						</p>
					</div>
					<span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-medium text-white">
						<span
							aria-hidden="true"
							className="size-1.5 animate-pulse rounded-full bg-highlight-teal"
						/>
						On track
					</span>
				</div>

				<motion.div
					className="mt-5 grid grid-cols-5 gap-1.5"
					initial="hidden"
					animate="visible"
					variants={{ visible: { transition: { staggerChildren: 0.06 } } }}
				>
					{weekDays.map((day) => (
						<motion.div
							key={day.day}
							variants={itemVariants}
							className={cn(
								"rounded-xl px-1 py-2 text-center",
								day.active
									? "bg-white text-on-surface"
									: "bg-white/10 text-white/70",
							)}
						>
							<p className="text-[11px]">{day.day}</p>
							<p className="text-base font-semibold leading-none">{day.date}</p>
						</motion.div>
					))}
				</motion.div>

				<div className="mt-5 rounded-[20px] bg-white p-4">
					<div className="flex items-center justify-between gap-4">
						<p className="text-sm font-semibold text-on-surface">
							Tuesday, May 12
						</p>
						<p className="text-xs text-on-surface-muted">2h 15m planned</p>
					</div>
					<motion.ol
						className="mt-3 space-y-2"
						initial="hidden"
						animate="visible"
						variants={listVariants}
					>
						{sessions.map((session) =>
							session.kind === "break" ? (
								<motion.li
									key={`${session.time}-break`}
									variants={itemVariants}
									className="flex items-center gap-2.5 px-1 py-0.5 text-xs text-on-surface-muted"
								>
									<span className="w-10 shrink-0">{session.time}</span>
									<Coffee aria-hidden="true" className="size-3.5" />
									<span>{session.label}</span>
									<span aria-hidden="true" className="h-px flex-1 bg-outline" />
								</motion.li>
							) : (
								<motion.li
									key={`${session.time}-${session.title}`}
									variants={itemVariants}
									whileHover={{ x: 4 }}
									className="flex items-center gap-3 rounded-xl border border-outline p-3"
								>
									<span className="w-10 shrink-0 text-xs text-on-surface-muted">
										{session.time}
									</span>
									<span
										aria-hidden="true"
										className={cn("h-9 w-1 shrink-0 rounded-full", session.bar)}
									/>
									<div className="min-w-0 flex-1">
										<p className="truncate text-sm font-semibold text-on-surface">
											{session.title}
										</p>
										<p className="text-xs text-on-surface-muted">
											{session.course}
										</p>
									</div>
									<span className="shrink-0 rounded-full bg-surface-container-low px-2 py-1 text-[11px] text-on-surface-muted">
										{session.minutes} min
									</span>
								</motion.li>
							),
						)}
					</motion.ol>
				</div>

				<motion.ul
					className="mt-5 flex gap-2 overflow-x-auto pb-1"
					aria-label="Plan features"
					initial="hidden"
					animate="visible"
					variants={{
						visible: {
							transition: { staggerChildren: 0.07, delayChildren: 0.55 },
						},
					}}
				>
					{chips.map((chip) => (
						<motion.li
							key={chip}
							variants={{
								hidden: { opacity: 0, y: 10 },
								visible: { opacity: 1, y: 0 },
							}}
							whileHover={{ y: -2 }}
							className="shrink-0 rounded-full bg-black/35 px-3.5 py-1.5 text-xs font-medium text-white backdrop-blur-sm"
						>
							{chip}
						</motion.li>
					))}
				</motion.ul>
			</motion.div>
			<figcaption className="mt-3 text-xs text-on-surface-muted">
				Sample plan — illustrative data, not a live account.
			</figcaption>
		</figure>
	);
}
