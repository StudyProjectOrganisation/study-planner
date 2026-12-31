import axios from "axios";
import { api } from "@/library/axios";
import type { SignInValues } from "../../_schema/sign-in";

export type SignInUser = {
	id: string;
	name: string;
	email: string;
	emailVerified: boolean;
	image: string | null;
	createdAt: string;
	updatedAt: string;
};

export type SignInResponse = {
	redirect: boolean;
	token: string;
	url: string | null;
	user: SignInUser;
};

export type SocialSignInResponse = {
	redirect: boolean;
	url?: string;
	token?: string;
	user?: SignInUser;
};

function toSignInError(error: unknown): Error {
	if (axios.isAxiosError(error)) {
		const status = error.response?.status;
		const code = (error.response?.data as { code?: string } | undefined)?.code;
		if (code === "INVALID_EMAIL_OR_PASSWORD" || status === 401) {
			return new Error("Invalid email or password. Please try again.");
		}
		if (code === "EMAIL_NOT_VERIFIED") {
			return new Error(
				"Please verify your email before signing in. Check your inbox for the verification link.",
			);
		}
		if (status === 429) {
			return new Error(
				"Too many sign-in attempts. Please wait a moment and try again.",
			);
		}
	}
	return new Error("Could not sign in right now. Please try again.");
}

export async function signInWithEmail(
	values: SignInValues,
): Promise<SignInResponse> {
	try {
		const { data } = await api.post<SignInResponse>(
			"/auth/sign-in/email",
			{
				email: values.email,
				password: values.password,
				rememberMe: values.rememberMe,
			},
			{ withCredentials: true },
		);
		return data;
	} catch (error) {
		throw toSignInError(error);
	}
}

export async function signInWithGoogle(callbackURL: string): Promise<string> {
	try {
		const { data } = await api.post<SocialSignInResponse>(
			"/auth/sign-in/social",
			{
				provider: "google",
				callbackURL,
			},
			{ withCredentials: true },
		);
		if (!data.url) {
			throw new Error("Could not start Google sign-in. Please try again.");
		}
		return data.url;
	} catch (error) {
		if (error instanceof Error && error.message.startsWith("Could not")) {
			throw error;
		}
		throw new Error("Could not start Google sign-in. Please try again.");
	}
}
