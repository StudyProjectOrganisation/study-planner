"use client";

import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import Link from "next/link";
import { MobileMenu } from "./MobileNavbar";

const navItems = [
	{ href: "#features", label: "Features" },
	{ href: "#how-it-works", label: "How it works" },
	{ href: "#preview", label: "Preview" },
	{ href: "#faq", label: "FAQ" },
];

const focusRing =
	"focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-white";

/** Floating pill navbar (video design): logo, links, black Sign in pill. */
export function Navbar() {
	return (
		<motion.header
			className="sticky top-3 z-50 px-3 pt-3 sm:px-5 sm:pt-4"
			initial={{ opacity: 0, y: -24 }}
			animate={{ opacity: 1, y: 0 }}
			transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
		>
			<div className="mx-auto flex h-14 w-full max-w-[980px] items-center justify-between gap-3 rounded-full bg-white py-2 pl-4 pr-2 shadow-[0_4px_24px_rgba(11,13,26,0.10)]">
				<Link
					href="/"
					className={`flex items-center gap-2 rounded-full ${focusRing}`}
				>
					<span className="flex size-8 items-center justify-center rounded-lg bg-[linear-gradient(135deg,var(--highlight-teal),var(--primary))] text-white">
						<Sparkles aria-hidden="true" className="size-4.5" strokeWidth={2} />
					</span>
					<span className="text-[17px] font-semibold tracking-[-0.01em] text-on-surface">
						study planner
					</span>
				</Link>

				<nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
					{navItems.map((item) => (
						<Link
							key={item.href}
							href={item.href}
							className={`rounded-full px-3.5 py-2 text-sm text-on-surface-muted transition-colors duration-150 ease-out hover:bg-surface-container-low hover:text-on-surface ${focusRing}`}
						>
							{item.label}
						</Link>
					))}
				</nav>

				<div className="flex items-center gap-2">
					<MobileMenu items={navItems} />
					<Link
						href="/sign-in"
						className={`hidden rounded-full bg-inverse-surface px-5 py-2.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-inverse-surface-hover sm:inline-flex ${focusRing}`}
					>
						Sign in
					</Link>
				</div>
			</div>
		</motion.header>
	);
}
