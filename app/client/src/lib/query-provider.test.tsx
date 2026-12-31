import { useQueryClient } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { QueryProvider } from "./query-provider";

function ClientProbe({
	onClient,
}: {
	onClient: (client: ReturnType<typeof useQueryClient>) => void;
}) {
	const client = useQueryClient();
	onClient(client);
	return <p>Inside provider</p>;
}

describe("QueryProvider", () => {
	it("renders children with a query client in context", () => {
		let captured: ReturnType<typeof useQueryClient> | undefined;
		render(
			<QueryProvider>
				<ClientProbe
					onClient={(client) => {
						captured = client;
					}}
				/>
			</QueryProvider>,
		);

		expect(screen.getByText("Inside provider")).toBeTruthy();
		expect(captured).toBeDefined();
		expect(captured?.getDefaultOptions().queries?.staleTime).toBe(60 * 1000);
		expect(captured?.getDefaultOptions().queries?.refetchOnWindowFocus).toBe(
			false,
		);
	});

	it("keeps the same query client across rerenders", () => {
		const clients: Array<ReturnType<typeof useQueryClient>> = [];
		const { rerender } = render(
			<QueryProvider>
				<ClientProbe onClient={(client) => clients.push(client)} />
			</QueryProvider>,
		);

		rerender(
			<QueryProvider>
				<ClientProbe onClient={(client) => clients.push(client)} />
			</QueryProvider>,
		);

		expect(clients.length).toBeGreaterThan(1);
		expect(new Set(clients).size).toBe(1);
	});
});
