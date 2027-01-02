import { Module } from "@nestjs/common";
import { PlannerController } from "@/module/planner/planner.controller.js";
import { PlannerService } from "@/module/planner/planner.service.js";

@Module({
	controllers: [PlannerController],
	providers: [PlannerService],
})
export class PlannerModule {}
