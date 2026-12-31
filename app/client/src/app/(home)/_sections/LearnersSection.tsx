import {
	BookOpen,
	CalendarDays,
	FileText,
	Sparkles,
	Target,
} from "lucide-react";
import { Avatar } from "../_components/Avatar";
import { Highlight } from "../_components/Highlight";
import { Reveal } from "../_components/Reveal";
import { SectionBadge } from "../_components/SectionBadge";

const card =
	"h-full rounded-[24px] bg-white p-5 shadow-[0_1px_3px_rgba(11,13,26,0.07)] sm:p-6";
const heading = "text-[15px] font-medium leading-snug text-on-surface";

/** "Who we have helped" bento grid (video beat 5), adapted to Study Planner learners. */
export function LearnersSection() {
	return (
		<section
			aria-label="Who Study Planner helps"
			className="px-4 pb-16 sm:px-6 sm:pb-28 lg:px-8"
		>
			<Reveal className="text-center">
				<SectionBadge>For every learner</SectionBadge>
				<h2 className="mt-5 font-heading text-[clamp(1.9rem,3.8vw,2.9rem)] font-semibold tracking-[-0.01em] text-on-surface">
					<Highlight tone="peach" delay={0.15}>
						Who
					</Highlight>{" "}
					we have helped
				</h2>
			</Reveal>

			<div className="mt-8 grid gap-4 sm:mt-10 sm:grid-cols-2 md:grid-cols-3">
				{/* photo tile → study-group tile */}
				<Reveal className="sm:col-span-2 md:col-span-1">
					<div
						className={`${card} relative flex min-h-[170px] flex-col sm:min-h-[190px] justify-between overflow-hidden bg-[linear-gradient(150deg,var(--inverse-surface-hover),var(--primary))]`}
					>
						<p className="text-white">
							<span className="block text-xs uppercase tracking-[0.08em] text-white/70">
								Study groups
							</span>
							<span className="mt-1 block text-base font-semibold">
								Planning the week together
							</span>
						</p>
						<div className="mt-6 flex -space-x-2">
							<Avatar name="Amara Chen" tone={0} />
							<Avatar name="Leo Park" tone={1} />
							<Avatar name="Maya Rao" tone={2} />
							<Avatar name="Jonas Weber" tone={3} />
						</div>
					</div>
				</Reveal>

				<Reveal delay={0.08}>
					<div
						className={`${card} relative flex min-h-[170px] flex-col sm:min-h-[190px] items-center overflow-hidden text-center`}
					>
						<p className={heading}>
							Students preparing for{" "}
							<Highlight tone="orange" delay={0.2}>
								exam season
							</Highlight>
						</p>
						<span className="mt-5 flex size-14 items-center justify-center rounded-full bg-surface-container-low text-on-surface shadow-inner">
							<FileText
								aria-hidden="true"
								className="size-6"
								strokeWidth={1.75}
							/>
						</span>
						<span
							aria-hidden="true"
							className="absolute left-[18%] top-[52%] flex size-10 -rotate-6 items-center justify-center rounded-xl bg-primary text-white shadow-md max-sm:hidden"
						>
							<Target className="size-5" />
						</span>
						<span
							aria-hidden="true"
							className="absolute right-[18%] top-[48%] flex size-10 rotate-6 items-center justify-center rounded-xl bg-highlight-teal text-on-surface shadow-md max-sm:hidden"
						>
							<BookOpen className="size-5" />
						</span>
						<span
							aria-hidden="true"
							className="absolute bottom-[16%] left-[26%] flex size-10 rotate-3 items-center justify-center rounded-xl bg-white text-highlight-orange shadow-md ring-1 ring-outline max-sm:hidden"
						>
							<CalendarDays className="size-5" />
						</span>
						<span
							aria-hidden="true"
							className="absolute bottom-[14%] right-[24%] flex size-10 -rotate-3 items-center justify-center rounded-xl bg-highlight-orange text-white shadow-md max-sm:hidden"
						>
							<Sparkles className="size-5" />
						</span>
					</div>
				</Reveal>

				{/* portrait tile */}
				<Reveal delay={0.16}>
					<div
						className={`${card} flex min-h-[170px] flex-col sm:min-h-[190px] items-center justify-center bg-[linear-gradient(150deg,var(--accent-purple),var(--accent-violet))] text-center text-white`}
					>
						<Avatar name="Sofia Lima" tone={4} className="size-16 text-lg" />
						<p className="mt-3 text-sm font-medium">Final-year student</p>
						<p className="mt-1 max-w-[200px] text-xs text-white/75">
							Five courses, one balanced week plan.
						</p>
					</div>
				</Reveal>

				<Reveal>
					<div className={card}>
						<p className={heading}>
							Students with Learning{" "}
							<Highlight tone="teal" delay={0.15}>
								Challenges
							</Highlight>{" "}
							(e.g. ADHD)
						</p>
						<div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
							<span className="rounded-lg bg-highlight-teal px-4 py-2 text-sm font-medium text-on-surface">
								Anxiety
							</span>
							<span className="rounded-lg bg-highlight-orange px-4 py-2 text-sm font-medium text-white">
								Distraction
							</span>
							<span className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white">
								ADHD
							</span>
							<span className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white">
								Stress
							</span>
						</div>
						<p className="mt-5 text-center text-xs text-on-surface-muted">
							Short blocks, clear next steps, calmer weeks.
						</p>
					</div>
				</Reveal>

				<Reveal delay={0.08}>
					<div
						className={`${card} relative flex min-h-[170px] flex-col sm:min-h-[190px] items-center overflow-hidden text-center`}
					>
						<p className={heading}>
							<Highlight tone="blue" delay={0.15}>
								University
							</Highlight>{" "}
							Students and High School Students
						</p>
						<div aria-hidden="true" className="relative mt-6 size-[150px]">
							<span className="absolute inset-0 rounded-full border border-outline" />
							<span className="absolute inset-6 rounded-full border border-outline" />
							<span className="absolute left-1/2 top-1/2 flex size-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[linear-gradient(135deg,var(--highlight-teal),var(--primary))] text-white shadow-md">
								<Sparkles className="size-6" />
							</span>
							<span className="absolute -top-1 left-[38%]">
								<Avatar
									name="Ana Novak"
									tone={0}
									className="size-9 text-[10px]"
								/>
							</span>
							<span className="absolute right-0 top-[30%]">
								<Avatar
									name="Ben Osei"
									tone={1}
									className="size-9 text-[10px]"
								/>
							</span>
							<span className="absolute bottom-[6%] right-[16%]">
								<Avatar
									name="Amara Chen"
									tone={2}
									className="size-9 text-[10px]"
								/>
							</span>
							<span className="absolute bottom-[6%] left-[14%]">
								<Avatar
									name="Leo Park"
									tone={3}
									className="size-9 text-[10px]"
								/>
							</span>
							<span className="absolute left-0 top-[30%]">
								<Avatar
									name="Maya Rao"
									tone={4}
									className="size-9 text-[10px]"
								/>
							</span>
						</div>
					</div>
				</Reveal>

				<Reveal delay={0.16}>
					<div className={card}>
						<p className={heading}>
							<Highlight tone="blue" delay={0.15}>
								Students
							</Highlight>{" "}
							working with Human Tutors and Test Prep Companies
						</p>
						<div className="mt-7 flex items-center justify-center gap-5">
							<Avatar name="Jonas Weber" tone={1} className="size-12 text-sm" />
							<span
								aria-hidden="true"
								className="flex size-9 items-center justify-center rounded-full bg-primary text-xs font-bold text-white"
							>
								&lt;&gt;
							</span>
							<Avatar name="Sofia Lima" tone={3} className="size-12 text-sm" />
						</div>
					</div>
				</Reveal>

				<Reveal className="sm:col-span-2 md:col-span-2" delay={0.08}>
					<div className={card}>
						<p className={heading}>
							Tutors looking{" "}
							<Highlight tone="yellow" delay={0.15}>
								to keep track
							</Highlight>{" "}
							of their students against the material
						</p>
						<div
							aria-hidden="true"
							className="mt-6 flex flex-wrap justify-center gap-1.5 sm:gap-2"
						>
							{["Amara Chen", "Leo Park", "Maya Rao", "Jonas Weber"].map(
								(name, i) => (
									<span
										key={name}
										className="flex flex-col items-center gap-1.5 rounded-2xl bg-background p-3 shadow-sm transition-transform duration-200 hover:-translate-y-1.5 sm:gap-2 sm:p-4"
										style={{
											transform: `rotate(${(i - 1.5) * 4}deg) translateY(${Math.abs(i - 1.5) * 5}px)`,
										}}
									>
										<Avatar
											name={name}
											tone={i}
											className="size-10 text-xs sm:size-12 sm:text-sm"
										/>
										<span className="text-[11px] text-on-surface-muted">
											{name.split(" ")[0]}
										</span>
									</span>
								),
							)}
						</div>
					</div>
				</Reveal>
			</div>
		</section>
	);
}
