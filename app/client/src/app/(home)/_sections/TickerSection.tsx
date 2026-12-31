import { Reveal } from "../_components/Reveal";
import { SubjectTicker } from "../_components/SubjectTicker";

/** The three ticker bars under the hero (video): example topics → category. */
export function TickerSection() {
	return (
		<section
			aria-label="What Study Planner works with"
			className="space-y-3 px-4 pt-4 sm:px-6 lg:px-8"
		>
			<Reveal x={-48} y={0}>
				<SubjectTicker
					before={["Eigenvalues", "Gradient descent", "SQL joins"]}
					pill={{ label: "Any course PDF", tone: "blue" }}
					after={["Probability", "Regression", "Physics"]}
				/>
			</Reveal>
			<Reveal x={48} y={0} delay={0.1}>
				<SubjectTicker
					before={["Syllabi", "Lecture notes", "Slide decks"]}
					pill={{ label: "Topics extracted", tone: "orange" }}
					after={["Chapters", "Concepts", "Problems"]}
				/>
			</Reveal>
			<Reveal x={-48} y={0} delay={0.2}>
				<SubjectTicker
					before={["45 min", "90 min", "Breaks"]}
					pill={{ label: "A plan that fits", tone: "yellow" }}
					after={["Week view", "Reviews", "Progress"]}
				/>
			</Reveal>
		</section>
	);
}
