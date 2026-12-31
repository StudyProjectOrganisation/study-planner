import type { FieldErrors, Resolver, ResolverResult } from "react-hook-form";
import { z } from "zod";

export const signInSchema = z.object({
	email: z.email("Enter a valid email address"),
	password: z.string().min(1, "Enter your password"),
	rememberMe: z.boolean(),
});

export type SignInValues = z.infer<typeof signInSchema>;

export const signInResolver: Resolver<SignInValues> = async (values) => {
	const result = signInSchema.safeParse(values);

	if (result.success) {
		const success: ResolverResult<SignInValues> = {
			values: result.data,
			errors: {},
		};
		return success;
	}

	const errors: FieldErrors<SignInValues> = {};

	for (const issue of result.error.issues) {
		const field = issue.path[0];
		if (field === "email") {
			errors.email = { type: issue.code, message: issue.message };
		} else if (field === "password") {
			errors.password = { type: issue.code, message: issue.message };
		} else if (field === "rememberMe") {
			errors.rememberMe = { type: issue.code, message: issue.message };
		}
	}

	const failure: ResolverResult<SignInValues> = { values: {}, errors };
	return failure;
};
