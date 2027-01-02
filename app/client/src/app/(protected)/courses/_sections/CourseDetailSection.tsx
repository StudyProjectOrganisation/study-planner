"use client";

import type {
	TaskResponse,
	TaskStatus,
} from "@study-planner/shared/schema/task";
import { ArrowLeft, ArrowRight, BookOpen, Flag } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { CourseDetailSkeleton } from "../_components/CourseDetailSkeleton";
import { formatDuration } from "../_components/duration";
import { useCourse, useTasks } from "../_hooks/courses/hook-client";

// SidebarInset already renders the single <main> landmark for protected
// pages, so this section roots at a plain <div>.
const pageClass = "mx-auto w-full max-w-6xl px-4 py-5 sm:px-6 sm:py-8";
const panelClass =
	"rounded-3xl border border-outline bg-white p-5 shadow-[0_1px_3px_rgba(11,13,26,0.07)] sm:p-6";
const backLinkClass =
	"inline-flex h-9 items-center gap-1.5 rounded-md border border-outline px-3 text-sm font-medium text-on-surface transition-colors duration-150 hover:text-primary-hover focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring";

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
	day: "numeric",
	month: "short",
	year: "numeric",
	timeZone: "UTC",
});

function formatDate(iso: string): string {
	return dateFormatter.format(new Date(iso));
}

const STATUS_DOT: Record<TaskStatus, string> = {
	TODO: "bg-outline-strong",
	IN_PROGRESS: "bg-primary",
	DONE: "bg-highlight-teal",
};

const STATUS_LABEL: Record<TaskStatus, string> = {
	TODO: "To do",
	IN_PROGRESS: "In progress",
	DONE: "Done",
};

const PRIORITY_LABEL: Record<TaskResponse["priority"], string> = {
	URGENT: "Urgent",
	IMPORTANT: "Important",
	MEDIUM: "Medium",
	LOW: "Low",
};

const PRIORITY_FLAG: Record<TaskResponse["priority"], string> = {
	URGENT: "text-destructive",
	IMPORTANT: "text-highlight-orange",
	MEDIUM: "text-primary",
	LOW: "text-on-surface-muted",
};

function DetailTopicRow({ topic }: { topic: TaskResponse }) {
	const metaParts = [
		topic.estimatedMinutes && topic.estimatedMinutes > 0
			? `${formatDuration(topic.estimatedMinutes)} planned`
			: null,
		topic.dueAt ? `Due ${formatDate(topic.dueAt)}` : null,
	].filter((part): part is string => part !== null);

	return (
		<div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2">
			<span
				aria-hidden="true"
				className={`size-2.5 shrink-0 rounded-full ${STATUS_DOT[topic.status]}`}
			/>
			<div className="min-w-0 flex-1 basis-48">
				<h4
					className={
						topic.status === "DONE"
							? "truncate font-heading text-base font-semibold text-on-surface-muted line-through decoration-outline-strong"
							: "truncate font-heading text-base font-semibold text-on-surface"
					}
				>
					<Link
						href={`/topics/${topic.id}`}
						className="rounded-sm transition-colors duration-150 hover:text-primary-hover focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
					>
						{topic.title}
					</Link>
				</h4>
				<p className="mt-0.5 flex items-center gap-1.5 text-sm tabular-nums text-on-surface-muted">
					<Flag
						aria-hidden="true"
						className={`size-3.5 shrink-0 ${PRIORITY_FLAG[topic.priority]}`}
					/>
					<span>
						{PRIORITY_LABEL[topic.priority]} priority
						{metaParts.length > 0 ? ` · ${metaParts.join(" · ")}` : ""}
					</span>
				</p>
				{topic.description ? (
					<p className="mt-1.5 line-clamp-2 text-sm leading-snug text-on-surface-muted">
						{topic.description}
					</p>
				) : null}
			</div>
			<span className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-outline bg-surface-container-low px-2.5 py-1 text-xs font-medium text-on-surface-muted">
				<span
					aria-hidden="true"
					className={`size-2 rounded-full ${STATUS_DOT[topic.status]}`}
				/>
				{STATUS_LABEL[topic.status]}
			</span>
		</div>
	);
}

export function CourseDetailSection({ id }: { id: string }) {
	const courseQuery = useCourse(id);
	const tasksQuery = useTasks();
	const course = courseQuery.data;
	const isPending = courseQuery.isPending || tasksQuery.isPending;
	const isError = courseQuery.isError || tasksQuery.isError;
	const refetch = () => {
		void courseQuery.refetch();
		void tasksQuery.refetch();
	};

	if (isPending) {
		return (
			<div aria-busy="true" className={`${pageClass} space-y-5`}>
				<div>
					<h1 className="sr-only">Course details</h1>
					<p role="status" className="mt-1 text-sm text-on-surface-muted">
						Loading this course…
					</p>
				</div>
				<CourseDetailSkeleton />
			</div>
		);
	}

	if (isError || !course) {
		return (
			<div className={pageClass}>
				<h1 className="sr-only">Course details</h1>
				<Link href="/courses" className={backLinkClass}>
					<ArrowLeft aria-hidden="true" className="size-4" />
					All courses
				</Link>
				<div
					role="alert"
					className="mt-5 rounded-3xl border border-destructive/30 bg-white p-5 shadow-[0_1px_3px_rgba(11,13,26,0.07)] sm:p-6"
				>
					<p className="text-sm font-medium text-on-surface">
						Couldn’t load this course
					</p>
					<p className="mt-1 text-sm text-on-surface-muted">
						Something went wrong fetching this course. Please try again.
					</p>
					<Button
						type="button"
						variant="outline"
						size="sm"
						className="mt-4 rounded-md"
						onClick={refetch}
					>
						Try again
					</Button>
				</div>
			</div>
		);
	}

	const topics = (tasksQuery.data ?? [])
		.filter((task) => task.subjectId === course.id)
		.sort((a, b) => a.title.localeCompare(b.title));
	const doneCount = topics.filter((topic) => topic.status === "DONE").length;
	const inProgressCount = topics.filter(
		(topic) => topic.status === "IN_PROGRESS",
	).length;
	const plannedMinutes = topics.reduce(
		(sum, topic) => sum + (topic.estimatedMinutes ?? 0),
		0,
	);

	// One ruled stat line instead of three identical stat cards: the counts
	// read as a single summary, not a feature grid.
	const statLine =
		topics.length === 0
			? "No topics in this course yet"
			: `${topics.length} ${topics.length === 1 ? "topic" : "topics"} · ${doneCount} done · ${inProgressCount} in progress · ${topics.length - doneCount - inProgressCount} to do${
					plannedMinutes > 0
						? ` · ${formatDuration(plannedMinutes)} planned`
						: ""
				}`;

	const detailRows: { label: string; value: ReactNode }[] = [
		{ label: "Added", value: formatDate(course.createdAt) },
		{ label: "Last updated", value: formatDate(course.updatedAt) },
		{
			label: "Colour",
			value: (
				<span className="inline-flex items-center gap-2">
					<span
						aria-hidden="true"
						className="size-3.5 rounded-sm border border-outline"
						style={{ backgroundColor: course.color }}
					/>
					{course.color}
				</span>
			),
		},
	];

	return (
		<div className={`${pageClass} space-y-5`}>
			<Link href="/courses" className={backLinkClass}>
				<ArrowLeft aria-hidden="true" className="size-4" />
				All courses
			</Link>

			<article className="overflow-hidden rounded-3xl border border-outline bg-white shadow-[0_1px_3px_rgba(11,13,26,0.07)]">
				<span
					aria-hidden="true"
					className="block h-1.5 w-full"
					style={{ backgroundColor: course.color }}
				/>
				<div className="p-5 sm:p-6">
					<div className="flex min-w-0 items-center gap-4">
						<span
							aria-hidden="true"
							className="flex size-16 shrink-0 items-center justify-center rounded-2xl font-heading text-2xl font-semibold shadow-[0_1px_2px_rgba(11,13,26,0.08)]"
							style={{ backgroundColor: course.color }}
						>
							{course.name.trim().charAt(0).toUpperCase() || "?"}
						</span>
						<div className="min-w-0">
							<h1 className="wrap-break-word font-heading text-2xl font-semibold tracking-[-0.01em] text-on-surface sm:text-[28px]">
								{course.name}
							</h1>
							<p className="mt-1 text-sm tabular-nums text-on-surface-muted">
								{statLine}
							</p>
						</div>
					</div>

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
				</div>
			</article>

			<article className={panelClass}>
				<div className="flex flex-wrap items-start justify-between gap-3">
					<div>
						<h2 className="font-heading text-lg font-semibold text-on-surface">
							Topics in this course
						</h2>
						<p className="mt-1 text-sm text-on-surface-muted">
							{topics.length === 0
								? "Topics you add to this course will appear here."
								: `${topics.length} ${topics.length === 1 ? "topic" : "topics"}${plannedMinutes > 0 ? ` · ${formatDuration(plannedMinutes)} planned` : ""}`}
						</p>
					</div>
					{topics.length > 0 ? (
						<Link
							href="/topics"
							className="inline-flex h-8 items-center gap-1 rounded-md border border-outline px-2.5 text-sm font-medium text-on-surface transition-colors duration-150 hover:text-primary-hover focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
						>
							All topics
							<ArrowRight aria-hidden="true" className="size-3.5" />
						</Link>
					) : null}
				</div>

				{topics.length === 0 ? (
					<div className="mt-5 flex flex-col items-center rounded-2xl border border-dashed border-outline-variant px-4 py-10 text-center">
						<span
							aria-hidden="true"
							className="flex size-11 items-center justify-center rounded-full bg-surface-container-low text-on-surface-muted"
						>
							<BookOpen className="size-5" />
						</span>
						<p className="mt-3 max-w-sm text-sm text-on-surface-muted">
							No topics yet. Add a topic to this course and it will appear here.
						</p>
						<Link
							href="/topics"
							className="mt-3 inline-flex h-9 items-center rounded-md border border-outline px-3 text-sm font-medium text-on-surface transition-colors duration-150 hover:text-primary-hover focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
						>
							Go to Topics
						</Link>
					</div>
				) : (
					<ul className="mt-2 divide-y divide-outline">
						{topics.map((topic) => (
							<li key={topic.id} className="py-3.5 first:pt-2 last:pb-0">
								<DetailTopicRow topic={topic} />
							</li>
						))}
					</ul>
				)}
			</article>
		</div>
	);
}
