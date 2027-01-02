"use client";

import { BookOpen, Search } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AddCourseForm } from "../_components/AddCourseForm";
import { CourseRow } from "../_components/CourseRow";
import { CoursesSkeleton } from "../_components/CoursesSkeleton";
import { formatDuration } from "../_components/duration";
import { useCourses, useTasks } from "../_hooks/courses/hook-client";

// SidebarInset already renders the single <main> landmark for protected
// pages, so this section roots at a plain <div>.
const pageClass = "mx-auto w-full max-w-6xl px-4 py-5 sm:px-6 sm:py-8";
const titleClass =
	"font-heading text-2xl font-semibold tracking-[-0.01em] text-on-surface sm:text-[28px]";
const panelClass =
	"rounded-3xl border border-outline bg-white p-5 shadow-[0_1px_3px_rgba(11,13,26,0.07)] sm:p-6";

function coursesLabel(count: number, total: number, query: string): string {
	if (total === 0) {
		return "Add your first course to get started.";
	}
	if (query.trim() !== "") {
		return `${count} of ${total} ${total === 1 ? "course" : "courses"}`;
	}
	return `${count} ${count === 1 ? "course" : "courses"}`;
}

export function CoursesSection() {
	const [query, setQuery] = useState("");
	const coursesQuery = useCourses();
	const tasksQuery = useTasks();
	const data = coursesQuery.data;
	const isPending = coursesQuery.isPending || tasksQuery.isPending;
	const isError = coursesQuery.isError || tasksQuery.isError;
	const refetch = () => {
		void coursesQuery.refetch();
		void tasksQuery.refetch();
	};

	if (isPending) {
		return (
			<div aria-busy="true" className={`${pageClass} space-y-5`}>
				<div>
					<h1 className={titleClass}>Courses</h1>
					<p role="status" className="mt-1 text-sm text-on-surface-muted">
						Loading your courses…
					</p>
				</div>
				<CoursesSkeleton />
			</div>
		);
	}

	if (isError || !data) {
		return (
			<div className={pageClass}>
				<h1 className={titleClass}>Courses</h1>
				<div
					role="alert"
					className="mt-5 rounded-3xl border border-destructive/30 bg-white p-5 shadow-[0_1px_3px_rgba(11,13,26,0.07)] sm:p-6"
				>
					<p className="text-sm font-medium text-on-surface">
						Couldn’t load your courses
					</p>
					<p className="mt-1 text-sm text-on-surface-muted">
						Something went wrong fetching your courses. Please try again.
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

	const tasks = tasksQuery.data ?? [];
	const statsByCourse = new Map<
		string,
		{ taskCount: number; plannedMinutes: number }
	>();
	for (const task of tasks) {
		const stats = statsByCourse.get(task.subjectId) ?? {
			taskCount: 0,
			plannedMinutes: 0,
		};
		stats.taskCount += 1;
		stats.plannedMinutes += task.estimatedMinutes ?? 0;
		statsByCourse.set(task.subjectId, stats);
	}
	const totalPlannedMinutes = tasks.reduce(
		(sum, task) => sum + (task.estimatedMinutes ?? 0),
		0,
	);

	const normalizedQuery = query.trim().toLowerCase();
	const visibleCourses =
		normalizedQuery === ""
			? data
			: data.filter((course) =>
					course.name.toLowerCase().includes(normalizedQuery),
				);

	return (
		<div className={`${pageClass} space-y-5`}>
			<div className="flex items-center gap-3.5">
				<span
					aria-hidden="true"
					className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-surface-tint text-primary"
				>
					<BookOpen className="size-5" />
				</span>
				<div className="min-w-0">
					<h1 className={titleClass}>Courses</h1>
					{data.length > 0 ? (
						<p className="mt-1 text-sm tabular-nums text-on-surface-muted">
							{tasks.length === 1 ? "1 topic" : `${tasks.length} topics`} ·{" "}
							{totalPlannedMinutes > 0
								? `${formatDuration(totalPlannedMinutes)} planned`
								: "no time planned"}{" "}
							across {data.length} {data.length === 1 ? "course" : "courses"}
						</p>
					) : null}
				</div>
			</div>

			<div className="grid items-start gap-5 lg:grid-cols-12">
				<article className={`${panelClass} lg:col-span-8`}>
					<div className="flex flex-wrap items-start justify-between gap-3">
						<div>
							<h2 className="font-heading text-lg font-semibold text-on-surface">
								Your courses
							</h2>
							<p
								aria-live="polite"
								className="mt-1 text-sm text-on-surface-muted"
							>
								{coursesLabel(visibleCourses.length, data.length, query)}
							</p>
						</div>
						{data.length > 0 ? (
							<div className="relative w-full sm:w-56">
								<label htmlFor="course-search" className="sr-only">
									Search courses
								</label>
								<Search
									aria-hidden="true"
									className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-on-surface-muted"
								/>
								<Input
									id="course-search"
									type="search"
									value={query}
									onChange={(event) => setQuery(event.target.value)}
									placeholder="Search courses"
									className="h-11 rounded-lg bg-white pr-3 pl-10 text-sm text-on-surface shadow-[0_1px_2px_rgba(11,13,26,0.04)] md:text-sm"
								/>
							</div>
						) : null}
					</div>

					{data.length === 0 ? (
						<div className="mt-5 flex flex-col items-center rounded-2xl border border-dashed border-outline-variant px-4 py-10 text-center">
							<span
								aria-hidden="true"
								className="flex size-11 items-center justify-center rounded-full bg-surface-container-low text-on-surface-muted"
							>
								<BookOpen className="size-5" />
							</span>
							<p className="mt-3 max-w-xs text-sm text-on-surface-muted">
								No courses yet. Add your first course using the form.
							</p>
						</div>
					) : visibleCourses.length === 0 ? (
						<div className="mt-5 flex flex-col items-center rounded-2xl border border-dashed border-outline-variant px-4 py-10 text-center">
							<span
								aria-hidden="true"
								className="flex size-11 items-center justify-center rounded-full bg-surface-container-low text-on-surface-muted"
							>
								<Search className="size-5" />
							</span>
							<p className="mt-3 text-sm text-on-surface-muted">
								No courses match “{query.trim()}”.
							</p>
							<Button
								type="button"
								variant="outline"
								size="sm"
								className="mt-3 rounded-lg"
								onClick={() => setQuery("")}
							>
								Clear search
							</Button>
						</div>
					) : (
						<ul className="mt-4 grid gap-4 sm:grid-cols-2">
							{visibleCourses.map((course) => (
								<li key={course.id}>
									<CourseRow
										course={course}
										stats={
											statsByCourse.get(course.id) ?? {
												taskCount: 0,
												plannedMinutes: 0,
											}
										}
									/>
								</li>
							))}
						</ul>
					)}
				</article>

				<div className="lg:col-span-4 lg:sticky lg:top-5">
					<AddCourseForm />
				</div>
			</div>
		</div>
	);
}
