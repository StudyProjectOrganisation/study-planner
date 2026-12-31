import { describe, expect, it } from "vitest";
import { signUpResolver, signUpSchema } from "./sign-up";

const validValues = {
	name: "Ada Lovelace",
	email: "you@example.com",
	password: "hunter2-hunter2",
	confirmPassword: "hunter2-hunter2",
	rememberMe: true,
};

describe("signUpSchema", () => {
	it("accepts valid name, email, matching passwords and rememberMe flag", () => {
		const result = signUpSchema.safeParse(validValues);

		expect(result.success).toBe(true);
	});

	it("rejects an empty name", () => {
		const result = signUpSchema.safeParse({ ...validValues, name: "" });

		expect(result.success).toBe(false);
		if (!result.success) {
			expect(result.error.issues[0]?.path).toEqual(["name"]);
		}
	});

	it("rejects an invalid email address", () => {
		const result = signUpSchema.safeParse({
			...validValues,
			email: "not-an-email",
		});

		expect(result.success).toBe(false);
		if (!result.success) {
			expect(result.error.issues[0]?.path).toEqual(["email"]);
		}
	});

	it("rejects a password shorter than 8 characters", () => {
		const result = signUpSchema.safeParse({
			...validValues,
			password: "short",
			confirmPassword: "short",
		});

		expect(result.success).toBe(false);
		if (!result.success) {
			expect(result.error.issues[0]?.path).toEqual(["password"]);
		}
	});

	it("rejects mismatched passwords on the confirmPassword field", () => {
		const result = signUpSchema.safeParse({
			...validValues,
			confirmPassword: "hunter2-hunter3",
		});

		expect(result.success).toBe(false);
		if (!result.success) {
			expect(result.error.issues[0]?.path).toEqual(["confirmPassword"]);
			expect(result.error.issues[0]?.message).toBe("Passwords do not match");
		}
	});
});

describe("signUpResolver", () => {
	it("returns parsed values for valid input", async () => {
		const result = await signUpResolver(validValues, undefined, {
			criteriaMode: "firstError",
			fields: {},
			shouldUseNativeValidation: false,
		});

		expect(result.errors).toEqual({});
		expect(result.values.email).toBe("you@example.com");
	});

	it("maps schema issues to field errors", async () => {
		const result = await signUpResolver(
			{
				name: "",
				email: "not-an-email",
				password: "short",
				confirmPassword: "shorter",
				rememberMe: false,
			},
			undefined,
			{
				criteriaMode: "firstError",
				fields: {},
				shouldUseNativeValidation: false,
			},
		);

		expect(result.errors.name?.message).toBe("Enter your name");
		expect(result.errors.email?.message).toBe("Enter a valid email address");
		expect(result.errors.password?.message).toBe("Use at least 8 characters");
		expect(result.errors.confirmPassword?.message).toBe(
			"Passwords do not match",
		);
	});
});
