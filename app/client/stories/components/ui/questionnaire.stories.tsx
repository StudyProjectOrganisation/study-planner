import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";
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
} from "../../../src/components/ui/questionnaire";

function StudyQuestionnaire() {
	return (
		<Questionnaire
			className="w-96"
			onSubmit={(event) => {
				event.preventDefault();
			}}
		>
			<QuestionnaireProgress />
			<QuestionnaireItem name="goal" required>
				<QuestionnaireTitle>What are you studying for?</QuestionnaireTitle>
				<QuestionnaireDescription>
					Pick the closest one — you can change it later.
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
					<QuestionnaireChoice value="self-study">
						Self-study
					</QuestionnaireChoice>
				</QuestionnaireChoices>
				<QuestionnaireActions>
					<QuestionnairePrevious />
					<QuestionnaireNext />
				</QuestionnaireActions>
			</QuestionnaireItem>
			<QuestionnaireItem name="note">
				<QuestionnaireTitle>Anything we should know?</QuestionnaireTitle>
				<QuestionnaireDescription>
					Optional — skip if you have nothing to add.
				</QuestionnaireDescription>
				<QuestionnaireInput
					aria-label="Notes for your plan"
					placeholder="e.g. mornings work best"
				/>
				<QuestionnaireActions>
					<QuestionnairePrevious />
					<QuestionnaireSkip />
					<QuestionnaireNext />
				</QuestionnaireActions>
			</QuestionnaireItem>
			<QuestionnaireItem name="hours" required>
				<QuestionnaireTitle>How many hours do you have?</QuestionnaireTitle>
				<QuestionnaireError />
				<QuestionnaireChoices>
					<QuestionnaireChoice value="2">2 hours a week</QuestionnaireChoice>
					<QuestionnaireChoice value="5">5 hours a week</QuestionnaireChoice>
					<QuestionnaireChoice value="10">10+ hours a week</QuestionnaireChoice>
				</QuestionnaireChoices>
				<QuestionnaireActions>
					<QuestionnairePrevious />
					<QuestionnaireSubmit />
				</QuestionnaireActions>
			</QuestionnaireItem>
		</Questionnaire>
	);
}

const meta = {
	title: "Components/UI/Questionnaire",
	component: StudyQuestionnaire,
} satisfies Meta<typeof StudyQuestionnaire>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);

		await expect(canvas.getByRole("progressbar")).toHaveAttribute(
			"aria-valuetext",
			"Question 1 of 3",
		);

		// Required question blocks navigation until answered.
		await userEvent.click(canvas.getByRole("button", { name: "Next" }));
		// Every required item renders this error, but only the invalid one
		// is exposed as an alert (the others stay hidden).
		await expect(
			canvas.getByRole("alert", { name: "Choose an answer to continue." }),
		).toBeVisible();

		await userEvent.click(canvas.getByText("An exam"));
		await userEvent.click(canvas.getByRole("button", { name: "Next" }));
		await expect(canvas.getByRole("progressbar")).toHaveAttribute(
			"aria-valuetext",
			"Question 2 of 3",
		);

		// Optional question can be skipped.
		await userEvent.click(canvas.getByRole("button", { name: "Skip" }));
		await expect(canvas.getByRole("progressbar")).toHaveAttribute(
			"aria-valuetext",
			"Question 3 of 3",
		);
		await expect(canvas.getByRole("button", { name: "Submit" })).toBeVisible();
	},
};

export const MultipleChoice: Story = {
	render: () => (
		<Questionnaire
			className="w-96"
			onSubmit={(event) => event.preventDefault()}
		>
			<QuestionnaireProgress />
			<QuestionnaireItem name="topics" multiple required>
				<QuestionnaireTitle>Which topics feel hardest?</QuestionnaireTitle>
				<QuestionnaireDescription>
					Select all that apply.
				</QuestionnaireDescription>
				<QuestionnaireError />
				<QuestionnaireChoices>
					<QuestionnaireChoice value="eigenvalues">
						Eigenvalues
					</QuestionnaireChoice>
					<QuestionnaireChoice value="gradients">
						Gradient descent
					</QuestionnaireChoice>
					<QuestionnaireChoice value="sql">SQL joins</QuestionnaireChoice>
				</QuestionnaireChoices>
				<QuestionnaireActions>
					<QuestionnaireSubmit>Finish</QuestionnaireSubmit>
				</QuestionnaireActions>
			</QuestionnaireItem>
		</Questionnaire>
	),
};
