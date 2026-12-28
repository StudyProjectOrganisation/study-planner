import { BookOpenCheck, Menu } from "lucide-react";
import Link from "next/link";
import { CtaLink } from "@/app/(home)/_components/CtaLink";

const navItems = [
	{ href: "#features", label: "Features" },
	{ href: "#how-it-works", label: "How it works" },
	{ href: "#preview", label: "Preview" },
	{ href: "#faq", label: "FAQ" },
];

const focusRing =
	"focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background";

export function Navbar() {
	return (
		<header className="sticky top-0 z-50 border-b border-outline bg-background">
			<div className="mx-auto flex h-[72px] w-full max-w-7xl items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
				<Link
					href="/"
					className={`group flex items-center gap-2.5 rounded-md outline-none ${focusRing}`}
				>
					<span className="flex size-8 items-center justify-center rounded-md bg-primary text-on-primary transition-colors duration-150 group-hover:bg-primary-hover">
						<BookOpenCheck
							aria-hidden="true"
							className="size-[18px]"
							strokeWidth={2}
						/>
					</span>
					<span className="font-heading text-[18px] font-semibold tracking-[-0.01em] text-on-surface">
						Study Planner
					</span>
				</Link>

				<nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
					{navItems.map((item) => (
						<Link
							key={item.href}
							href={item.href}
							className={`rounded-md px-3.5 py-2 text-sm text-on-surface-muted transition-colors duration-150 ease-out hover:bg-surface-container-low hover:text-on-surface ${focusRing}`}
						>
							{item.label}
						</Link>
					))}
				</nav>

				<div className="flex items-center gap-2 sm:gap-3">
					<details className="relative lg:hidden">
						<summary
							className={`flex size-10 cursor-pointer list-none items-center justify-center rounded-md border border-outline text-on-surface transition-colors duration-150 ease-out hover:bg-surface-container-low [&::-webkit-details-marker]:hidden ${focusRing}`}
						>
							<Menu aria-hidden="true" className="size-5" />
							<span className="sr-only">Open menu</span>
						</summary>
						<nav
							aria-label="Mobile"
							className="absolute right-0 top-12 z-50 w-56 rounded-lg border border-outline bg-background p-2 shadow-lg"
						>
							<ul className="flex flex-col">
								{navItems.map((item) => (
									<li key={item.href}>
										<Link
											href={item.href}
											className={`block rounded-md px-3 py-2 text-sm text-on-surface-muted transition-colors duration-150 ease-out hover:bg-surface-container-low hover:text-on-surface ${focusRing}`}
										>
											{item.label}
										</Link>
									</li>
								))}
								<li className="mt-1 border-t border-outline pt-1 sm:hidden">
									<Link
										href="/sign-in"
										className={`block rounded-md px-3 py-2 text-sm font-medium text-on-surface transition-colors duration-150 ease-out hover:bg-surface-container-low ${focusRing}`}
									>
										Sign in
									</Link>
								</li>
							</ul>
						</nav>
					</details>

					<Link
						href="/sign-in"
						className={`hidden rounded-md px-3 py-2 text-sm font-medium text-on-surface transition-colors duration-150 ease-out hover:bg-surface-container-low sm:inline-flex ${focusRing}`}
					>
						Sign in
					</Link>
					<CtaLink href="/sign-up" size="sm">
						<span className="hidden sm:inline">Start planning</span>
						<span className="sm:hidden">Get started</span>
					</CtaLink>
				</div>
			</div>
		</header>
	);
}
