import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SocialSignInButton } from "./SocialSignInButton";

describe("SocialSignInButton", () => {
	it("renders the label and fires clicks", () => {
		const onClick = vi.fn();
		render(
			<SocialSignInButton label="Continue with Google" onClick={onClick} />,
		);

		fireEvent.click(
			screen.getByRole("button", { name: "Continue with Google" }),
		);

		expect(onClick).toHaveBeenCalledOnce();
	});

	it("does not fire clicks while disabled", () => {
		const onClick = vi.fn();
		render(
			<SocialSignInButton
				label="Continue with Google"
				onClick={onClick}
				disabled
			/>,
		);

		const button = screen.getByRole("button", { name: "Continue with Google" });
		fireEvent.click(button);

		expect(onClick).not.toHaveBeenCalled();
		expect(button).toHaveProperty("disabled", true);
	});
});
