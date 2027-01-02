"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { getPlannerStatus, sendPlannerMessage, uploadPlannerPdf } from "./hook";

export function usePlannerStatus() {
	return useQuery({
		queryKey: ["planner", "status"],
		queryFn: getPlannerStatus,
		staleTime: 30_000,
		retry: false,
	});
}

export function useSendPlannerMessage() {
	return useMutation({
		mutationFn: sendPlannerMessage,
	});
}

export function useUploadPlannerPdf() {
	return useMutation({
		mutationFn: uploadPlannerPdf,
	});
}
