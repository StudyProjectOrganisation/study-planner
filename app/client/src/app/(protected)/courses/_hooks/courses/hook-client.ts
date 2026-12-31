"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createCourse, getCourses, getTasks } from "./hook";

export function useCourses() {
	return useQuery({
		queryKey: ["courses"],
		queryFn: getCourses,
	});
}

export function useTasks() {
	return useQuery({
		queryKey: ["courses", "tasks"],
		queryFn: getTasks,
	});
}

export function useCreateCourse() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: createCourse,
		onSuccess: () => {
			void queryClient.invalidateQueries({ queryKey: ["courses"] });
		},
	});
}
