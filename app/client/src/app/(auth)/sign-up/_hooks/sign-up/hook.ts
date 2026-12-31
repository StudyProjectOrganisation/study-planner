import axios from "axios";
import { api } from "@/library/axios";
import type { SignUpValues } from "../../_schema/sign-up";

export type SignUpRequest = Omit<SignUpValues, "confirmPassword">;

export type SignUpUser = {
	id: string;
	name: string;
	email: string;
	emailVerified: boolean;
	image: string | null;
	createdAt: string;
	updatedAt: string;
};

export type SignUpResponse = {
	token: string | null;
	user: SignUpUser;
};

export type SocialSignUpResponse = {
	redirect: boolean;
	url?: string;
	token?: string;
	user?: SignUpUser;
};

function toSignUpError(error: unknown): Error {
	if (axios.isAxiosError(error)) {
		const status = error.response?.status;
		const code = (error.response?.data as { code?: string } | undefined)?.code;
		if (
			code === "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL" ||
			code === "USER_ALREADY_EXISTS"
		) {
			return new Error(
				"An account with this email already exists. Try signing in instead.",
			);
		}
		if (code === "INVALID_EMAIL") {
			return new Error("Enter a valid email address.");
		}
		if (code === "PASSWORD_TOO_SHORT") {
			return new Error("Use at least 8 characters.");
		}
		if (code === "PASSWORD_TOO_LONG") {
			return new Error("Use at most 128 characters.");
		}
		if (status === 429) {
			return new Error(
				"Too many sign-up attempts. Please wait a moment and try again.",
			);
		}
	}
	return new Error(
		"Could not create your account right now. Please try again.",
	);
}

export async function signUpWithEmail(
	values: SignUpRequest,
): Promise<SignUpResponse> {
	try {
		const { data } = await api.post<SignUpResponse>(
			"/auth/sign-up/email",
			{
				name: values.name,
				email: values.email,
				password: values.password,
				rememberMe: values.rememberMe,
			},
			{ withCredentials: true },
		);
		return data;
	} catch (error) {
		throw toSignUpError(error);
	}
}

export async function signUpWithGoogle(callbackURL: string): Promise<string> {
	try {
		const { data } = await api.post<SocialSignUpResponse>(
			"/auth/sign-in/social",
			{
				provider: "google",
				callbackURL,
			},
			{ withCredentials: true },
		);
		if (!data.url) {
			throw new Error("Could not start Google sign-up. Please try again.");
		}
		return data.url;
	} catch (error) {
		if (error instanceof Error && error.message.startsWith("Could not")) {
			throw error;
		}
		throw new Error("Could not start Google sign-up. Please try again.");
	}
}
