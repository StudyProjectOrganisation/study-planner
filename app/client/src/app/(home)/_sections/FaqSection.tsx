"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import { FaqItem } from "../_components/FaqItem";
import { Highlight } from "../_components/Highlight";
import { Reveal } from "../_components/Reveal";
import { SectionBadge } from "../_components/SectionBadge";

const faqs = [
	{
		question: "What can I upload?",
		answer:
			"Course PDFs: syllabi, lecture notes and slide decks. Study Planner reads the document to find the course title and pulls out the study topics it covers.",
	},
	{
		question: "How are time estimates made?",
		answer:
			"Each topic is read in context and given a realistic estimate in minutes. Long topics are split into parts so they fit comfortably inside a single study block.",
	},
	{
		question: "What is a study block?",
		answer:
			"A focused session of at most 90 minutes. Topics are packed together up to that limit, with a 15-minute break scheduled before the next block.",
	},
	{
		question: "Can I plan more than one course at once?",
		answer:
			"Yes. Topics from every course you add are collected in one plan, and related topics from different courses are grouped together when they are similar.",
	},
	{
		question: "Do I need to build the schedule myself?",
		answer:
			"No. Once your topics and time estimates are ready, Study Planner packs them into blocks and spreads them across the week for you. You just open the plan and start the next block.",
	},
];

const visibleCount = 3;

export function FaqSection() {
	const [expanded, setExpanded] = useState(false);
	const shown = expanded ? faqs : faqs.slice(0, visibleCount);

	return (
		<section
			id="faq"
			className="scroll-mt-24 px-4 pb-16 sm:px-6 sm:pb-28 lg:px-8"
		>
			<div className="mx-auto max-w-[820px] text-center">
				<Reveal>
					<SectionBadge>FAQs</SectionBadge>
					<h2 className="mt-5 font-heading text-[clamp(1.9rem,3.8vw,2.9rem)] font-semibold tracking-[-0.01em] text-on-surface">
						Frequently asked{" "}
						<Highlight tone="orange" delay={0.15}>
							questions
						</Highlight>
					</h2>
				</Reveal>

				<div className="mt-8 space-y-3 text-left sm:mt-10">
					{shown.map((faq) => (
						<FaqItem key={faq.question} {...faq} />
					))}
				</div>

				<motion.button
					type="button"
					whileTap={{ scale: 0.96 }}
					aria-expanded={expanded}
					onClick={() => setExpanded((v) => !v)}
					className="mt-8 inline-flex h-11 w-full items-center justify-center rounded-full bg-inverse-surface px-7 text-sm font-medium text-white transition-colors hover:bg-inverse-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none sm:w-auto sm:min-w-[150px]"
				>
					{expanded ? "View less" : "View more"}
				</motion.button>
			</div>
		</section>
	);
}
