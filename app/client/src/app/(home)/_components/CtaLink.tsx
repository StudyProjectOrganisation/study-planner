import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type CtaLinkProps = {
	href: string;
	children: ReactNode;
	variant?: "primary" | "outline" | "ghost";
	size?: "sm" | "md";
	className?: string;
};

const variantClasses = {
	primary: "bg-primary text-on-primary hover:bg-primary-hover",
	outline:
		"border-outline-strong bg-background text-on-surface-subtle hover:border-on-surface hover:bg-surface-container-low hover:text-on-surface",
	ghost:
		"bg-surface-container-low text-on-surface-muted hover:bg-outline hover:text-on-surface",
} as const;

const sizeClasses = {
	sm: "h-9 gap-1.5 px-4",
	md: "h-11 gap-2 px-5",
} as const;

export function CtaLink({
	href,
	children,
	variant = "primary",
	size = "md",
	className,
}: CtaLinkProps) {
	return (
		<Link
			href={href}
			className={cn(
				"group/button inline-flex shrink-0 items-center justify-center rounded-md border border-transparent text-sm font-medium whitespace-nowrap transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background",
				variantClasses[variant],
				sizeClasses[size],
				className,
			)}
		>
			{children}
		</Link>
	);
}
