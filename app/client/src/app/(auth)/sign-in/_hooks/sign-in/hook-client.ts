"use client";

import { useMutation } from "@tanstack/react-query";
import { signInWithEmail, signInWithGoogle } from "./hook";

export function useSignIn() {
	return useMutation({
		mutationFn: signInWithEmail,
	});
}

export function useGoogleSignIn() {
	return useMutation({
		mutationFn: async () => {
			const url = await signInWithGoogle(`${window.location.origin}/dashboard`);
			window.location.href = url;
		},
	});
}
