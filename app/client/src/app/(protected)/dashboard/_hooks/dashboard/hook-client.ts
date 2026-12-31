"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getDashboardWeek } from "./hook";

export function useDashboardWeek(date?: string) {
	return useQuery({
		queryKey: ["dashboard", "week", date ?? "current"],
		queryFn: () => getDashboardWeek(date),
		placeholderData: keepPreviousData,
	});
}
