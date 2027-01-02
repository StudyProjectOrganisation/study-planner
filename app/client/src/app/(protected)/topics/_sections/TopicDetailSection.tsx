"use client";

import type {
	TaskResponse,
	TaskStatus,
} from "@study-planner/shared/schema/task";
import { ArrowLeft, ArrowRight, Flag, ListTodo } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { formatDuration } from "../_components/duration";
import { PRIORITY_LABELS, STATUS_OPTIONS } from "../_components/labels";
import { TopicDetailSkeleton } from "../_components/TopicDetailSkeleton";
import {
	useCourse,
	useTopic,
	useUpdateTopicStatus,
} from "../_hooks/topics/hook-client";

// SidebarInset already renders the single <main> landmark for protected
// pages, so this section roots at a plain <div>.
const pageClass = "mx-auto w-full max-w-6xl px-4 py-5 sm:px-6 sm:py-8";
const panelClass =
	"rounded-3xl border border-outline bg-white p-5 shadow-[0_1px_3px_rgba(11,13,26,0.07)] sm:p-6";
const backLinkClass =
	"inline-flex h-9 items-center gap-1.5 rounded-md border border-outline px-3 text-sm font-medium text-on-surface transition-colors duration-150 hover:text-primary-hover focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring";
const selectClass =
	"h-10 w-full rounded-md border border-outline-variant bg-white px-2 text-sm text-on-surface transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring disabled:opacity-50";

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
	day: "numeric",
	month: "short",
	year: "numeric",
	timeZone: "UTC",
});

function formatDate(iso: string): string {
	return dateFormatter.format(new Date(iso));
}

// Decorative priority flag; the priority word itself stays in the details
// list, so colour never carries the meaning alone.
const PRIORITY_FLAG: Record<TaskResponse["priority"], string> = {
	URGENT: "text-destructive",
	IMPORTANT: "text-highlight-orange",
	MEDIUM: "text-primary",
	LOW: "text-on-surface-muted",
};

export function TopicDetailSection({ id }: { id: string }) {
	const topicQuery = useTopic(id);
	const updateStatusMutation = useUpdateTopicStatus();
	const topic = topicQuery.data;
	// The owning course is fetched only once the topic (and its subjectId)
	// has loaded, so the link never points at a guess.
	const courseQuery = useCourse(topic?.subjectId);
	const course = courseQuery.data;

	if (topicQuery.isPending) {
		return (
			<div aria-busy="true" className={`${pageClass} space-y-5`}>
				<div>
					<h1 className="sr-only">Topic details</h1>
					<p role="status" className="mt-1 text-sm text-on-surface-muted">
						Loading this topic…
					</p>
				</div>
				<TopicDetailSkeleton />
			</div>
		);
	}

	if (topicQuery.isError || !topic) {
		return (
			<div className={pageClass}>
				<h1 className="sr-only">Topic details</h1>
				<Link href="/topics" className={backLinkClass}>
					<ArrowLeft aria-hidden="true" className="size-4" />
					All topics
				</Link>
				<div
					role="alert"
					className="mt-5 rounded-3xl border border-destructive/30 bg-white p-5 shadow-[0_1px_3px_rgba(11,13,26,0.07)] sm:p-6"
				>
					<p className="text-sm font-medium text-on-surface">
						Couldn’t load this topic
					</p>
					<p className="mt-1 text-sm text-on-surface-muted">
						Something went wrong fetching this topic. Please try again.
					</p>
					<Button
						type="button"
						variant="outline"
						size="sm"
						className="mt-4 rounded-md"
						onClick={() => void topicQuery.refetch()}
					>
						Try again
					</Button>
				</div>
			</div>
		);
	}

	const handleStatusChange = (status: TaskStatus) => {
		if (status !== topic.status) {
			updateStatusMutation.mutate({ id: topic.id, status });
		}
	};

	const detailRows: { label: string; value: string }[] = [
		{
			label: "Priority",
			value: `${PRIORITY_LABELS[topic.priority]} priority`,
		},
		{
			label: "Estimated time",
			value:
				topic.estimatedMinutes && topic.estimatedMinutes > 0
					? formatDuration(topic.estimatedMinutes)
					: "No time planned",
		},
		{
			label: "Due",
			value: topic.dueAt ? formatDate(topic.dueAt) : "No due date",
		},
		{
			label: "Completed",
			value: topic.completedAt ? formatDate(topic.completedAt) : "Not yet",
		},
		{
			label: "Added · last updated",
			value: `${formatDate(topic.createdAt)} · ${formatDate(topic.updatedAt)}`,
		},
	];

	return (
		<div className={`${pageClass} space-y-5`}>
			<Link href="/topics" className={backLinkClass}>
				<ArrowLeft aria-hidden="true" className="size-4" />
				All topics
			</Link>

			{updateStatusMutation.isError ? (
				<p role="alert" className="text-sm text-destructive">
					Couldn’t update that topic. Please try again.
				</p>
			) : null}

			<article className={panelClass}>
				<div className="flex flex-wrap items-start justify-between gap-3">
					<div className="min-w-0">
						<h1
							className={
								topic.status === "DONE"
									? "wrap-break-word font-heading text-2xl font-semibold tracking-[-0.01em] text-on-surface-muted line-through decoration-outline-strong sm:text-[28px]"
									: "wrap-break-word font-heading text-2xl font-semibold tracking-[-0.01em] text-on-surface sm:text-[28px]"
							}
						>
							{topic.title}
						</h1>
						<p className="mt-1 flex items-center gap-1.5 text-sm tabular-nums text-on-surface-muted">
							<Flag
								aria-hidden="true"
								className={`size-3.5 shrink-0 ${PRIORITY_FLAG[topic.priority]}`}
							/>
							<span>
								{PRIORITY_LABELS[topic.priority]} priority
								{topic.estimatedMinutes && topic.estimatedMinutes > 0
									? ` · ${formatDuration(topic.estimatedMinutes)} planned`
									: ""}
								{topic.dueAt ? ` · Due ${formatDate(topic.dueAt)}` : ""}
							</span>
						</p>
					</div>
					<div className="w-44 shrink-0">
						<label
							htmlFor={`topic-detail-status-${topic.id}`}
							className="mb-1.5 block text-sm font-medium text-on-surface"
						>
							Status
						</label>
						<select
							id={`topic-detail-status-${topic.id}`}
							aria-label={`Status for ${topic.title}`}
							value={topic.status}
							disabled={updateStatusMutation.isPending}
							onChange={(event) =>
								handleStatusChange(event.target.value as TaskStatus)
							}
							className={selectClass}
						>
							{STATUS_OPTIONS.map((option) => (
								<option key={option.value} value={option.value}>
									{option.label}
								</option>
							))}
						</select>
					</div>
				</div>

				{topic.description ? (
					<div className="mt-5">
						<h2 className="font-heading text-base font-semibold text-on-surface">
							Description
						</h2>
						<p className="mt-2 max-w-prose whitespace-pre-wrap wrap-break-word text-sm leading-relaxed text-on-surface-muted">
							{topic.description}
						</p>
					</div>
				) : (
					<p className="mt-5 inline-flex items-center gap-1.5 rounded-md border border-dashed border-outline-variant px-3 py-2 text-sm text-on-surface-muted">
						<ListTodo aria-hidden="true" className="size-4 shrink-0" />
						No description for this topic yet.
					</p>
				)}

				<dl className="mt-5 divide-y divide-outline">
					{detailRows.map((row) => (
						<div
							key={row.label}
							className="flex flex-wrap items-baseline justify-between gap-2 py-2.5"
						>
							<dt className="text-sm text-on-surface-muted">{row.label}</dt>
							<dd className="shrink-0 text-sm font-medium tabular-nums text-on-surface">
								{row.value}
							</dd>
						</div>
					))}
				</dl>
			</article>

			<article className={panelClass}>
				<h2 className="font-heading text-lg font-semibold text-on-surface">
					Belongs to
				</h2>
				{courseQuery.isPending ? (
					<p role="status" className="mt-3 text-sm text-on-surface-muted">
						Loading its course…
					</p>
				) : courseQuery.isError || !course ? (
					<p className="mt-3 text-sm text-on-surface-muted">
						This topic’s course couldn’t be loaded.
					</p>
				) : (
					<div className="mt-3 flex flex-wrap items-center justify-between gap-3">
						<div className="flex min-w-0 items-center gap-3.5">
							<span
								aria-hidden="true"
								className="flex size-12 shrink-0 items-center justify-center rounded-2xl font-heading text-lg font-semibold shadow-[0_1px_2px_rgba(11,13,26,0.08)]"
								style={{ backgroundColor: course.color }}
							>
								{course.name.trim().charAt(0).toUpperCase() || "?"}
							</span>
							<div className="min-w-0">
								<h3 className="truncate font-heading text-base font-semibold text-on-surface">
									{course.name}
								</h3>
								<p className="mt-0.5 text-sm tabular-nums text-on-surface-muted">
									Added {formatDate(course.createdAt)}
								</p>
							</div>
						</div>
						<Link
							href={`/courses/${course.id}`}
							className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md border border-outline px-3 text-sm font-medium text-on-surface transition-colors duration-150 hover:text-primary-hover focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
						>
							View course
							<ArrowRight aria-hidden="true" className="size-4" />
						</Link>
					</div>
				)}
			</article>
		</div>
	);
}
