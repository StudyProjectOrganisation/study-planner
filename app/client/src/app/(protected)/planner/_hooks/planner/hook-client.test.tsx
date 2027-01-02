import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { QueryProvider } from "@/lib/query-provider";
import { getPlannerStatus, sendPlannerMessage, uploadPlannerPdf } from "./hook";
import {
	usePlannerStatus,
	useSendPlannerMessage,
	useUploadPlannerPdf,
} from "./hook-client";

vi.mock("./hook", () => ({
	getPlannerStatus: vi.fn(),
	sendPlannerMessage: vi.fn(),
	uploadPlannerPdf: vi.fn(),
}));

const mockedStatus = vi.mocked(getPlannerStatus);
const mockedSend = vi.mocked(sendPlannerMessage);
const mockedUpload = vi.mocked(uploadPlannerPdf);

function wrapper({ children }: { children: ReactNode }) {
	return <QueryProvider>{children}</QueryProvider>;
}

describe("planner hook-client", () => {
	beforeEach(() => {
		mockedStatus.mockReset();
		mockedSend.mockReset();
		mockedUpload.mockReset();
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
			id: "11111111-1111-4111-8111-111111111111",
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
});
