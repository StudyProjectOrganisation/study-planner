import { BookOpenCheck, ExternalLink } from "lucide-react";
import Link from "next/link";

type FooterLink = {
	href: string;
	label: string;
	external?: boolean;
};

const footerGroups: Array<{ title: string; links: FooterLink[] }> = [
	{
		title: "Product",
		links: [
			{ href: "#features", label: "Features" },
			{ href: "#how-it-works", label: "How it works" },
			{ href: "#preview", label: "Preview" },
			{ href: "#faq", label: "FAQ" },
		],
	},
	{
		title: "Get started",
		links: [
			{ href: "/sign-up", label: "Create an account" },
			{ href: "/sign-in", label: "Sign in" },
		],
	},
	{
		title: "Source",
		links: [
			{
				href: "https://github.com/StudyProjectOrganisation/study-planner",
				label: "GitHub repository",
				external: true,
			},
		],
	},
];

const focusRing =
	"focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background";

export function Footer() {
	return (
		<footer className="border-t border-outline bg-background">
			<div className="mx-auto w-full max-w-7xl px-5 py-12 sm:px-8 lg:px-12 lg:py-16">
				<div className="grid grid-cols-1 gap-10 md:grid-cols-[minmax(0,1.5fr)_repeat(3,minmax(0,1fr))]">
					<div className="max-w-[300px]">
						<Link
							href="/"
							className={`inline-flex items-center gap-2.5 rounded-md outline-none ${focusRing}`}
						>
							<span className="flex size-8 items-center justify-center rounded-md bg-primary text-on-primary">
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
						<p className="mt-4 type-body-sm text-on-surface-muted">
							Turn your course materials into a balanced, time-aware study plan.
						</p>
					</div>

					{footerGroups.map((group) => (
						<div key={group.title}>
							<p className="type-caption uppercase tracking-[0.08em] text-on-surface-muted">
								{group.title}
							</p>
							<ul className="mt-4 space-y-2.5">
								{group.links.map((link) => (
									<li key={link.label}>
										{link.external ? (
											<a
												href={link.href}
												target="_blank"
												rel="noopener noreferrer"
												className={`inline-flex items-center gap-1 rounded-sm type-body-sm text-on-surface transition-colors duration-150 ease-out hover:text-primary ${focusRing}`}
											>
												{link.label}
												<ExternalLink aria-hidden="true" className="size-3.5" />
												<span className="sr-only"> (opens in new tab)</span>
											</a>
										) : (
											<Link
												href={link.href}
												className={`rounded-sm type-body-sm text-on-surface transition-colors duration-150 ease-out hover:text-primary ${focusRing}`}
											>
												{link.label}
											</Link>
										)}
									</li>
								))}
							</ul>
						</div>
					))}
				</div>

				<div className="mt-12 flex flex-col gap-2 border-t border-outline pt-6 sm:flex-row sm:items-center sm:justify-between">
					<p className="type-caption text-on-surface-muted">
						© 2026 Study Planner. All rights reserved.
					</p>
					<p className="type-caption text-on-surface-muted">
						Made for students who plan ahead.
					</p>
				</div>
			</div>
		</footer>
	);
}
