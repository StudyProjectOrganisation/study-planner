import {
	fireEvent,
	render,
	screen,
	waitFor,
	within,
} from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { QueryProvider } from "@/lib/query-provider";
import {
	deleteChatSession,
	getChatSession,
	getChatSessions,
	getPlannerStatus,
	sendPlannerMessage,
	updateChatSession,
	uploadPlannerPdf,
} from "../_hooks/planner/hook";
import { PlannerSection } from "./PlannerSection";

vi.mock("../_hooks/planner/hook", () => ({
	getPlannerStatus: vi.fn(),
	sendPlannerMessage: vi.fn(),
	uploadPlannerPdf: vi.fn(),
	getChatSessions: vi.fn(),
	getChatSession: vi.fn(),
	updateChatSession: vi.fn(),
	deleteChatSession: vi.fn(),
}));

const mockedStatus = vi.mocked(getPlannerStatus);
const mockedSend = vi.mocked(sendPlannerMessage);
const mockedUpload = vi.mocked(uploadPlannerPdf);
const mockedSessions = vi.mocked(getChatSessions);
const mockedSession = vi.mocked(getChatSession);
const mockedUpdateSession = vi.mocked(updateChatSession);
const mockedDeleteSession = vi.mocked(deleteChatSession);

const SESSION_ID = "11111111-1111-4111-8111-111111111111";
const OTHER_SESSION_ID = "44444444-4444-4444-8444-444444444444";
const USER_MESSAGE_ID = "22222222-2222-4222-8222-222222222222";
const ASSISTANT_MESSAGE_ID = "33333333-3333-4333-8333-333333333333";
const USER_ID = "99999999-9999-4999-8999-999999999999";

const plan = {
	title: "Linear Algebra",
	totalMinutes: 105,
	blocks: [
		{
			id: "focus-1",
			kind: "focus" as const,
			minutes: 105,
			topics: [
				{ title: "Eigenvalues", minutes: 45 },
				{ title: "PCA", minutes: 60 },
			],
		},
		{ id: "break-1", kind: "break" as const, minutes: 15, topics: [] },
	],
};

const sessionSummary = {
	id: SESSION_ID,
	userId: USER_ID,
	title: "Eigenvalues plan",
	mode: "exam-plan" as const,
	messageCount: 2,
	createdAt: "2026-01-12T09:00:00.000Z",
	updatedAt: "2026-01-12T09:10:00.000Z",
};

const otherSessionSummary = {
	...sessionSummary,
	id: OTHER_SESSION_ID,
	title: "Gradient descent basics",
	updatedAt: "2026-01-11T09:10:00.000Z",
};

const sessionDetail = {
	...sessionSummary,
	messages: [
		{
			id: USER_MESSAGE_ID,
			sessionId: SESSION_ID,
			role: "user" as const,
			content: "Plan eigenvalues",
			mode: "exam-plan" as const,
			plan: null,
			subjectId: null,
			uploadId: null,
			attachmentName: null,
			createdAt: "2026-01-12T09:05:00.000Z",
		},
		{
			id: ASSISTANT_MESSAGE_ID,
			sessionId: SESSION_ID,
			role: "assistant" as const,
			content: "Here is your plan.",
			mode: "exam-plan" as const,
			plan,
			subjectId: null,
			uploadId: null,
			attachmentName: null,
			createdAt: "2026-01-12T09:06:00.000Z",
		},
	],
};

function renderSection() {
	return render(<PlannerSection />, {
		wrapper: ({ children }: { children: ReactNode }) => (
			<QueryProvider>{children}</QueryProvider>
		),
	});
}

async function typeAndSend(message: string) {
	fireEvent.change(await screen.findByLabelText("Message the planner"), {
		target: { value: message },
	});
	fireEvent.click(screen.getByRole("button", { name: "Send message" }));
}

// jsdom has no viewport, so both the desktop rail and the (closed) mobile
// drawer render their session lists. Scope history queries to the rail. The
// rail only mounts once the planner status resolves, so wait for it.
async function historyRail() {
	const rail = await waitFor(() => {
		const node = document.querySelector("aside");
		if (!node) throw new Error("History rail not rendered yet");
		return node;
	});
	return within(rail);
}

function historyRailSync() {
	const rail = document.querySelector("aside");
	if (!rail) throw new Error("History rail not found");
	return within(rail);
}

async function openSession(title: RegExp) {
	const rail = await historyRail();
	const matches = await rail.findAllByRole("button", {
		name: title,
	});
	const button = matches[0];
	if (!button) throw new Error("Session button not found");
	fireEvent.click(button);
}

describe("PlannerSection", () => {
	beforeEach(() => {
		mockedStatus.mockReset();
		mockedSend.mockReset();
		mockedUpload.mockReset();
		mockedSessions.mockReset();
		mockedSession.mockReset();
		mockedUpdateSession.mockReset();
		mockedDeleteSession.mockReset();
		mockedStatus.mockResolvedValue({ ok: true, model: "llama3.2" });
		mockedSessions.mockResolvedValue([]);
		mockedSession.mockResolvedValue(sessionDetail);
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
			chatSessionId: SESSION_ID,
			userMessageId: USER_MESSAGE_ID,
			assistantMessageId: ASSISTANT_MESSAGE_ID,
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
			chatSessionId: SESSION_ID,
			userMessageId: USER_MESSAGE_ID,
			assistantMessageId: ASSISTANT_MESSAGE_ID,
			plan,
			subjectId: null,
			topicsCreated: 0,
			uploadId: null,
		});
		renderSection();

		await typeAndSend("Linear Algebra: eigenvalues, PCA");

		await waitFor(() =>
			expect(screen.getByText("Linear Algebra")).toBeTruthy(),
		);
		expect(screen.getByText("Eigenvalues")).toBeTruthy();
		expect(screen.getByText("Break · 15 min")).toBeTruthy();
		expect(
			screen.getByRole("button", { name: "Save plan to my courses" }),
		).toBeTruthy();
	});

	it("saves a plan in place using the existing assistant message id", async () => {
		mockedSend
			.mockResolvedValueOnce({
				reply: "I found 2 topics.",
				mode: "exam-plan",
				chatSessionId: SESSION_ID,
				userMessageId: USER_MESSAGE_ID,
				assistantMessageId: ASSISTANT_MESSAGE_ID,
				plan,
				subjectId: null,
				topicsCreated: 0,
				uploadId: null,
			})
			.mockResolvedValueOnce({
				reply: "Saved Linear Algebra to your courses.",
				mode: "exam-plan",
				chatSessionId: SESSION_ID,
				userMessageId: null,
				assistantMessageId: ASSISTANT_MESSAGE_ID,
				plan,
				subjectId: "55555555-5555-4555-8555-555555555555",
				topicsCreated: 2,
				uploadId: null,
			});
		renderSection();

		await typeAndSend("Linear Algebra: eigenvalues, PCA");
		await waitFor(() =>
			expect(
				screen.getByRole("button", { name: "Save plan to my courses" }),
			).toBeTruthy(),
		);

		fireEvent.click(
			screen.getByRole("button", { name: "Save plan to my courses" }),
		);

		await waitFor(() =>
			expect(mockedSend).toHaveBeenLastCalledWith(
				expect.objectContaining({
					message: "Save this plan to my courses.",
					chatSessionId: SESSION_ID,
					existingAssistantMessageId: ASSISTANT_MESSAGE_ID,
					applyPlan: true,
				}),
				expect.anything(),
			),
		);
		// The turn is now marked saved, so its save button is gone.
		await waitFor(() =>
			expect(
				screen.queryByRole("button", { name: "Save plan to my courses" }),
			).toBeNull(),
		);
		expect(mockedSend).toHaveBeenCalledTimes(2);
	});

	it("shows a friendly error when the assistant is offline", async () => {
		mockedSend.mockRejectedValue(
			Object.assign(new Error("Request failed with status code 502"), {
				response: { status: 502 },
			}),
		);
		renderSection();

		await typeAndSend("Hi");

		await waitFor(() => expect(screen.getByRole("alert")).toBeTruthy());
		expect(screen.getByRole("alert").textContent).toContain("not running");
	});

	it("lists past chats and reopens one with its stored messages", async () => {
		mockedSessions.mockResolvedValue([sessionSummary, otherSessionSummary]);
		renderSection();

		await openSession(/Eigenvalues plan/);

		await waitFor(() => expect(mockedSession).toHaveBeenCalledWith(SESSION_ID));
		await waitFor(() =>
			expect(screen.getByText("Plan eigenvalues")).toBeTruthy(),
		);
		expect(screen.getByText("Here is your plan.")).toBeTruthy();
		expect(screen.getAllByText("Eigenvalues plan").length).toBeGreaterThan(0);
	});

	it("continues sending into the reopened session", async () => {
		mockedSessions.mockResolvedValue([sessionSummary]);
		mockedSend.mockResolvedValue({
			reply: "Follow-up answer.",
			mode: "qa",
			chatSessionId: SESSION_ID,
			userMessageId: "66666666-6666-4666-8666-666666666666",
			assistantMessageId: "77777777-7777-4777-8777-777777777777",
			plan: null,
			subjectId: null,
			topicsCreated: 0,
			uploadId: null,
		});
		renderSection();

		await openSession(/Eigenvalues plan/);
		await waitFor(() =>
			expect(screen.getByText("Plan eigenvalues")).toBeTruthy(),
		);

		await typeAndSend("And after that?");

		await waitFor(() =>
			expect(screen.getByText("Follow-up answer.")).toBeTruthy(),
		);
		expect(mockedSend).toHaveBeenCalledWith(
			expect.objectContaining({
				message: "And after that?",
				chatSessionId: SESSION_ID,
			}),
			expect.anything(),
		);
	});

	it("starts a new chat and clears the thread", async () => {
		mockedSessions.mockResolvedValue([sessionSummary]);
		renderSection();

		await openSession(/Eigenvalues plan/);
		await waitFor(() =>
			expect(screen.getByText("Plan eigenvalues")).toBeTruthy(),
		);

		const newChatButtons = screen.getAllByRole("button", {
			name: "New chat",
		});
		fireEvent.click(newChatButtons[newChatButtons.length - 1] as HTMLElement);

		await waitFor(() =>
			expect(screen.queryByText("Plan eigenvalues")).toBeNull(),
		);
		expect(screen.getByText(/What are we studying today/)).toBeTruthy();
	});

	it("renames a chat from the history panel", async () => {
		mockedSessions.mockResolvedValue([sessionSummary]);
		mockedUpdateSession.mockResolvedValue({
			...sessionSummary,
			title: "Renamed chat",
		});
		renderSection();

		const rail = await historyRail();
		fireEvent.click(
			await rail.findByRole("button", { name: "Rename Eigenvalues plan" }),
		);
		fireEvent.change(rail.getByLabelText("Rename chat"), {
			target: { value: "Renamed chat" },
		});
		fireEvent.click(rail.getByRole("button", { name: "Save chat name" }));

		await waitFor(() =>
			expect(mockedUpdateSession).toHaveBeenCalledWith(SESSION_ID, {
				title: "Renamed chat",
			}),
		);
	});

	it("asks before deleting a chat and clears it when deleted", async () => {
		mockedSessions.mockResolvedValue([sessionSummary]);
		mockedDeleteSession.mockResolvedValue(undefined);
		renderSection();

		await openSession(/Eigenvalues plan/);
		await waitFor(() =>
			expect(screen.getByText("Plan eigenvalues")).toBeTruthy(),
		);

		const rail = await historyRail();
		fireEvent.click(
			rail.getByRole("button", { name: "Delete Eigenvalues plan" }),
		);
		expect(rail.getByText("Delete this chat?")).toBeTruthy();

		fireEvent.click(rail.getByRole("button", { name: "Delete" }));

		await waitFor(() =>
			expect(mockedDeleteSession).toHaveBeenCalledWith(SESSION_ID),
		);
		await waitFor(() =>
			expect(screen.queryByText("Plan eigenvalues")).toBeNull(),
		);
	});

	it("collapses and expands the history rail", async () => {
		mockedSessions.mockResolvedValue([sessionSummary]);
		renderSection();

		const rail = await historyRail();
		await rail.findAllByRole("button", { name: /Eigenvalues plan/ });

		fireEvent.click(
			screen.getAllByRole("button", {
				name: "Collapse chat history",
			})[0] as HTMLElement,
		);

		await waitFor(() =>
			expect(
				screen.getAllByRole("button", { name: "Expand chat history" }).length,
			).toBeGreaterThan(0),
		);

		// jsdom renders both the collapsed rail and the header toggle.
		fireEvent.click(
			screen.getAllByRole("button", {
				name: "Expand chat history",
			})[0] as HTMLElement,
		);

		await waitFor(() =>
			expect(
				historyRailSync().getAllByRole("button", {
					name: /Eigenvalues plan/,
				}).length,
			).toBeGreaterThan(0),
		);
	});

	it("filters past chats by title", async () => {
		mockedSessions.mockResolvedValue([sessionSummary, otherSessionSummary]);
		renderSection();

		const rail = await historyRail();
		await rail.findAllByRole("button", { name: /Eigenvalues plan/ });
		fireEvent.change(rail.getByLabelText("Search chats"), {
			target: { value: "gradient" },
		});

		await waitFor(() =>
			expect(
				rail.queryByRole("button", { name: /Eigenvalues plan/ }),
			).toBeNull(),
		);
		expect(
			rail.getAllByRole("button", { name: /Gradient descent basics/ }).length,
		).toBeGreaterThan(0);
	});
});
