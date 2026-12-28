import { FaqItem } from "../_components/FaqItem";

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

export function FaqSection() {
	return (
		<section
			id="faq"
			className="scroll-mt-24 border-t border-outline py-16 sm:py-20 lg:py-24"
		>
			<div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-10 px-5 sm:px-8 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)] lg:gap-16 lg:px-12">
				<div>
					<p className="type-label-sm font-medium text-primary">FAQ</p>
					<h2 className="mt-4 type-headline-lg text-balance text-on-surface">
						Questions, answered.
					</h2>
					<p className="mt-4 max-w-[360px] type-body-lg text-on-surface-muted">
						Everything you might want to know before you upload your first
						syllabus.
					</p>
				</div>

				<div className="border-t border-outline">
					{faqs.map((faq) => (
						<FaqItem key={faq.question} {...faq} />
					))}
				</div>
			</div>
		</section>
	);
}
