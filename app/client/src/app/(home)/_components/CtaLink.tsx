import Link from "next/link";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";

type CtaLinkProps = {
	href: string;
	children: ReactNode;
	variant?: "primary" | "outline" | "ghost";
	size?: "sm" | "md";
	className?: string;
};

const variantClasses = {
	primary:
		"bg-primary text-on-primary hover:bg-primary-hover focus-visible:border-primary",
	outline:
		"border-outline-strong bg-background text-on-surface-subtle hover:border-on-surface hover:bg-surface-container-low hover:text-on-surface focus-visible:border-primary",
	ghost:
		"bg-surface-container-low text-on-surface-muted hover:bg-outline hover:text-on-surface focus-visible:border-primary",
} as const;

const sizeClasses = {
	sm: "h-9 gap-1.5 px-4 text-sm",
	md: "h-11 gap-2 px-5 text-sm",
} as const;

export function CtaLink({
	href,
	children,
	variant = "primary",
	size = "md",
	className,
}: CtaLinkProps) {
	return (
		<Button
			nativeButton={false}
			render={<Link href={href} />}
			className={cn(
				"rounded-md font-medium transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background",
				variantClasses[variant],
				sizeClasses[size],
				className,
			)}
		>
			{children}
		</Button>
	);
}
