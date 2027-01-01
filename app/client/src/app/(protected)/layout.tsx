import type { ReactNode } from "react";
import { AppSidebar } from "@/components/layout/AppSidebar";
import {
	SidebarInset,
	SidebarProvider,
	SidebarTrigger,
} from "@/components/ui/sidebar";
import { requireSession } from "@/lib/require-session";

// Segment layout for protected pages (everything is protected by
// deny-by-default except /, /sign-in and /sign-up — see src/proxy.ts).
// Runs the real session check against NestJS so a forged/expired session
// cookie cannot render pages in this group.
//
// Note: layouts do not re-run on navigation between pages in the same
// group, so protected pages should also call requireSession() themselves
// at the top (it is memoized per render, so this does not refetch).
// With Cache Components enabled, pages in this group must also set
// `export const instant = false` (or wrap the page content in <Suspense>
// with the check inside a child component), because the check reads
// headers() per request.
export default async function ProtectedLayout({
	children,
}: {
	children: ReactNode;
}) {
	await requireSession();

	return (
		<SidebarProvider>
			<AppSidebar />
			<SidebarInset>
				<header className="flex h-12 items-center border-b border-outline px-3">
					<SidebarTrigger />
				</header>
				{children}
			</SidebarInset>
		</SidebarProvider>
	);
}
