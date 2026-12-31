import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type CtaLinkProps = {
	href: string;
	children: ReactNode;
	variant?: "primary" | "dark" | "outline";
	size?: "sm" | "md";
	className?: string;
};

const variantClasses = {
	primary:
		"bg-primary text-white shadow-[0_4px_16px_rgba(43,157,244,0.35)] hover:bg-primary-hover",
	dark: "bg-inverse-surface text-white hover:bg-inverse-surface-hover",
	outline:
		"border border-inverse-surface bg-white text-inverse-surface hover:bg-surface-container-low",
} as const;

const sizeClasses = {
	sm: "h-9 gap-1.5 px-4 text-[13px]",
	md: "h-11 gap-2 px-6 text-sm",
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
				"group/button inline-flex shrink-0 items-center justify-center rounded-full border border-transparent font-medium whitespace-nowrap transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-white motion-reduce:transition-none",
				variantClasses[variant],
				sizeClasses[size],
				className,
			)}
		>
			{children}
		</Link>
	);
}
