"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
	deleteChatSession,
	getChatSession,
	getChatSessions,
	getPlannerStatus,
	sendPlannerMessage,
	updateChatSession,
	uploadPlannerPdf,
} from "./hook";

export function usePlannerStatus() {
	return useQuery({
		queryKey: ["planner", "status"],
		queryFn: getPlannerStatus,
		staleTime: 30_000,
		retry: false,
	});
}

export function useSendPlannerMessage() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: sendPlannerMessage,
		onSuccess: () => {
			// Sending creates the session on the first turn and bumps
			// updatedAt/title on later ones, so the history list changes.
			void queryClient.invalidateQueries({ queryKey: ["chat-sessions"] });
		},
	});
}

export function useUploadPlannerPdf() {
	return useMutation({
		mutationFn: uploadPlannerPdf,
	});
}

export function useChatSessions() {
	return useQuery({
		queryKey: ["chat-sessions"],
		queryFn: getChatSessions,
	});
}

export function useChatSession(id: string | null) {
	return useQuery({
		queryKey: ["chat-sessions", "detail", id],
		queryFn: () => getChatSession(id as string),
		enabled: id !== null,
	});
}

export function useUpdateChatSession() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ id, title }: { id: string; title: string }) =>
			updateChatSession(id, { title }),
		onSuccess: () => {
			void queryClient.invalidateQueries({ queryKey: ["chat-sessions"] });
		},
	});
}

export function useDeleteChatSession() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (id: string) => deleteChatSession(id),
		onSuccess: (_data, id) => {
			queryClient.removeQueries({
				queryKey: ["chat-sessions", "detail", id],
			});
			void queryClient.invalidateQueries({ queryKey: ["chat-sessions"] });
		},
	});
}
