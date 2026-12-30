import type { ReactNode } from "react";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";

export default function HomeLayout({ children }: { children: ReactNode }) {
	return (
		<div className="flex flex-1 flex-col bg-background text-on-surface">
			<Navbar />
			<main className="flex-1">{children}</main>
			<Footer />
		</div>
	);
}
