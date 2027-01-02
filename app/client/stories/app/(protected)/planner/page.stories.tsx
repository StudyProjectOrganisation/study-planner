import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import type { AxiosAdapter } from "axios";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { PlannerSection } from "../../../../src/app/(protected)/planner/_sections/PlannerSection";
import { QueryProvider } from "../../../../src/lib/query-provider";
import { api } from "../../../../src/library/axios";

// HTTP is stubbed at the shared Axios adapter (same pattern as the
// Courses story) so the hooks run for real with no request leaving
// the browser. Installed by the meta decorator on every render.
const storyAdapter: AxiosAdapter = async (config) => {
	const url = config.url ?? "";
	const method = config.method?.toLowerCase();

	if (url.endsWith("/planner/status") && method === "get") {
		return {
			data: { ok: true, model: "llama3.2" },
			status: 200,
			statusText: "OK",
			headers: {},
			config,
		};
	}

	if (url.endsWith("/planner/messages") && method === "post") {
		const input = JSON.parse(
			typeof config.data === "string" ? config.data : "{}",
		) as { message: string; mode: string; applyPlan?: boolean };

		if (input.applyPlan) {
			return {
				data: {
					reply: "Saved Linear Algebra to your courses.",
					mode: input.mode,
					chatSessionId: "11111111-1111-4111-8111-111111111111",
					userMessageId: null,
					assistantMessageId: "33333333-3333-4333-8333-333333333333",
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
						],
					},
					subjectId: "11111111-1111-4111-8111-111111111111",
					topicsCreated: 2,
					uploadId: null,
				},
				status: 201,
				statusText: "Created",
				headers: {},
				config,
			};
		}

		return {
			data: {
				reply: "I found 2 topics and packed them into one focus block.",
				mode: input.mode,
				chatSessionId: "11111111-1111-4111-8111-111111111111",
				userMessageId: "22222222-2222-4222-8222-222222222222",
				assistantMessageId: "33333333-3333-4333-8333-333333333333",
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
			},
			status: 201,
			statusText: "Created",
			headers: {},
			config,
		};
	}

	if (url.endsWith("/chat-sessions") && method === "get") {
		return {
			data: [
				{
					id: "11111111-1111-4111-8111-111111111111",
					userId: "99999999-9999-4999-8999-999999999999",
					title: "Eigenvalues plan",
					mode: "exam-plan",
					messageCount: 2,
					createdAt: "2026-01-12T09:00:00.000Z",
					updatedAt: "2026-01-12T09:10:00.000Z",
				},
			],
			status: 200,
			statusText: "OK",
			headers: {},
			config,
		};
	}

	if (url.includes("/chat-sessions/") && method === "get") {
		return {
			data: {
				id: "11111111-1111-4111-8111-111111111111",
				userId: "99999999-9999-4999-8999-999999999999",
				title: "Eigenvalues plan",
				mode: "exam-plan",
				messageCount: 2,
				createdAt: "2026-01-12T09:00:00.000Z",
				updatedAt: "2026-01-12T09:10:00.000Z",
				messages: [
					{
						id: "22222222-2222-4222-8222-222222222222",
						sessionId: "11111111-1111-4111-8111-111111111111",
						role: "user",
						content: "My exam covers eigenvalues, PCA, and gradient descent.",
						mode: "exam-plan",
						plan: null,
						subjectId: null,
						uploadId: null,
						attachmentName: null,
						createdAt: "2026-01-12T09:05:00.000Z",
					},
					{
						id: "33333333-3333-4333-8333-333333333333",
						sessionId: "11111111-1111-4111-8111-111111111111",
						role: "assistant",
						content: "I found 2 topics and packed them into one focus block.",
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
								{
									id: "break-1",
									kind: "break",
									minutes: 15,
									topics: [],
								},
							],
						},
						subjectId: null,
						uploadId: null,
						attachmentName: null,
						createdAt: "2026-01-12T09:06:00.000Z",
					},
				],
			},
			status: 200,
			statusText: "OK",
			headers: {},
			config,
		};
	}

	if (url.includes("/chat-sessions/") && method === "patch") {
		const title = (
			JSON.parse(typeof config.data === "string" ? config.data : "{}") as {
				title?: string;
			}
		).title;
		return {
			data: {
				id: "11111111-1111-4111-8111-111111111111",
				userId: "99999999-9999-4999-8999-999999999999",
				title: title ?? "Eigenvalues plan",
				mode: "exam-plan",
				messageCount: 2,
				createdAt: "2026-01-12T09:00:00.000Z",
				updatedAt: "2026-01-12T09:10:00.000Z",
			},
			status: 200,
			statusText: "OK",
			headers: {},
			config,
		};
	}

	if (url.includes("/chat-sessions/") && method === "delete") {
		return {
			data: undefined,
			status: 204,
			statusText: "No Content",
			headers: {},
			config,
		};
	}

	if (url.endsWith("/uploads") && method === "post") {
		return {
			data: {
				id: "22222222-2222-4222-8222-222222222222",
				userId: "99999999-9999-4999-8999-999999999999",
				originalName: "cells.pdf",
				fileName: "cells.pdf",
				mimeType: "application/pdf",
				size: 4096,
				createdAt: "2026-01-12T09:00:00.000Z",
				updatedAt: "2026-01-12T09:00:00.000Z",
			},
			status: 201,
			statusText: "Created",
			headers: {},
			config,
		};
	}

	throw new Error(`Unhandled API request in Planner story: ${method} ${url}`);
};

const meta = {
	title: "Pages/Planner",
	component: PlannerSection,
	parameters: {
		layout: "fullscreen",
		nextjs: {
			appDirectory: true,
		},
	},
	decorators: [
		(Story) => {
			api.defaults.adapter = storyAdapter;
			return (
				<QueryProvider>
					<Story />
				</QueryProvider>
			);
		},
	],
} satisfies Meta<typeof PlannerSection>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);

		await expect(
			canvas.getByRole("heading", { name: "Planner" }),
		).toBeVisible();
		await expect(
			canvas.getByRole("heading", { name: "Conversation" }),
		).toBeVisible();
		await expect(canvas.getByLabelText("Message the planner")).toBeVisible();
		await expect(
			canvas.getByRole("button", { name: "Exam plan" }),
		).toBeVisible();
		await expect(
			canvas.getByRole("button", { name: "PDF plan" }),
		).toBeVisible();
		await expect(canvas.getByRole("button", { name: "Ask" })).toBeVisible();
		await expect(canvas.getByText(/No messages yet/)).toBeVisible();

		// Empty send stays disabled; typing enables it and shows the reply + plan.
		const sendButton = canvas.getByRole("button", { name: /Send message/ });
		expect(sendButton).toHaveProperty("disabled", true);

		await userEvent.click(canvas.getByRole("button", { name: "Plan my exam" }));
		await expect(canvas.getByLabelText("Message the planner")).toHaveValue(
			"My exam covers eigenvalues, PCA, and gradient descent. I have about 6 hours — build me a study plan.",
		);

		await userEvent.click(sendButton);
		await waitFor(() => {
			expect(canvas.getByText("Linear Algebra")).toBeVisible();
		});
		await expect(canvas.getByText("Eigenvalues")).toBeVisible();
		await expect(canvas.getByText("Break · 15 min")).toBeVisible();
		await expect(
			canvas.getByRole("button", { name: "Save plan to my courses" }),
		).toBeVisible();
	},
};

export const History: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);

		await expect(canvas.getByText("Chat history")).toBeVisible();
		await expect(
			canvas.getByRole("button", { name: /Eigenvalues plan/ }),
		).toBeVisible();

		await userEvent.click(
			canvas.getByRole("button", { name: /Eigenvalues plan/ }),
		);

		await waitFor(() => {
			expect(canvas.getByText("Here is your plan.")).toBeVisible();
		});
	},
};

export const AskMode: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);

		await userEvent.click(canvas.getByRole("button", { name: "Ask" }));
		await expect(canvas.getByText(/Ask a study question/)).toBeVisible();
		await expect(canvas.getByLabelText("Message the planner")).toBeVisible();
	},
};
