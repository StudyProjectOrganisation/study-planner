import {
	type DashboardWeekResponse,
	dashboardWeekResponseSchema,
} from "@study-planner/shared/schema/dashboard";
import { api } from "@/library/axios";

export async function getDashboardWeek(
	date?: string,
): Promise<DashboardWeekResponse> {
	const { data } = await api.get("/dashboard/week", {
		withCredentials: true,
		...(date ? { params: { date } } : {}),
	});

	const parsed = dashboardWeekResponseSchema.safeParse(data);
	if (!parsed.success) {
		throw new Error("Could not load your week. Please try again.");
	}

	return parsed.data;
}
