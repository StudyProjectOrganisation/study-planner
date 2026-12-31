import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./tabs";

function SampleTabs() {
	return (
		<Tabs defaultValue="overview">
			<TabsList>
				<TabsTrigger value="overview">Overview</TabsTrigger>
				<TabsTrigger value="topics">Topics</TabsTrigger>
			</TabsList>
			<TabsContent value="overview">Overview panel</TabsContent>
			<TabsContent value="topics">Topics panel</TabsContent>
		</Tabs>
	);
}

describe("Tabs", () => {
	it("shows the default panel and switches panels on tab click", () => {
		render(<SampleTabs />);

		expect(
			screen
				.getByRole("tab", { name: "Overview" })
				.getAttribute("aria-selected"),
		).toBe("true");
		expect(screen.getByText("Overview panel")).toBeTruthy();

		fireEvent.click(screen.getByRole("tab", { name: "Topics" }));

		expect(
			screen.getByRole("tab", { name: "Topics" }).getAttribute("aria-selected"),
		).toBe("true");
		expect(screen.getByText("Topics panel")).toBeTruthy();
	});

	it("supports the line list variant", () => {
		const { container } = render(
			<Tabs defaultValue="a">
				<TabsList variant="line">
					<TabsTrigger value="a">A</TabsTrigger>
				</TabsList>
				<TabsContent value="a">Panel A</TabsContent>
			</Tabs>,
		);

		expect(
			container
				.querySelector("[data-slot='tabs-list']")
				?.getAttribute("data-variant"),
		).toBe("line");
	});
});
