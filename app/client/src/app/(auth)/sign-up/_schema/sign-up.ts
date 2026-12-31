import type { FieldErrors, Resolver, ResolverResult } from "react-hook-form";
import { z } from "zod";

export const signUpSchema = z
	.object({
		name: z.string().min(1, "Enter your name"),
		email: z.email("Enter a valid email address"),
		password: z
			.string()
			.min(8, "Use at least 8 characters")
			.max(128, "Use at most 128 characters"),
		confirmPassword: z.string().min(1, "Confirm your password"),
		rememberMe: z.boolean(),
	})
	.refine((values) => values.password === values.confirmPassword, {
		path: ["confirmPassword"],
		message: "Passwords do not match",
	});

export type SignUpValues = z.infer<typeof signUpSchema>;

export const signUpResolver: Resolver<SignUpValues> = async (values) => {
	const result = signUpSchema.safeParse(values);

	if (result.success) {
		const success: ResolverResult<SignUpValues> = {
			values: result.data,
			errors: {},
		};
		return success;
	}

	const errors: FieldErrors<SignUpValues> = {};

	for (const issue of result.error.issues) {
		const field = issue.path[0];
		const fieldError = { type: issue.code, message: issue.message };
		if (field === "name") {
			errors.name ??= fieldError;
		} else if (field === "email") {
			errors.email ??= fieldError;
		} else if (field === "password") {
			errors.password ??= fieldError;
		} else if (field === "confirmPassword") {
			errors.confirmPassword ??= fieldError;
		} else if (field === "rememberMe") {
			errors.rememberMe ??= fieldError;
		}
	}

	const failure: ResolverResult<SignUpValues> = { values: {}, errors };
	return failure;
};
