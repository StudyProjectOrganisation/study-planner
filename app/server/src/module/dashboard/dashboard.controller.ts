import { Controller, Get, Query } from "@nestjs/common";
import {
	type DashboardWeekQuery,
	dashboardWeekQuerySchema,
} from "@study-planner/shared/schema/dashboard";
import { Session, type UserSession } from "@thallesp/nestjs-better-auth";
import { DashboardService } from "@/module/dashboard/dashboard.service.js";

@Controller("dashboard")
export class DashboardController {
	constructor(private readonly dashboardService: DashboardService) {}

	@Get("week")
	findWeek(
		@Session() session: UserSession,
		@Query({ schema: dashboardWeekQuerySchema }) query: DashboardWeekQuery,
	) {
		return this.dashboardService.getWeek(session.user.id, query);
	}
}
