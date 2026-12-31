"use client";

import { Menu } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const focusRing =
	"focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const linkClass = `block rounded-md px-3 py-2 text-sm text-on-surface-muted transition-colors duration-150 ease-out hover:bg-surface-container-low hover:text-on-surface ${focusRing}`;

export function MobileMenu({
	items,
}: {
	items: { href: string; label: string }[];
}) {
	const [open, setOpen] = useState(false);
	const root = useRef<HTMLDivElement>(null);
	const button = useRef<HTMLButtonElement>(null);
	const close = () => setOpen(false);

	useEffect(() => {
		if (!open) return;

		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key !== "Escape") return;
			setOpen(false);
			button.current?.focus();
		};
		// closes on a press or a focus move outside the menu
		const onOutside = (event: Event) => {
			if (!root.current?.contains(event.target as Node)) setOpen(false);
		};

		document.addEventListener("keydown", onKeyDown);
		document.addEventListener("pointerdown", onOutside);
		document.addEventListener("focusin", onOutside);
		return () => {
			document.removeEventListener("keydown", onKeyDown);
			document.removeEventListener("pointerdown", onOutside);
			document.removeEventListener("focusin", onOutside);
		};
	}, [open]);

	return (
		<div ref={root} className="relative lg:hidden">
			<button
				ref={button}
				type="button"
				aria-expanded={open}
				aria-controls="mobile-nav"
				aria-label="Menu"
				onClick={() => setOpen(!open)}
				className={`flex size-10 items-center justify-center rounded-full bg-surface-container-low text-on-surface transition-colors duration-150 hover:bg-surface-container-low ${focusRing}`}
			>
				<Menu aria-hidden="true" className="size-5" />
			</button>
			<nav
				id="mobile-nav"
				aria-label="Mobile"
				hidden={!open}
				className="absolute right-0 top-12 z-50 w-56 rounded-[20px] border border-outline bg-white p-2 shadow-[0_16px_40px_rgba(11,13,26,0.16)]"
			>
				<ul>
					{items.map((item) => (
						<li key={item.href}>
							<Link href={item.href} onClick={close} className={linkClass}>
								{item.label}
							</Link>
						</li>
					))}
					<li className="mt-1 border-t border-outline pt-1 sm:hidden">
						<Link href="/sign-in" onClick={close} className={linkClass}>
							Sign in
						</Link>
					</li>
				</ul>
			</nav>
		</div>
	);
}
