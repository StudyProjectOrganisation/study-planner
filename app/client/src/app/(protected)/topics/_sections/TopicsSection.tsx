"use client";

import type {
	TaskResponse,
	TaskStatus,
} from "@study-planner/shared/schema/task";
import { GraduationCap, ListTodo, Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AddTopicForm } from "../_components/AddTopicForm";
import { formatDuration } from "../_components/duration";
import { STATUS_LABELS, STATUS_OPTIONS } from "../_components/labels";
import { TopicRow } from "../_components/TopicRow";
import { TopicsSkeleton } from "../_components/TopicsSkeleton";
import {
	useCourses,
	useTopics,
	useUpdateTopicStatus,
} from "../_hooks/topics/hook-client";

// SidebarInset already renders the single <main> landmark for protected
// pages, so this section roots at a plain <div>.
const pageClass = "mx-auto w-full max-w-6xl px-4 py-5 sm:px-6 sm:py-8";
const titleClass =
	"font-heading text-2xl font-semibold tracking-[-0.01em] text-on-surface sm:text-[28px]";
const panelClass =
	"rounded-3xl border border-outline bg-white p-5 shadow-[0_1px_3px_rgba(11,13,26,0.07)] sm:p-6";
const filterButtonClass =
	"inline-flex h-8 items-center rounded-xl px-3 text-sm font-medium tabular-nums transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring";
const filterActiveClass =
	"bg-card text-on-surface shadow-[0_1px_2px_rgba(11,13,26,0.12)] ring-1 ring-outline";
const filterInactiveClass = "text-on-surface-muted hover:text-on-surface";

type StatusFilter = "ALL" | TaskStatus;

function topicsLabel(
	visibleCount: number,
	total: number,
	query: string,
	filter: StatusFilter,
): string {
	if (total === 0) {
		return "Add your first topic to get started.";
	}
	if (query.trim() !== "" || filter !== "ALL") {
		return `${visibleCount} of ${total} ${total === 1 ? "topic" : "topics"}`;
	}
	return `${visibleCount} ${visibleCount === 1 ? "topic" : "topics"}`;
}

export function TopicsSection() {
	const [query, setQuery] = useState("");
	const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
	const topicsQuery = useTopics();
	const coursesQuery = useCourses();
	const updateStatusMutation = useUpdateTopicStatus();
	const data = topicsQuery.data;
	const courses = coursesQuery.data;
	const isPending = topicsQuery.isPending || coursesQuery.isPending;
	const isError = topicsQuery.isError || coursesQuery.isError;
	const refetch = () => {
		void topicsQuery.refetch();
		void coursesQuery.refetch();
	};

	if (isPending) {
		return (
			<div aria-busy="true" className={`${pageClass} space-y-5`}>
				<div>
					<h1 className={titleClass}>Topics</h1>
					<p role="status" className="mt-1 text-sm text-on-surface-muted">
						Loading your topics…
					</p>
				</div>
				<TopicsSkeleton />
			</div>
		);
	}

	if (isError || !data || !courses) {
		return (
			<div className={pageClass}>
				<h1 className={titleClass}>Topics</h1>
				<div
					role="alert"
					className="mt-5 rounded-3xl border border-destructive/30 bg-white p-5 shadow-[0_1px_3px_rgba(11,13,26,0.07)] sm:p-6"
				>
					<p className="text-sm font-medium text-on-surface">
						Couldn’t load your topics
					</p>
					<p className="mt-1 text-sm text-on-surface-muted">
						Something went wrong fetching your topics. Please try again.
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

	const totalPlannedMinutes = data.reduce(
		(sum, topic) => sum + (topic.estimatedMinutes ?? 0),
		0,
	);
	const doneCount = data.filter((topic) => topic.status === "DONE").length;
	const countForStatus = (status: TaskStatus) =>
		data.filter((topic) => topic.status === status).length;

	const normalizedQuery = query.trim().toLowerCase();
	const visibleTopics = data.filter((topic) => {
		if (statusFilter !== "ALL" && topic.status !== statusFilter) {
			return false;
		}
		return (
			normalizedQuery === "" ||
			topic.title.toLowerCase().includes(normalizedQuery)
		);
	});

	const courseIds = new Set(courses.map((course) => course.id));
	const groups = courses
		.map((course) => ({
			key: course.id,
			label: course.name,
			color: course.color,
			topics: visibleTopics.filter((topic) => topic.subjectId === course.id),
		}))
		.filter((group) => group.topics.length > 0);
	const orphanTopics = visibleTopics.filter(
		(topic) => !courseIds.has(topic.subjectId),
	);
	if (orphanTopics.length > 0) {
		groups.push({
			key: "orphans",
			label: "Other topics",
			color: "#8b95b5",
			topics: orphanTopics,
		});
	}

	const handleStatusChange = (topic: TaskResponse, status: TaskStatus) => {
		if (status !== topic.status) {
			updateStatusMutation.mutate({ id: topic.id, status });
		}
	};

	return (
		<div className={`${pageClass} space-y-5`}>
			<div className="flex items-center gap-3.5">
				<span
					aria-hidden="true"
					className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-surface-tint text-primary"
				>
					<ListTodo className="size-5" />
				</span>
				<div className="min-w-0">
					<h1 className={titleClass}>Topics</h1>
					{data.length > 0 ? (
						<p className="mt-1 text-sm tabular-nums text-on-surface-muted">
							{data.length} {data.length === 1 ? "topic" : "topics"} ·{" "}
							{doneCount} done ·{" "}
							{totalPlannedMinutes > 0
								? `${formatDuration(totalPlannedMinutes)} planned`
								: "no time planned"}
						</p>
					) : null}
				</div>
			</div>

			<div className="grid items-start gap-5 lg:grid-cols-12">
				<article className={`${panelClass} lg:col-span-8`}>
					<div className="flex flex-wrap items-start justify-between gap-3">
						<div>
							<h2 className="font-heading text-lg font-semibold text-on-surface">
								Your topics
							</h2>
							<p
								aria-live="polite"
								className="mt-1 text-sm text-on-surface-muted"
							>
								{topicsLabel(
									visibleTopics.length,
									data.length,
									query,
									statusFilter,
								)}
							</p>
						</div>
						{data.length > 0 ? (
							<div className="relative w-full sm:w-56">
								<label htmlFor="topic-search" className="sr-only">
									Search topics
								</label>
								<Search
									aria-hidden="true"
									className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-on-surface-muted"
								/>
								<Input
									id="topic-search"
									type="search"
									value={query}
									onChange={(event) => setQuery(event.target.value)}
									placeholder="Search topics"
									className="h-11 rounded-lg bg-white pr-3 pl-10 text-sm text-on-surface shadow-[0_1px_2px_rgba(11,13,26,0.04)] md:text-sm"
								/>
							</div>
						) : null}
					</div>

					{data.length > 0 ? (
						<fieldset className="mt-4 inline-flex max-w-full flex-wrap gap-1 rounded-2xl bg-surface-container-low p-1">
							<legend className="sr-only">Filter by status</legend>
							<button
								type="button"
								aria-pressed={statusFilter === "ALL"}
								onClick={() => setStatusFilter("ALL")}
								className={`${filterButtonClass} ${statusFilter === "ALL" ? filterActiveClass : filterInactiveClass}`}
							>
								All topics ({data.length})
							</button>
							{STATUS_OPTIONS.map((option) => (
								<button
									key={option.value}
									type="button"
									aria-pressed={statusFilter === option.value}
									onClick={() => setStatusFilter(option.value)}
									className={`${filterButtonClass} ${statusFilter === option.value ? filterActiveClass : filterInactiveClass}`}
								>
									{option.label} ({countForStatus(option.value)})
								</button>
							))}
						</fieldset>
					) : null}

					{updateStatusMutation.isError ? (
						<p role="alert" className="mt-4 text-sm text-destructive">
							Couldn’t update that topic. Please try again.
						</p>
					) : null}

					{courses.length === 0 ? (
						<div className="mt-5 flex flex-col items-center rounded-2xl border border-dashed border-outline-variant px-4 py-10 text-center">
							<span
								aria-hidden="true"
								className="flex size-11 items-center justify-center rounded-full bg-surface-container-low text-on-surface-muted"
							>
								<GraduationCap className="size-5" />
							</span>
							<p className="mt-3 max-w-sm text-sm text-on-surface-muted">
								No courses yet, so there is nowhere for a topic to belong. Add a
								course first, then its topics will appear here.
							</p>
							<Link
								href="/courses"
								className="mt-3 inline-flex h-9 items-center rounded-lg border border-outline px-3 text-sm font-medium text-on-surface transition-colors duration-150 hover:text-primary-hover focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
							>
								Go to Courses
							</Link>
						</div>
					) : data.length === 0 ? (
						<div className="mt-5 flex flex-col items-center rounded-2xl border border-dashed border-outline-variant px-4 py-10 text-center">
							<span
								aria-hidden="true"
								className="flex size-11 items-center justify-center rounded-full bg-surface-container-low text-on-surface-muted"
							>
								<ListTodo className="size-5" />
							</span>
							<p className="mt-3 text-sm text-on-surface-muted">
								No topics yet. Add your first topic using the form.
							</p>
						</div>
					) : visibleTopics.length === 0 ? (
						<div className="mt-5 flex flex-col items-center rounded-2xl border border-dashed border-outline-variant px-4 py-10 text-center">
							<span
								aria-hidden="true"
								className="flex size-11 items-center justify-center rounded-full bg-surface-container-low text-on-surface-muted"
							>
								<Search className="size-5" />
							</span>
							<p className="mt-3 text-sm text-on-surface-muted">
								{query.trim() !== ""
									? `No topics match “${query.trim()}”.`
									: `No topics are ${statusFilter === "ALL" ? "" : STATUS_LABELS[statusFilter].toLowerCase()}.`}
							</p>
							<Button
								type="button"
								variant="outline"
								size="sm"
								className="mt-3 rounded-lg"
								onClick={() => {
									setQuery("");
									setStatusFilter("ALL");
								}}
							>
								Clear search and filters
							</Button>
						</div>
					) : (
						<div className="mt-5 space-y-4">
							{groups.map((group) => {
								const groupMinutes = group.topics.reduce(
									(sum, topic) => sum + (topic.estimatedMinutes ?? 0),
									0,
								);
								return (
									<section
										key={group.key}
										aria-label={group.label}
										className="overflow-hidden rounded-2xl border border-outline-variant/70 bg-surface-container-low/40"
									>
										<div className="flex flex-wrap items-baseline justify-between gap-2 px-4 pt-3.5">
											<h3 className="flex min-w-0 items-center gap-2 font-heading text-base font-semibold text-on-surface">
												<span
													aria-hidden="true"
													className="size-3 shrink-0 rounded-md"
													style={{ backgroundColor: group.color }}
												/>
												<span className="truncate">{group.label}</span>
											</h3>
											<span className="shrink-0 text-xs tabular-nums text-on-surface-muted">
												{group.topics.length}{" "}
												{group.topics.length === 1 ? "topic" : "topics"}
												{groupMinutes > 0
													? ` · ${formatDuration(groupMinutes)} planned`
													: ""}
											</span>
										</div>
										<ul className="mt-2 divide-y divide-outline/70">
											{group.topics.map((topic) => (
												<li
													key={topic.id}
													className="px-4 py-3.5 transition-colors duration-150 hover:bg-card/60"
												>
													<TopicRow
														topic={topic}
														isUpdating={
															updateStatusMutation.isPending &&
															updateStatusMutation.variables?.id === topic.id
														}
														onStatusChange={handleStatusChange}
													/>
												</li>
											))}
										</ul>
									</section>
								);
							})}
						</div>
					)}
				</article>

				<div className="lg:col-span-4 lg:sticky lg:top-5">
					<AddTopicForm courses={courses} />
				</div>
			</div>
		</div>
	);
}
