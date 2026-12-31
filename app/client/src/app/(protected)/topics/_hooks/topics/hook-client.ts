"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createTopic, getCourses, getTopics, updateTopicStatus } from "./hook";

export function useTopics() {
	return useQuery({
		queryKey: ["topics"],
		queryFn: getTopics,
	});
}

export function useCourses() {
	return useQuery({
		queryKey: ["courses"],
		queryFn: getCourses,
	});
}

export function useCreateTopic() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: createTopic,
		onSuccess: () => {
			void queryClient.invalidateQueries({ queryKey: ["topics"] });
			// The Courses page derives its topic counts from ["courses", "tasks"].
			void queryClient.invalidateQueries({ queryKey: ["courses"] });
			void queryClient.invalidateQueries({ queryKey: ["progress"] });
		},
	});
}

export function useUpdateTopicStatus() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({
			id,
			status,
		}: {
			id: string;
			status: Parameters<typeof updateTopicStatus>[1];
		}) => updateTopicStatus(id, status),
		onSuccess: () => {
			void queryClient.invalidateQueries({ queryKey: ["topics"] });
			void queryClient.invalidateQueries({ queryKey: ["courses"] });
			void queryClient.invalidateQueries({ queryKey: ["progress"] });
		},
	});
}
