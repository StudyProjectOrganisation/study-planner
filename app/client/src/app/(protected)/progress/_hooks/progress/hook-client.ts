"use client";

import { useQuery } from "@tanstack/react-query";
import { getProgress } from "./hook";

export function useProgress() {
	return useQuery({
		queryKey: ["progress"],
		queryFn: getProgress,
	});
}
