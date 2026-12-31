import { strictObject } from "@study-planner/shared/library/zod";
import { idSchema, timestampSchema } from "@study-planner/shared/schema/common";
import { z } from "zod";

export const ALLOWED_DOCUMENT_MIME_TYPES = [
	"application/pdf",
	"application/msword",
	"application/vnd.openxmlformats-officedocument.wordprocessingml.document",
	"application/vnd.ms-excel",
	"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
	"application/vnd.ms-powerpoint",
	"application/vnd.openxmlformats-officedocument.presentationml.presentation",
	"application/vnd.oasis.opendocument.text",
	"application/vnd.oasis.opendocument.spreadsheet",
	"application/vnd.oasis.opendocument.presentation",
	"application/rtf",
	"text/rtf",
	"text/plain",
	"text/csv",
	"text/markdown",
	"text/tab-separated-values",
	"application/json",
	"application/xml",
	"text/xml",
	"application/zip",
	"application/epub+zip",
] as const;

const allowedDocumentMimeTypes = new Set<string>(ALLOWED_DOCUMENT_MIME_TYPES);

export function isAllowedUploadMimeType(mimeType: string): boolean {
	const normalized = mimeType.toLowerCase().split(";")[0]?.trim() ?? "";

	return (
		normalized.startsWith("image/") || allowedDocumentMimeTypes.has(normalized)
	);
}

export const uploadMimeTypeSchema = z
	.string()
	.trim()
	.min(1)
	.refine(isAllowedUploadMimeType, {
		message: "Unsupported file type",
	});
export type UploadMimeType = z.infer<typeof uploadMimeTypeSchema>;

export const uploadFileMetadataSchema = strictObject({
	originalName: z.string().trim().min(1).max(255),
	mimeType: uploadMimeTypeSchema,
	size: z.number().int().nonnegative(),
});
export type UploadFileMetadata = z.infer<typeof uploadFileMetadataSchema>;

export const uploadResponseSchema = strictObject({
	id: idSchema,
	userId: idSchema,
	originalName: z.string(),
	fileName: z.string(),
	mimeType: z.string(),
	size: z.number().int().nonnegative(),
	createdAt: timestampSchema,
	updatedAt: timestampSchema,
});
export type UploadResponse = z.infer<typeof uploadResponseSchema>;
