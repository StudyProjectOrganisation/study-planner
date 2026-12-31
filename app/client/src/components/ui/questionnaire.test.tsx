import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
	Questionnaire,
	QuestionnaireActions,
	QuestionnaireChoice,
	QuestionnaireChoiceDescription,
	QuestionnaireChoices,
	QuestionnaireDescription,
	QuestionnaireError,
	QuestionnaireInput,
	QuestionnaireItem,
	QuestionnaireNext,
	QuestionnairePrevious,
	QuestionnaireProgress,
	QuestionnaireSkip,
	QuestionnaireSubmit,
	QuestionnaireTitle,
} from "./questionnaire";

function SampleQuestionnaire({
	onSubmit,
}: {
	onSubmit?: (event: React.FormEvent) => void;
}) {
	return (
		<Questionnaire onSubmit={onSubmit}>
			<QuestionnaireProgress />
			<QuestionnaireItem name="goal" required>
				<QuestionnaireTitle>What are you studying for?</QuestionnaireTitle>
				<QuestionnaireDescription>
					Pick the closest one.
				</QuestionnaireDescription>
				<QuestionnaireError />
				<QuestionnaireChoices>
					<QuestionnaireChoice value="exam">
						An exam
						<QuestionnaireChoiceDescription>
							A deadline is coming up.
						</QuestionnaireChoiceDescription>
					</QuestionnaireChoice>
					<QuestionnaireChoice value="coursework">
						Coursework
					</QuestionnaireChoice>
				</QuestionnaireChoices>
				<QuestionnaireActions>
					<QuestionnairePrevious />
					<QuestionnaireNext />
				</QuestionnaireActions>
			</QuestionnaireItem>
			<QuestionnaireItem name="hours" required>
				<QuestionnaireTitle>How many hours do you have?</QuestionnaireTitle>
				<QuestionnaireInput
					aria-label="Hours per week"
					placeholder="Hours per week"
				/>
				<QuestionnaireActions>
					<QuestionnairePrevious />
					<QuestionnaireSubmit />
				</QuestionnaireActions>
			</QuestionnaireItem>
		</Questionnaire>
	);
}

describe("Questionnaire", () => {
	it("renders progress and the first question", () => {
		render(<SampleQuestionnaire />);

		expect(screen.getByRole("progressbar").getAttribute("aria-valuetext")).toBe(
			"Question 1 of 2",
		);
		expect(screen.getByText("What are you studying for?")).toBeTruthy();
		expect(screen.getByText("A deadline is coming up.")).toBeTruthy();
	});

	it("blocks Next on an unanswered required question and shows the error", () => {
		render(<SampleQuestionnaire />);

		fireEvent.click(screen.getByRole("button", { name: "Next" }));

		expect(screen.getByRole("progressbar").getAttribute("aria-valuetext")).toBe(
			"Question 1 of 2",
		);
		expect(screen.getByText("Choose an answer to continue.")).toBeTruthy();
	});

	it("advances after answering and submits the form on the last question", () => {
		const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
		render(<SampleQuestionnaire onSubmit={onSubmit} />);

		fireEvent.click(screen.getByText("An exam"));
		fireEvent.click(screen.getByRole("button", { name: "Next" }));

		expect(screen.getByRole("progressbar").getAttribute("aria-valuetext")).toBe(
			"Question 2 of 2",
		);

		fireEvent.change(screen.getByLabelText("Hours per week"), {
			target: { value: "5" },
		});
		fireEvent.click(screen.getByRole("button", { name: "Submit" }));

		expect(onSubmit).toHaveBeenCalledOnce();
	});

	it("goes back to the previous question", () => {
		render(<SampleQuestionnaire />);

		fireEvent.click(screen.getByText("Coursework"));
		fireEvent.click(screen.getByRole("button", { name: "Next" }));
		fireEvent.click(screen.getByRole("button", { name: "Previous" }));

		expect(screen.getByRole("progressbar").getAttribute("aria-valuetext")).toBe(
			"Question 1 of 2",
		);
	});

	it("renders a Skip action for optional questions", () => {
		render(
			<Questionnaire>
				<QuestionnaireItem name="note">
					<QuestionnaireTitle>Anything else?</QuestionnaireTitle>
					<QuestionnaireActions>
						<QuestionnaireSkip />
					</QuestionnaireActions>
				</QuestionnaireItem>
			</Questionnaire>,
		);

		expect(screen.getByRole("button", { name: "Skip" })).toBeTruthy();
	});
});
