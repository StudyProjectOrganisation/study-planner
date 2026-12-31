import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { QueryProvider } from "@/lib/query-provider";
import Page from "./page";

vi.mock("next/navigation", () => ({
	useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}));

vi.mock("./_hooks/sign-in/hook-client", () => ({
	useSignIn: () => ({
		mutate: vi.fn(),
		isPending: false,
		isError: false,
		error: null,
	}),
	useGoogleSignIn: () => ({ mutate: vi.fn(), isPending: false }),
}));

describe("Sign-in page", () => {
	it("renders the sign-in form alongside the study image section", () => {
		render(
			<QueryProvider>
				<Page />
			</QueryProvider>,
		);

		expect(
			screen.getByRole("heading", { name: "Sign in to Study Planner" }),
		).toBeTruthy();
		expect(
			screen.getByText(
				"Turn any syllabus into a study plan that fits your week.",
			),
		).toBeTruthy();
	});
});
