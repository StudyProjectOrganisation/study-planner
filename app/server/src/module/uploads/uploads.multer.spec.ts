import { isAllowedUploadMimeType } from "@study-planner/shared/schema/upload";
import { describe, expect, it } from "vitest";

describe("isAllowedUploadMimeType", () => {
	it("accepts image and document MIME types", () => {
		for (const mimeType of [
			"image/jpeg",
			"image/png",
			"image/svg+xml",
			"image/heic",
			"image/bmp",
			"application/pdf",
			"application/msword",
			"application/vnd.openxmlformats-officedocument.wordprocessingml.document",
			"application/vnd.ms-excel",
			"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
			"application/vnd.ms-powerpoint",
			"application/vnd.openxmlformats-officedocument.presentationml.presentation",
			"application/rtf",
			"text/plain",
			"text/csv",
			"text/markdown",
			"application/json",
			"application/zip",
		]) {
			expect(isAllowedUploadMimeType(mimeType)).toBe(true);
		}
	});

	it("rejects non-image, non-document MIME types", () => {
		expect(isAllowedUploadMimeType("application/x-msdownload")).toBe(false);
		expect(isAllowedUploadMimeType("application/javascript")).toBe(false);
		expect(isAllowedUploadMimeType("video/mp4")).toBe(false);
		expect(isAllowedUploadMimeType("")).toBe(false);
	});
});
