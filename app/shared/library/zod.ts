import { z } from "zod";

export function strictObject<T extends z.ZodRawShape>(shape: T) {
	return z.object(shape).strict();
}
