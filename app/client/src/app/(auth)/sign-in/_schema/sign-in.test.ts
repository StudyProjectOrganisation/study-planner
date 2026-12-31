import { describe, expect, it } from "vitest";
import { signInResolver, signInSchema } from "./sign-in";

describe("signInSchema", () => {
	it("accepts a valid email, password and rememberMe flag", () => {
		const result = signInSchema.safeParse({
			email: "you@example.com",
			password: "hunter2-hunter2",
			rememberMe: true,
		});

		expect(result.success).toBe(true);
	});

	it("rejects an invalid email address", () => {
		const result = signInSchema.safeParse({
			email: "not-an-email",
			password: "hunter2-hunter2",
			rememberMe: false,
		});

		expect(result.success).toBe(false);
		if (!result.success) {
			expect(result.error.issues[0]?.path).toEqual(["email"]);
		}
	});

	it("rejects an empty password", () => {
		const result = signInSchema.safeParse({
			email: "you@example.com",
			password: "",
			rememberMe: false,
		});

		expect(result.success).toBe(false);
		if (!result.success) {
			expect(result.error.issues[0]?.path).toEqual(["password"]);
		}
	});
});

describe("signInResolver", () => {
	it("returns parsed values for valid input", async () => {
		const result = await signInResolver(
			{
				email: "you@example.com",
				password: "hunter2-hunter2",
				rememberMe: false,
			},
			undefined,
			{
				criteriaMode: "firstError",
				fields: {},
				shouldUseNativeValidation: false,
			},
		);

		expect(result.errors).toEqual({});
		expect(result.values.email).toBe("you@example.com");
	});

	it("maps schema issues to field errors", async () => {
		const result = await signInResolver(
			{
				email: "not-an-email",
				password: "",
				rememberMe: false,
			},
			undefined,
			{
				criteriaMode: "firstError",
				fields: {},
				shouldUseNativeValidation: false,
			},
		);

		expect(result.errors.email?.message).toBe("Enter a valid email address");
		expect(result.errors.password?.message).toBe("Enter your password");
	});
});
