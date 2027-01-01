"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { BlockTimeline } from "../_components/BlockTimeline";
import { DatePicker } from "../_components/DatePicker";
import { formatDuration } from "../_components/duration";
import { TopicClusters } from "../_components/TopicClusters";
import { WeekBoard } from "../_components/WeekBoard";
import { useDashboardWeek } from "../_hooks/dashboard/hook-client";

// SidebarInset already renders the single <main> landmark for protected
// pages, so this section roots at a plain <div>.
const pageClass = "mx-auto w-full max-w-6xl px-4 py-5 sm:px-6 sm:py-8";
const titleClass =
	"font-heading text-2xl font-semibold tracking-[-0.01em] text-on-surface sm:text-[28px]";

export function DashboardSection() {
	const [selectedDate, setSelectedDate] = useState<string | undefined>(
		undefined,
	);
	const { data, isPending, isError, refetch } = useDashboardWeek(selectedDate);

	if (isPending) {
		return (
			<div aria-busy="true" className={`${pageClass} space-y-5`}>
				<div>
					<h1 className={titleClass}>Dashboard</h1>
					<p role="status" className="mt-1 text-sm text-on-surface-muted">
						Loading your week…
					</p>
				</div>
				<div aria-hidden="true" className="space-y-5">
					<Skeleton className="h-72 rounded-3xl bg-white motion-reduce:animate-none" />
					<div className="grid gap-5 lg:grid-cols-12">
						<Skeleton className="h-56 rounded-3xl bg-white motion-reduce:animate-none lg:col-span-7" />
						<Skeleton className="h-56 rounded-3xl bg-white motion-reduce:animate-none lg:col-span-5" />
					</div>
				</div>
			</div>
		);
	}

	if (isError || !data) {
		return (
			<div className={pageClass}>
				<h1 className={titleClass}>Dashboard</h1>
				<div
					role="alert"
					className="mt-5 rounded-3xl border border-destructive/30 bg-white p-5 shadow-[0_1px_3px_rgba(11,13,26,0.07)] sm:p-6"
				>
					<p className="text-sm font-medium text-on-surface">
						Couldn’t load your week
					</p>
					<p className="mt-1 text-sm text-on-surface-muted">
						Something went wrong fetching your study blocks. Please try again.
					</p>
					<Button
						type="button"
						variant="outline"
						size="sm"
						className="mt-4 rounded-md"
						onClick={() => void refetch()}
					>
						Try again
					</Button>
				</div>
			</div>
		);
	}

	const blockCount = data.days.reduce((sum, day) => sum + day.blocks.length, 0);
	const totalMinutes = data.days.reduce(
		(sum, day) =>
			sum + day.blocks.reduce((daySum, block) => daySum + block.minutes, 0),
		0,
	);
	const studyDays = data.days.filter((day) => day.blocks.length > 0).length;

	return (
		<div className={`${pageClass} space-y-5`}>
			<div className="flex flex-wrap items-start justify-between gap-3">
				<div>
					<h1 className={titleClass}>Dashboard</h1>
					<p className="mt-1 text-sm text-on-surface-muted">
						{blockCount === 0
							? "Nothing planned this week yet."
							: `${blockCount} ${blockCount === 1 ? "session" : "sessions"} · ${formatDuration(totalMinutes)} planned · ${studyDays} study ${studyDays === 1 ? "day" : "days"}`}
					</p>
				</div>
				<div className="flex items-center gap-2">
					{selectedDate ? (
						<Button
							type="button"
							variant="ghost"
							size="sm"
							className="rounded-md"
							onClick={() => setSelectedDate(undefined)}
						>
							This week
						</Button>
					) : null}
					<DatePicker value={selectedDate} onChange={setSelectedDate} />
				</div>
			</div>

			<WeekBoard weekLabel={data.weekLabel} days={data.days} />

			<div className="grid gap-5 lg:grid-cols-12">
				<TopicClusters groups={data.topicGroups} className="lg:col-span-7" />
				<BlockTimeline
					focusBlocks={data.focusBlocks}
					className="lg:col-span-5"
				/>
			</div>
		</div>
	);
}
