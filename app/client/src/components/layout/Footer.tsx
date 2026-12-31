"use client";

import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import Link from "next/link";

const links = [
	{ href: "#features", label: "Features" },
	{ href: "#how-it-works", label: "How it works" },
	{ href: "#preview", label: "Preview" },
	{ href: "#faq", label: "FAQ" },
];

const socials = [
	{
		label: "GitHub repository",
		href: "https://github.com/StudyProjectOrganisation/study-planner",
		glyph: "GH",
		external: true,
	},
	{ label: "LinkedIn", href: "#", glyph: "in", external: false },
	{ label: "X (Twitter)", href: "#", glyph: "X", external: false },
	{ label: "Instagram", href: "#", glyph: "IG", external: false },
] as const;

const focusRing =
	"focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-inverse-surface";

const peekTiles = [
	{
		name: "Amara Chen",
		tone: "bg-[linear-gradient(150deg,var(--highlight-peach),var(--highlight-orange))]",
		rotate: "-rotate-6",
	},
	{
		name: "Leo Park",
		tone: "bg-[linear-gradient(150deg,var(--accent-mint),var(--primary))]",
		rotate: "-rotate-2",
	},
	{
		name: "Maya Rao",
		tone: "bg-[linear-gradient(150deg,var(--highlight-yellow),var(--highlight-orange))]",
		rotate: "rotate-1",
	},
	{
		name: "Jonas Weber",
		tone: "bg-[linear-gradient(150deg,var(--accent-violet),var(--accent-purple))]",
		rotate: "rotate-3",
	},
	{
		name: "Sofia Lima",
		tone: "bg-[linear-gradient(150deg,var(--highlight-teal),var(--primary))]",
		rotate: "rotate-6",
	},
] as const;

function initialsOf(name: string) {
	return name
		.split(" ")
		.map((part) => part[0])
		.join("");
}

/** Dark rounded footer card with tilted student tiles peeking over its top edge. */
export function Footer() {
	return (
		<footer className="px-3 pb-3 sm:px-5 sm:pb-5">
			<div
				aria-hidden="true"
				className="relative z-0 -mb-12 flex justify-center gap-2 px-4 sm:gap-3"
			>
				{peekTiles.map((tile, i) => (
					<motion.span
						key={tile.name}
						className={`flex size-20 shrink-0 flex-col items-center rounded-[20px] pt-3 shadow-lg ring-4 ring-white min-[480px]:size-24 sm:pt-4 lg:size-36 ${tile.tone} ${tile.rotate} ${i >= 3 ? "max-sm:hidden" : ""}`}
						initial={{ opacity: 0, y: 36 }}
						whileInView={{ opacity: 1, y: 0 }}
						viewport={{ once: true, margin: "-40px" }}
						transition={{
							type: "spring",
							stiffness: 180,
							damping: 20,
							delay: i * 0.07,
						}}
						whileHover={{ y: -6 }}
					>
						<span className="flex size-10 items-center justify-center rounded-full bg-white text-xs font-bold text-inverse-surface shadow-md ring-4 ring-white/40 sm:size-12 sm:text-sm">
							{initialsOf(tile.name)}
						</span>
						<span className="mt-1.5 hidden text-xs font-medium text-white drop-shadow sm:block">
							{tile.name.split(" ")[0]}
						</span>
					</motion.span>
				))}
			</div>

			<div className="relative z-10 rounded-[28px] bg-inverse-surface px-6 py-8 text-white sm:px-10">
				<div className="flex flex-col items-center justify-between gap-6 md:flex-row">
					<Link
						href="/"
						className={`flex items-center gap-2 rounded-md ${focusRing}`}
					>
						<span className="flex size-8 items-center justify-center rounded-lg bg-[linear-gradient(135deg,var(--highlight-teal),var(--primary))] text-white">
							<Sparkles
								aria-hidden="true"
								className="size-4.5"
								strokeWidth={2}
							/>
						</span>
						<span className="text-[17px] font-semibold tracking-[-0.01em]">
							study planner
						</span>
					</Link>

					<nav
						aria-label="Footer"
						className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2"
					>
						{links.map((link) => (
							<Link
								key={link.href}
								href={link.href}
								className={`rounded-sm text-sm text-white/80 transition-colors hover:text-white ${focusRing}`}
							>
								{link.label}
							</Link>
						))}
					</nav>

					<div className="flex items-center gap-2">
						{socials.map(({ label, href, glyph, external }) =>
							external ? (
								<a
									key={label}
									href={href}
									target="_blank"
									rel="noopener noreferrer"
									aria-label={label}
									className={`flex size-9 items-center justify-center rounded-full border border-white/20 text-[11px] font-bold text-white/80 transition-colors hover:bg-white/10 hover:text-white ${focusRing}`}
								>
									<span>{glyph}</span>
								</a>
							) : (
								<Link
									key={label}
									href={href}
									aria-label={label}
									className={`flex size-9 items-center justify-center rounded-full border border-white/20 text-[11px] font-bold text-white/80 transition-colors hover:bg-white/10 hover:text-white ${focusRing}`}
								>
									<span>{glyph}</span>
								</Link>
							),
						)}
					</div>
				</div>

				<div className="mt-10 flex flex-col gap-2 text-xs text-white/60 sm:mt-14 sm:flex-row sm:items-center sm:justify-between">
					<p className="flex gap-5">
						<Link
							href="#"
							className={`rounded-sm transition-colors hover:text-white ${focusRing}`}
						>
							Privacy Policy
						</Link>
						<Link
							href="#"
							className={`rounded-sm transition-colors hover:text-white ${focusRing}`}
						>
							Terms and Conditions
						</Link>
					</p>
					<p>© 2026 Study Planner. All rights reserved.</p>
				</div>
			</div>
		</footer>
	);
}
