import type { ReactNode } from "react";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { ScrollProgress } from "./_components/ScrollProgress";

/** Video framing: pale lavender-grey backdrop, white rounded page card inside. */
export default function HomeLayout({ children }: { children: ReactNode }) {
	return (
		<div className="min-h-screen overflow-x-clip bg-page-frame sm:p-4">
			<ScrollProgress />
			<div className="mx-auto flex max-w-[1440px] flex-col bg-background text-on-surface sm:rounded-[32px] sm:shadow-[0_20px_60px_rgba(11,13,26,0.12)]">
				<Navbar />
				<main className="flex-1">{children}</main>
				<Footer />
			</div>
		</div>
	);
}
