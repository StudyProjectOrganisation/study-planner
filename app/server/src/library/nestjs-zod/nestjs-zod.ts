import { ZodValidationPipe } from "nestjs-zod";
import { createZodDto as createDto } from "nestjs-zod/dto";

export { ZodValidationPipe };

export function createZodDto<T extends Parameters<typeof createDto>[0]>(
	schema: T,
) {
	return createDto(schema);
}
