import { Module } from "@nestjs/common";
import { DashboardController } from "@/module/dashboard/dashboard.controller.js";
import { DashboardService } from "@/module/dashboard/dashboard.service.js";

@Module({
	controllers: [DashboardController],
	providers: [DashboardService],
})
export class DashboardModule {}
