import {
	type PlannerResponse,
	type PlannerStatus,
	plannerResponseSchema,
	plannerStatusSchema,
	type SendPlannerMessage,
} from "@study-planner/shared/schema/planner";
import {
	type UploadResponse,
	uploadResponseSchema,
} from "@study-planner/shared/schema/upload";
import { api } from "@/library/axios";

export async function sendPlannerMessage(
	input: SendPlannerMessage,
): Promise<PlannerResponse> {
	const { data } = await api.post("/planner/messages", input, {
		withCredentials: true,
		timeout: 180_000,
	});

	const parsed = plannerResponseSchema.safeParse(data);
	if (!parsed.success) {
		throw new Error(
			"Could not get a reply from the planner. Please try again.",
		);
	}

	return parsed.data;
}

export async function getPlannerStatus(): Promise<PlannerStatus> {
	const { data } = await api.get("/planner/status", {
		withCredentials: true,
	});

	const parsed = plannerStatusSchema.safeParse(data);
	if (!parsed.success) {
		throw new Error("Could not check the planner assistant.");
	}

	return parsed.data;
}

export async function uploadPlannerPdf(file: File): Promise<UploadResponse> {
	const formData = new FormData();
	formData.append("file", file);

	const { data } = await api.post("/uploads", formData, {
		withCredentials: true,
		headers: { "Content-Type": "multipart/form-data" },
	});

	const parsed = uploadResponseSchema.safeParse(data);
	if (!parsed.success) {
		throw new Error("Could not upload that PDF. Please try again.");
	}

	return parsed.data;
}
