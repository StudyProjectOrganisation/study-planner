"use client";

import { useMutation } from "@tanstack/react-query";
import { signUpWithEmail, signUpWithGoogle } from "./hook";

export function useSignUp() {
	return useMutation({
		mutationFn: signUpWithEmail,
	});
}

export function useGoogleSignUp() {
	return useMutation({
		mutationFn: async () => {
			const url = await signUpWithGoogle(`${window.location.origin}/dashboard`);
			window.location.href = url;
		},
	});
}
