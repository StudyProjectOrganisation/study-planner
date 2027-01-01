"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Mail, Sparkles } from "lucide-react";
import { useState } from "react";
import { Highlight } from "../_components/Highlight";
import { SectionBadge } from "../_components/SectionBadge";
import { TestimonialCard } from "../_components/TestimonialCard";

const testimonials = [
	{
		name: "Alex Morgan",
		subtitle: "Student, University of San Diego",
		rating: "5.0",
		quote:
			"Study Planner has completely changed the way I study. It helps me reduce procrastination, and I actually feel confident going into exams. Studying feels more structured and less overwhelming now.",
	},
	{
		name: "Priya Nair",
		subtitle: "High school student, Grade 11",
		rating: "5.0",
		quote:
			"I used to spend Sunday nights just listing everything I had to learn. Now the week is already planned into blocks — I just open it and start.",
	},
	{
		name: "Tom Alvarez",
		subtitle: "Tutor, Test prep",
		rating: "5.0",
		quote:
			"I can see exactly which topics my students are behind on and how much time each one really needs. The balanced blocks keep sessions focused.",
	},
];

export function TestimonialsSection() {
	const [index, setIndex] = useState(0);
	const [direction, setDirection] = useState(1);
	const total = testimonials.length;
	const go = (dir: 1 | -1) => {
		setDirection(dir);
		setIndex((i) => (i + dir + total) % total);
	};
	const active = testimonials[index];

	return (
		<section
			aria-label="Testimonials"
			className="px-4 pb-16 sm:px-6 sm:pb-28 lg:px-8"
		>
			<div className="relative text-center">
				<Sparkles
					aria-hidden="true"
					className="absolute left-[8%] top-16 hidden size-10 -rotate-12 text-primary md:block"
					strokeWidth={1.5}
				/>
				<Mail
					aria-hidden="true"
					className="absolute bottom-4 right-[8%] hidden size-10 rotate-6 text-outline-strong md:block"
					strokeWidth={1.5}
				/>
				<SectionBadge>Testimonials</SectionBadge>
				<h2 className="mt-5 font-heading text-[clamp(1.9rem,3.8vw,2.9rem)] font-semibold tracking-[-0.01em] text-on-surface">
					What <Highlight tone="orange">people</Highlight> are saying
				</h2>

				<div className="relative mx-auto mt-10 w-full max-w-[380px] sm:mt-12">
					<div
						aria-hidden="true"
						className="absolute inset-0 -rotate-3 translate-y-3 rounded-[24px] bg-white/50 shadow-sm sm:-rotate-6"
					/>
					<div
						aria-hidden="true"
						className="absolute inset-0 rotate-3 translate-y-3 rounded-[24px] bg-white/50 shadow-sm sm:rotate-6"
					/>
					<div className="relative">
						<AnimatePresence mode="wait" initial={false} custom={direction}>
							<motion.div
								key={active.name}
								custom={direction}
								initial={{ opacity: 0, x: 44 * direction }}
								animate={{ opacity: 1, x: 0 }}
								exit={{ opacity: 0, x: -44 * direction }}
								transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
							>
								<TestimonialCard {...active} tone={index} />
							</motion.div>
						</AnimatePresence>
					</div>
				</div>

				<div className="mt-8 flex items-center justify-center gap-3">
					<motion.button
						type="button"
						whileTap={{ scale: 0.88 }}
						onClick={() => go(-1)}
						aria-label="Previous testimonial"
						className="flex size-11 items-center justify-center rounded-full bg-white text-on-surface shadow-[0_2px_10px_rgba(11,13,26,0.10)] transition-colors hover:bg-inverse-surface hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary motion-reduce:transition-none"
					>
						<ArrowLeft aria-hidden="true" className="size-4.5" />
					</motion.button>
					<motion.button
						type="button"
						whileTap={{ scale: 0.88 }}
						onClick={() => go(1)}
						aria-label="Next testimonial"
						className="flex size-11 items-center justify-center rounded-full bg-white text-on-surface shadow-[0_2px_10px_rgba(11,13,26,0.10)] transition-colors hover:bg-inverse-surface hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary motion-reduce:transition-none"
					>
						<ArrowRight aria-hidden="true" className="size-4.5" />
					</motion.button>
				</div>
				<p className="sr-only" aria-live="polite">
					Testimonial {index + 1} of {total}: {active.name}
				</p>
			</div>
		</section>
	);
}
