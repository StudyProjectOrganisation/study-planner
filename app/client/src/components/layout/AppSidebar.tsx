"use client";

import {
	CalendarDays,
	FileText,
	ListChecks,
	type LucideIcon,
	Network,
	Sparkles,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentProps } from "react";
import {
	Sidebar,
	SidebarContent,
	SidebarFooter,
	SidebarGroup,
	SidebarGroupLabel,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
} from "@/components/ui/sidebar";

const navItems: { label: string; href: string; icon: LucideIcon }[] = [
	{ label: "Plan", href: "/dashboard", icon: CalendarDays },
	{ label: "Planner", href: "/planner", icon: Sparkles },
	{ label: "Courses", href: "/courses", icon: FileText },
	{ label: "Topics", href: "/topics", icon: Network },
	{ label: "Progress", href: "/progress", icon: ListChecks },
];

/** Workspace sidebar: Plan / Planner / Courses / Topics / Progress pills with the
 *  current route highlighted. Must be rendered inside a SidebarProvider
 *  (e.g. in the protected layout, alongside SidebarInset + SidebarTrigger). */
export function AppSidebar({ ...props }: ComponentProps<typeof Sidebar>) {
	const pathname = usePathname();

	return (
		<Sidebar collapsible="icon" {...props}>
			<SidebarContent>
				<SidebarGroup className="p-4">
					<SidebarGroupLabel className="h-auto px-2 text-xs font-medium uppercase tracking-[0.08em] text-on-surface-muted">
						Workspace
					</SidebarGroupLabel>
					<SidebarMenu className="mt-3 gap-1">
						{navItems.map(({ label, href, icon: Icon }) => {
							const isActive =
								pathname === href ||
								(pathname?.startsWith(`${href}/`) ?? false);

							return (
								<SidebarMenuItem key={label}>
									<SidebarMenuButton
										render={<Link href={href} />}
										isActive={isActive}
										tooltip={label}
										aria-current={isActive ? "page" : undefined}
										className="h-10 gap-2.5 rounded-full px-3.5 text-sm text-on-surface-muted hover:text-on-surface"
									>
										<Icon aria-hidden="true" strokeWidth={1.75} />
										<span>{label}</span>
									</SidebarMenuButton>
								</SidebarMenuItem>
							);
						})}
					</SidebarMenu>
				</SidebarGroup>
			</SidebarContent>
			<SidebarFooter className="p-4">
				<div className="rounded-[20px] bg-card p-3.5 ring-1 ring-outline group-data-[collapsible=icon]:hidden">
					<p className="text-xs font-medium text-on-surface">This week</p>
					<p className="mt-1 text-xs text-on-surface-muted">
						10 blocks across 5 days
					</p>
				</div>
			</SidebarFooter>
		</Sidebar>
	);
}
