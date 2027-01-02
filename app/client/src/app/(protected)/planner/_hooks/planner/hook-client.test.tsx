import { act, renderHook, waitFor } from "@testing-library/react";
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
} from "./hook";
import {
	useChatSession,
	useChatSessions,
	useDeleteChatSession,
	usePlannerStatus,
	useSendPlannerMessage,
	useUpdateChatSession,
	useUploadPlannerPdf,
} from "./hook-client";

vi.mock("./hook", () => ({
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

function wrapper({ children }: { children: ReactNode }) {
	return <QueryProvider>{children}</QueryProvider>;
}

describe("planner hook-client", () => {
	beforeEach(() => {
		mockedStatus.mockReset();
		mockedSend.mockReset();
		mockedUpload.mockReset();
		mockedSessions.mockReset();
		mockedSession.mockReset();
		mockedUpdateSession.mockReset();
		mockedDeleteSession.mockReset();
	});

	it("exposes the assistant status", async () => {
		mockedStatus.mockResolvedValue({ ok: true, model: "llama3.2" });

		const { result } = renderHook(() => usePlannerStatus(), { wrapper });

		await waitFor(() => expect(result.current.isSuccess).toBe(true));
		expect(result.current.data).toEqual({ ok: true, model: "llama3.2" });
	});

	it("sends a planner message through the mutation", async () => {
		mockedSend.mockResolvedValue({
			reply: "Here is your plan.",
			mode: "qa",
			chatSessionId: SESSION_ID,
			userMessageId: "22222222-2222-4222-8222-222222222222",
			assistantMessageId: "33333333-3333-4333-8333-333333333333",
			plan: null,
			subjectId: null,
			topicsCreated: 0,
			uploadId: null,
		});

		const { result } = renderHook(() => useSendPlannerMessage(), {
			wrapper,
		});

		act(() => {
			result.current.mutate({ message: "Help me revise", mode: "qa" });
		});

		await waitFor(() => expect(result.current.isSuccess).toBe(true));
		expect(result.current.data?.reply).toBe("Here is your plan.");
		expect(mockedSend).toHaveBeenCalledWith(
			{ message: "Help me revise", mode: "qa" },
			expect.objectContaining({ client: expect.anything() }),
		);
	});

	it("uploads a PDF through the mutation", async () => {
		mockedUpload.mockResolvedValue({
			id: SESSION_ID,
			userId: "22222222-2222-4222-8222-222222222222",
			originalName: "cells.pdf",
			fileName: "cells.pdf",
			mimeType: "application/pdf",
			size: 1024,
			createdAt: "2026-01-12T09:00:00.000Z",
			updatedAt: "2026-01-12T09:00:00.000Z",
		});

		const { result } = renderHook(() => useUploadPlannerPdf(), { wrapper });
		const file = new File(["%PDF"], "cells.pdf", {
			type: "application/pdf",
		});

		act(() => {
			result.current.mutate(file);
		});

		await waitFor(() => expect(result.current.isSuccess).toBe(true));
		expect(result.current.data?.originalName).toBe("cells.pdf");
	});

	it("exposes the chat session list and detail", async () => {
		const session = {
			id: SESSION_ID,
			userId: "99999999-9999-4999-8999-999999999999",
			title: "Eigenvalues plan",
			mode: "exam-plan" as const,
			messageCount: 2,
			createdAt: "2026-01-12T09:00:00.000Z",
			updatedAt: "2026-01-12T09:10:00.000Z",
		};
		mockedSessions.mockResolvedValue([session]);
		mockedSession.mockResolvedValue({ ...session, messages: [] });

		const list = renderHook(() => useChatSessions(), { wrapper });
		await waitFor(() => expect(list.result.current.isSuccess).toBe(true));
		expect(list.result.current.data).toEqual([session]);

		const detail = renderHook(() => useChatSession(SESSION_ID), {
			wrapper,
		});
		await waitFor(() => expect(detail.result.current.isSuccess).toBe(true));
		expect(mockedSession).toHaveBeenCalledWith(SESSION_ID);
	});

	it("renames and deletes a chat session through mutations", async () => {
		mockedUpdateSession.mockResolvedValue({
			id: SESSION_ID,
			userId: "99999999-9999-4999-8999-999999999999",
			title: "Renamed chat",
			mode: null,
			messageCount: 0,
			createdAt: "2026-01-12T09:00:00.000Z",
			updatedAt: "2026-01-12T09:10:00.000Z",
		});
		mockedDeleteSession.mockResolvedValue(undefined);

		const rename = renderHook(() => useUpdateChatSession(), { wrapper });
		act(() => {
			rename.result.current.mutate({ id: SESSION_ID, title: "Renamed chat" });
		});
		await waitFor(() => expect(rename.result.current.isSuccess).toBe(true));
		expect(mockedUpdateSession).toHaveBeenCalledWith(SESSION_ID, {
			title: "Renamed chat",
		});

		const del = renderHook(() => useDeleteChatSession(), { wrapper });
		act(() => {
			del.result.current.mutate(SESSION_ID);
		});
		await waitFor(() => expect(del.result.current.isSuccess).toBe(true));
		expect(mockedDeleteSession).toHaveBeenCalledWith(SESSION_ID);
	});
});
