import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type SectionBadgeProps = {
	children: ReactNode;
	variant?: "blue" | "outlineLight";
	className?: string;
};

/** Small pill label that sits above section headings ("FAQs", "Features", …). */
export function SectionBadge({
	children,
	variant = "blue",
	className,
}: SectionBadgeProps) {
	return (
		<span
			className={cn(
				"inline-flex items-center rounded-full px-3.5 py-1.5 text-xs font-medium leading-none",
				variant === "blue"
					? "bg-primary text-white shadow-[0_2px_10px_rgba(43,157,244,0.35)]"
					: "border border-white/70 text-white",
				className,
			)}
		>
			{children}
		</span>
	);
}
