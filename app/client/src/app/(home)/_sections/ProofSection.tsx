"use client";

import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { Avatar } from "../_components/Avatar";
import { SectionBadge } from "../_components/SectionBadge";

const arcAvatars = [
	{
		name: "Amara Chen",
		tone: 0,
		className: "left-[2%] top-12 sm:left-[16%] sm:top-10",
		size: "size-9 text-[10px] sm:size-11 sm:text-xs",
	},
	{
		name: "Leo Park",
		tone: 1,
		className: "left-[20%] top-6 sm:left-[31%] sm:top-3",
		size: "size-8 text-[10px] sm:size-9 sm:text-xs",
	},
	{
		name: "Maya Rao",
		tone: 2,
		className: "left-[38%] top-2 sm:left-[47%] sm:top-0",
		size: "size-11 text-xs sm:size-14 sm:text-sm",
	},
	{
		name: "Jonas Weber",
		tone: 3,
		className: "left-[58%] top-5 sm:left-[63%] sm:top-5",
		size: "size-8 text-[10px] sm:size-9 sm:text-xs",
	},
	{
		name: "Sofia Lima",
		tone: 4,
		className: "left-[78%] top-12 sm:left-[76%] sm:top-12",
		size: "size-9 text-[10px] sm:size-11 sm:text-xs",
	},
	{
		name: "Ben Osei",
		tone: 1,
		className: "left-[26%] top-16 sm:left-[38%] sm:top-16",
		size: "size-8 text-[10px] sm:size-10 sm:text-xs",
	},
	{
		name: "Ana Novak",
		tone: 3,
		className: "left-[64%] top-16 sm:left-[58%] sm:top-14",
		size: "size-8 text-[10px] sm:size-10 sm:text-xs",
	},
];

/** Dotted-globe arc with student avatars over a centred card (video: "Over 35+ schools…"). */
export function ProofSection() {
	return (
		<section
			aria-label="What Study Planner does"
			className="px-4 pb-16 sm:px-6 sm:pb-28 lg:px-8"
		>
			<div className="relative overflow-hidden pt-8 pb-10 sm:pt-10">
				{/* dotted globe arc */}
				<motion.div
					aria-hidden="true"
					className="absolute left-1/2 top-0 h-[280px] w-[640px] max-w-none -translate-x-1/2 rounded-[50%] bg-[radial-gradient(var(--primary)_2.2px,transparent_2.6px)] [background-size:14px_14px] [mask-image:radial-gradient(closest-side,black,transparent)] opacity-60"
					initial={{ opacity: 0, scale: 0.9 }}
					whileInView={{ opacity: 0.6, scale: 1 }}
					viewport={{ once: true, margin: "-80px" }}
					transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
				/>
				{/* avatars pop in along the arc; -40px margin so edge avatars still intersect the root on mobile */}
				<div
					aria-hidden="true"
					className="pointer-events-none absolute inset-x-0 top-0 h-[160px] sm:h-[200px]"
				>
					{arcAvatars.map((avatar, i) => (
						<motion.span
							key={avatar.name}
							className={`absolute ${avatar.className}`}
							initial={{ opacity: 0, scale: 0, y: 12 }}
							whileInView={{ opacity: 1, scale: 1, y: 0 }}
							viewport={{ once: true, margin: "-40px" }}
							transition={{
								type: "spring",
								stiffness: 260,
								damping: 18,
								delay: 0.15 + i * 0.09,
							}}
						>
							<Avatar
								name={avatar.name}
								tone={avatar.tone}
								className={`${avatar.size} shadow-md`}
							/>
						</motion.span>
					))}
				</div>

				<motion.div
					className="relative mx-auto mt-[104px] max-w-[620px] rounded-[24px] bg-white px-5 py-8 text-center shadow-[0_12px_40px_rgba(11,13,26,0.08)] sm:mt-[130px] sm:rounded-[28px] sm:px-12 sm:py-10"
					initial={{ opacity: 0, y: 36 }}
					whileInView={{ opacity: 1, y: 0 }}
					viewport={{ once: true, margin: "-80px" }}
					transition={{ duration: 0.6, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
				>
					<SectionBadge>From syllabus to study session</SectionBadge>
					<h2 className="mt-5 font-heading text-[clamp(1.8rem,3.6vw,2.6rem)] font-semibold leading-[1.15] tracking-[-0.01em] text-on-surface">
						Every course, in one calm plan
					</h2>

					<div className="mt-8 flex items-start justify-between gap-4 rounded-[20px] bg-background p-4 text-left sm:gap-6 sm:p-6">
						<div>
							<p className="text-sm font-semibold text-on-surface">
								Study Planner
							</p>
							<ol className="mt-2 list-decimal space-y-1.5 pl-4 text-sm leading-relaxed text-on-surface-muted">
								<li>Extracts the topics from your course PDFs;</li>
								<li>estimates a realistic time for every topic;</li>
								<li>builds balanced blocks around your week.</li>
							</ol>
						</div>
						<motion.span
							className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,var(--highlight-teal),var(--primary))] text-white sm:size-12"
							whileHover={{ rotate: 12, scale: 1.08 }}
							transition={{ type: "spring", stiffness: 300, damping: 16 }}
						>
							<Sparkles
								aria-hidden="true"
								className="size-5 sm:size-6"
								strokeWidth={2}
							/>
						</motion.span>
					</div>
				</motion.div>
			</div>
		</section>
	);
}
