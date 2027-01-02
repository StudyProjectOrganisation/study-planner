import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { QueryProvider } from "@/lib/query-provider";
import {
	getPlannerStatus,
	sendPlannerMessage,
	uploadPlannerPdf,
} from "../_hooks/planner/hook";
import { PlannerSection } from "./PlannerSection";

vi.mock("../_hooks/planner/hook", () => ({
	getPlannerStatus: vi.fn(),
	sendPlannerMessage: vi.fn(),
	uploadPlannerPdf: vi.fn(),
}));

const mockedStatus = vi.mocked(getPlannerStatus);
const mockedSend = vi.mocked(sendPlannerMessage);
const mockedUpload = vi.mocked(uploadPlannerPdf);

function renderSection() {
	return render(<PlannerSection />, {
		wrapper: ({ children }: { children: ReactNode }) => (
			<QueryProvider>{children}</QueryProvider>
		),
	});
}

describe("PlannerSection", () => {
	beforeEach(() => {
		mockedStatus.mockReset();
		mockedSend.mockReset();
		mockedUpload.mockReset();
		mockedStatus.mockResolvedValue({ ok: true, model: "llama3.2" });
	});

	it("renders the empty state with mode filters and starter prompts", async () => {
		renderSection();

		// The section shows a skeleton until the status query resolves.
		await screen.findByRole("heading", { name: "Conversation" });
		expect(screen.getByRole("heading", { name: "Planner" })).toBeTruthy();
		expect(screen.getByRole("heading", { name: "Conversation" })).toBeTruthy();
		expect(screen.getByLabelText("Message the planner")).toBeTruthy();
		expect(screen.getByRole("button", { name: "Exam plan" })).toBeTruthy();
		expect(screen.getByRole("button", { name: "PDF plan" })).toBeTruthy();
		expect(screen.getByRole("button", { name: "Ask" })).toBeTruthy();
		// "No messages yet" also appears in the aria-live conversation label.
		expect(screen.getByText(/or ask a question using the form/)).toBeTruthy();
		await waitFor(() => expect(screen.getByText(/llama3.2/)).toBeTruthy());
	});

	it("keeps send disabled until text is typed, then sends and renders the reply", async () => {
		mockedSend.mockResolvedValue({
			reply: "Here is your plan.",
			mode: "exam-plan",
			plan: null,
			subjectId: null,
			topicsCreated: 0,
			uploadId: null,
		});
		renderSection();

		const sendButton = await screen.findByRole("button", {
			name: "Send message",
		});
		expect(sendButton).toHaveProperty("disabled", true);

		fireEvent.change(screen.getByLabelText("Message the planner"), {
			target: { value: "Plan eigenvalues for me" },
		});
		expect(sendButton).toHaveProperty("disabled", false);

		fireEvent.click(sendButton);

		await waitFor(() =>
			expect(screen.getByText("Here is your plan.")).toBeTruthy(),
		);
		expect(mockedSend).toHaveBeenCalledWith(
			expect.objectContaining({
				message: "Plan eigenvalues for me",
				mode: "exam-plan",
			}),
			expect.anything(),
		);
	});

	it("renders a plan card with blocks and a save action", async () => {
		mockedSend.mockResolvedValue({
			reply: "I found 2 topics.",
			mode: "exam-plan",
			plan: {
				title: "Linear Algebra",
				totalMinutes: 105,
				blocks: [
					{
						id: "focus-1",
						kind: "focus",
						minutes: 105,
						topics: [
							{ title: "Eigenvalues", minutes: 45 },
							{ title: "PCA", minutes: 60 },
						],
					},
					{ id: "break-1", kind: "break", minutes: 15, topics: [] },
				],
			},
			subjectId: null,
			topicsCreated: 0,
			uploadId: null,
		});
		renderSection();

		fireEvent.change(await screen.findByLabelText("Message the planner"), {
			target: { value: "Linear Algebra: eigenvalues, PCA" },
		});
		fireEvent.click(screen.getByRole("button", { name: "Send message" }));

		await waitFor(() =>
			expect(screen.getByText("Linear Algebra")).toBeTruthy(),
		);
		expect(screen.getByText("Eigenvalues")).toBeTruthy();
		expect(screen.getByText("Break · 15 min")).toBeTruthy();
		expect(
			screen.getByRole("button", { name: "Save plan to my courses" }),
		).toBeTruthy();
	});

	it("shows a friendly error when the assistant is offline", async () => {
		mockedSend.mockRejectedValue(
			Object.assign(new Error("Request failed with status code 502"), {
				response: { status: 502 },
			}),
		);
		renderSection();

		fireEvent.change(await screen.findByLabelText("Message the planner"), {
			target: { value: "Hi" },
		});
		fireEvent.click(screen.getByRole("button", { name: "Send message" }));

		await waitFor(() => expect(screen.getByRole("alert")).toBeTruthy());
		expect(screen.getByRole("alert").textContent).toContain("not running");
	});
});
