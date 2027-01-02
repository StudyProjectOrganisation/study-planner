"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { CourseProgressRow } from "../_components/CourseProgressRow";
import { CourseTimeChart } from "../_components/CourseTimeChart";
import { DatedTopicRow } from "../_components/DatedTopicRow";
import { formatDuration } from "../_components/duration";
import { ProgressBar } from "../_components/ProgressBar";
import { TopicStatusChart } from "../_components/TopicStatusChart";
import { useProgress } from "../_hooks/progress/hook-client";

// SidebarInset already renders the single <main> landmark for protected
// pages, so this section roots at a plain <div>.
const pageClass = "mx-auto w-full max-w-6xl px-4 py-5 sm:px-6 sm:py-8";
const titleClass =
	"font-heading text-2xl font-semibold tracking-[-0.01em] text-on-surface sm:text-[28px]";
const panelClass =
	"rounded-3xl border border-outline bg-white p-5 shadow-[0_1px_3px_rgba(11,13,26,0.07)] sm:p-6";
const linkButtonClass =
	"mt-3 inline-flex h-8 items-center rounded-md border border-outline px-2.5 text-sm font-medium text-on-surface transition-colors duration-150 hover:text-primary-hover focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring";

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
	day: "numeric",
	month: "short",
	year: "numeric",
	timeZone: "UTC",
});

type CourseSort = "progress" | "name" | "topics";

const COURSE_SORT_OPTIONS = [
	{ value: "progress", label: "Most progress" },
	{ value: "name", label: "Course name" },
	{ value: "topics", label: "Most topics" },
] as const satisfies readonly { value: CourseSort; label: string }[];

function formatDate(iso: string): string {
	return dateFormatter.format(new Date(iso));
}

export function ProgressSection() {
	const [courseSort, setCourseSort] = useState<CourseSort>("progress");
	const { data, isPending, isError, refetch } = useProgress();

	if (isPending) {
		return (
			<div aria-busy="true" className={`${pageClass} space-y-5`}>
				<div>
					<h1 className={titleClass}>Progress</h1>
					<p role="status" className="mt-1 text-sm text-on-surface-muted">
						Loading your progress…
					</p>
				</div>
				<div aria-hidden="true" className="space-y-5">
					<div className="grid items-start gap-5 lg:grid-cols-12">
						<Skeleton className="h-72 rounded-3xl bg-white motion-reduce:animate-none lg:col-span-7" />
						<Skeleton className="h-72 rounded-3xl bg-white motion-reduce:animate-none lg:col-span-5" />
					</div>
					<Skeleton className="h-56 rounded-3xl bg-white motion-reduce:animate-none" />
				</div>
			</div>
		);
	}

	if (isError || !data) {
		return (
			<div className={pageClass}>
				<h1 className={titleClass}>Progress</h1>
				<div
					role="alert"
					className="mt-5 rounded-3xl border border-destructive/30 bg-white p-5 shadow-[0_1px_3px_rgba(11,13,26,0.07)] sm:p-6"
				>
					<p className="text-sm font-medium text-on-surface">
						Couldn’t load your progress
					</p>
					<p className="mt-1 text-sm text-on-surface-muted">
						Something went wrong fetching your progress. Please try again.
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

	if (!data.hasCourses) {
		return (
			<div className={pageClass}>
				<h1 className={titleClass}>Progress</h1>
				<article className={`${panelClass} mt-5`}>
					<h2 className="font-heading text-lg font-semibold text-on-surface">
						Nothing to measure yet
					</h2>
					<p className="mt-1 text-sm text-on-surface-muted">
						No courses yet, so there is no progress to show. Add a course and
						its topics, and your completion will appear here.
					</p>
					<Link href="/courses" className={linkButtonClass}>
						Go to Courses
					</Link>
				</article>
			</div>
		);
	}

	if (data.totalTopics === 0) {
		return (
			<div className={pageClass}>
				<h1 className={titleClass}>Progress</h1>
				<article className={`${panelClass} mt-5`}>
					<h2 className="font-heading text-lg font-semibold text-on-surface">
						Nothing to measure yet
					</h2>
					<p className="mt-1 text-sm text-on-surface-muted">
						No topics yet. Add a topic to a course to start tracking your
						progress.
					</p>
					<Link href="/topics" className={linkButtonClass}>
						Go to Topics
					</Link>
				</article>
			</div>
		);
	}

	const sortedCourses = [...data.courses].sort((a, b) => {
		if (courseSort === "name") {
			return a.label.localeCompare(b.label);
		}
		if (courseSort === "topics") {
			return b.totalTopics - a.totalTopics || a.label.localeCompare(b.label);
		}
		return b.percent - a.percent || a.label.localeCompare(b.label);
	});

	const statRows: { label: string; value: string }[] = [
		{
			label: "Topics completed",
			value: `${data.doneTopics} of ${data.totalTopics}`,
		},
		{ label: "In progress", value: `${data.inProgressTopics}` },
		{ label: "Still to do", value: `${data.todoTopics}` },
		{
			label: "Estimated time in completed topics",
			value:
				data.doneEstimatedMinutes > 0
					? formatDuration(data.doneEstimatedMinutes)
					: "No time planned",
		},
		{ label: "Study sessions", value: `${data.sessionCount}` },
		{
			label: "Planned session time",
			value:
				data.plannedSessionMinutes > 0
					? formatDuration(data.plannedSessionMinutes)
					: "No sessions planned",
		},
		{
			label: "Studied time",
			value:
				data.studiedMinutes > 0
					? formatDuration(data.studiedMinutes)
					: "Nothing recorded yet",
		},
	];

	return (
		<div className={`${pageClass} space-y-5`}>
			<div>
				<h1 className={titleClass}>Progress</h1>
				<p className="mt-1 text-sm tabular-nums text-on-surface-muted">
					{data.doneTopics} of {data.totalTopics}{" "}
					{data.totalTopics === 1 ? "topic" : "topics"} done · {data.percent}%
					{data.studiedMinutes > 0
						? ` · ${formatDuration(data.studiedMinutes)} studied`
						: ""}
				</p>
			</div>

			<div className="grid items-start gap-5 lg:grid-cols-12">
				<article className={`${panelClass} lg:col-span-7`}>
					<h2 className="font-heading text-lg font-semibold text-on-surface">
						Overall
					</h2>
					<p className="mt-3 flex items-baseline gap-2">
						<span className="font-heading text-4xl font-semibold tabular-nums text-on-surface">
							{data.percent}%
						</span>
						<span className="text-sm tabular-nums text-on-surface-muted">
							{data.doneTopics} of {data.totalTopics}{" "}
							{data.totalTopics === 1 ? "topic" : "topics"} done
						</span>
					</p>
					<ProgressBar
						value={data.percent}
						label="Overall completion"
						className="mt-3"
					/>

					<div className="mt-5">
						<TopicStatusChart
							doneTopics={data.doneTopics}
							inProgressTopics={data.inProgressTopics}
							todoTopics={data.todoTopics}
							totalTopics={data.totalTopics}
							percent={data.percent}
						/>
					</div>

					<dl className="mt-4 divide-y divide-outline">
						{statRows.map((row) => (
							<div
								key={row.label}
								className="flex items-baseline justify-between gap-4 py-2.5"
							>
								<dt className="text-sm text-on-surface-muted">{row.label}</dt>
								<dd className="shrink-0 text-sm font-medium tabular-nums text-on-surface">
									{row.value}
								</dd>
							</div>
						))}
					</dl>
					<p className="mt-3 text-sm text-on-surface-muted">
						Studied time counts sessions with recorded start and end times.
						Estimated time is the estimate on each topic.
					</p>
				</article>

				<div className="space-y-5 lg:col-span-5">
					<article className={panelClass}>
						<h2 className="font-heading text-lg font-semibold text-on-surface">
							Recently completed
						</h2>
						{data.recentCompleted.length === 0 ? (
							<p className="mt-3 text-sm text-on-surface-muted">
								Nothing completed yet. Topics you mark done on the Topics page
								will appear here.
							</p>
						) : (
							<ul className="mt-2 divide-y divide-outline">
								{data.recentCompleted.map((topic) => (
									<li key={topic.id} className="py-3 first:pt-2 last:pb-0">
										<DatedTopicRow
											title={topic.title}
											detail={`Completed ${formatDate(topic.completedAt)} · ${topic.subjectName}`}
										/>
									</li>
								))}
							</ul>
						)}
					</article>

					<article className={panelClass}>
						<h2 className="font-heading text-lg font-semibold text-on-surface">
							Overdue
						</h2>
						{data.overdueTopics.length === 0 ? (
							<p className="mt-3 text-sm text-on-surface-muted">
								Nothing overdue. Topics past their due date will appear here.
							</p>
						) : (
							<ul className="mt-2 divide-y divide-outline">
								{data.overdueTopics.map((topic) => (
									<li key={topic.id} className="py-3 first:pt-2 last:pb-0">
										<DatedTopicRow
											title={topic.title}
											detail={`Due ${formatDate(topic.dueAt)} · ${topic.subjectName}`}
										/>
									</li>
								))}
							</ul>
						)}
					</article>
				</div>
			</div>

			{data.courses.some(
				(course) => course.estimatedMinutes > 0 || course.studiedMinutes > 0,
			) ? (
				<article className={panelClass}>
					<h2 className="font-heading text-lg font-semibold text-on-surface">
						Time by course
					</h2>
					<p className="mt-1 text-sm text-on-surface-muted">
						Estimated time is the estimate on each topic. Studied time counts
						sessions with recorded start and end times.
					</p>
					<div className="mt-3">
						<CourseTimeChart courses={data.courses} />
					</div>
				</article>
			) : null}

			<article className={panelClass}>
				<div className="flex flex-wrap items-start justify-between gap-3">
					<div>
						<h2 className="font-heading text-lg font-semibold text-on-surface">
							By course
						</h2>
						<p className="mt-1 text-sm text-on-surface-muted">
							{sortedCourses.length}{" "}
							{sortedCourses.length === 1 ? "course" : "courses"} with topics
						</p>
					</div>
					{sortedCourses.length > 1 ? (
						<div>
							<label htmlFor="progress-course-sort" className="sr-only">
								Sort courses
							</label>
							<select
								id="progress-course-sort"
								value={courseSort}
								onChange={(event) =>
									setCourseSort(event.target.value as CourseSort)
								}
								className="h-9 rounded-md border border-outline-variant bg-white px-2 text-sm text-on-surface transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
							>
								{COURSE_SORT_OPTIONS.map((option) => (
									<option key={option.value} value={option.value}>
										{option.label}
									</option>
								))}
							</select>
						</div>
					) : null}
				</div>

				<ul className="mt-2 divide-y divide-outline">
					{sortedCourses.map((progress) => (
						<li key={progress.id} className="py-4 first:pt-3 last:pb-0">
							<CourseProgressRow progress={progress} />
						</li>
					))}
				</ul>
			</article>
		</div>
	);
}
