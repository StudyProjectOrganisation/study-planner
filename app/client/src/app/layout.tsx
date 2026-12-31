import type { Metadata } from "next";
import { Bricolage_Grotesque, Inter } from "next/font/google";
import { QueryProvider } from "@/lib/query-provider";
import "./globals.css";
import { cn } from "@/lib/cn";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

const display = Bricolage_Grotesque({
	subsets: ["latin"],
	variable: "--font-display",
});

export const metadata: Metadata = {
	title: "Study Planner: turn course PDFs into a study plan",
	description:
		"Upload course PDFs, get time estimates per topic and follow focus blocks of up to 90 minutes.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
	return (
		<html
			lang="en"
			className={cn(
				"h-full",
				"antialiased",
				display.variable,
				inter.variable,
				"font-sans",
			)}
		>
			<body className="min-h-full flex flex-col" suppressHydrationWarning>
				<QueryProvider>{children}</QueryProvider>
			</body>
		</html>
	);
}
