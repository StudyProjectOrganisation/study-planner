"use client";

import type { SubjectResponse } from "@study-planner/shared/schema/subject";
import {
	createTaskSchema,
	type TaskPriority,
} from "@study-planner/shared/schema/task";
import { ListTodo, Plus } from "lucide-react";
import Link from "next/link";
import { type FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { usePersistentForm } from "@/hooks/use-persistent-form";
import { useCreateTopic } from "../_hooks/topics/hook-client";
import { PRIORITY_OPTIONS } from "./labels";

const selectClass =
	"h-11 w-full rounded-lg border border-outline-variant bg-white px-3 text-sm text-on-surface transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring disabled:opacity-50";
const labelClass = "text-sm font-medium text-on-surface";
const fieldClass = "mt-2 space-y-0";

type TopicDraft = {
	title: string;
	subjectId: string;
	estimatedMinutes: string;
	priority: TaskPriority;
};

type FieldErrors = {
	title?: string | null;
	subjectId?: string | null;
	estimatedMinutes?: string | null;
};

export function AddTopicForm({ courses }: { courses: SubjectResponse[] }) {
	const [draft, setDraft] = usePersistentForm<TopicDraft>("add-topic-draft", {
		title: "",
		subjectId: "",
		estimatedMinutes: "",
		priority: "MEDIUM",
	});
	const { title, subjectId, estimatedMinutes, priority } = draft;
	const [errors, setErrors] = useState<FieldErrors>({});
	const [justAdded, setJustAdded] = useState<string | null>(null);
	const { mutate, isPending, isError } = useCreateTopic();

	// A restored draft may reference a course that no longer exists.
	const savedSubjectExists = courses.some((course) => course.id === subjectId);
	const selectedSubjectId = savedSubjectExists
		? subjectId
		: courses[0]
			? courses[0].id
			: "";
	const hasCourses = courses.length > 0;

	function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		setJustAdded(null);

		const trimmedMinutes = estimatedMinutes.trim();
		const parsedMinutes =
			trimmedMinutes === "" ? undefined : Number(trimmedMinutes);

		const parsed = createTaskSchema.safeParse({
			subjectId: selectedSubjectId,
			title: title.trim(),
			priority,
			...(parsedMinutes !== undefined
				? { estimatedMinutes: parsedMinutes }
				: {}),
		});

		if (!parsed.success) {
			const issueFor = (path: string) =>
				parsed.error.issues.find((issue) => issue.path[0] === path)?.message;

			setErrors({
				title:
					title.trim() === ""
						? "Enter a topic title."
						: (issueFor("title") ?? "Check the topic title and try again."),
				subjectId:
					selectedSubjectId === ""
						? "Choose a course."
						: (issueFor("subjectId") ?? null),
				estimatedMinutes:
					parsedMinutes !== undefined &&
					issueFor("estimatedMinutes") &&
					(Number.isNaN(parsedMinutes) || !Number.isInteger(parsedMinutes))
						? "Enter whole minutes, 0 or more."
						: (issueFor("estimatedMinutes") ?? null),
			});
			return;
		}

		setErrors({});
		mutate(parsed.data, {
			onSuccess: (topic) => {
				// Keep course/priority draft; only clear what was submitted.
				setDraft((current) => ({
					...current,
					title: "",
					estimatedMinutes: "",
				}));
				setJustAdded(topic.title);
			},
		});
	}

	return (
		<article className="rounded-3xl border border-outline bg-white p-5 shadow-[0_1px_3px_rgba(11,13,26,0.07)] sm:p-6">
			<div className="flex items-center gap-3">
				<span
					aria-hidden="true"
					className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-surface-tint text-primary"
				>
					<ListTodo className="size-4.5" />
				</span>
				<div className="min-w-0">
					<h2 className="font-heading text-lg leading-tight font-semibold text-on-surface">
						Add a topic
					</h2>
					<p className="mt-0.5 text-sm text-on-surface-muted">
						A topic belongs to one course and carries its own time estimate.
					</p>
				</div>
			</div>

			<form onSubmit={handleSubmit} noValidate className="mt-5 space-y-5">
				<div className={fieldClass}>
					<label htmlFor="topic-title" className={labelClass}>
						Topic title
					</label>
					<Input
						id="topic-title"
						type="text"
						value={title}
						onChange={(event) => {
							setDraft((current) => ({
								...current,
								title: event.target.value,
							}));
							if (errors.title) {
								setErrors((current) => ({ ...current, title: null }));
							}
						}}
						placeholder="e.g. Eigenvalues"
						autoComplete="off"
						aria-invalid={errors.title ? true : undefined}
						aria-describedby={errors.title ? "topic-title-error" : undefined}
						className="mt-2 h-11 rounded-lg bg-white px-3 text-sm text-on-surface md:text-sm"
					/>
					{errors.title ? (
						<p
							id="topic-title-error"
							role="alert"
							className="mt-2 text-sm text-destructive"
						>
							{errors.title}
						</p>
					) : null}
				</div>

				<div className={fieldClass}>
					<label htmlFor="topic-course" className={labelClass}>
						Course
					</label>
					<select
						id="topic-course"
						value={selectedSubjectId}
						disabled={!hasCourses}
						onChange={(event) => {
							setDraft((current) => ({
								...current,
								subjectId: event.target.value,
							}));
							if (errors.subjectId) {
								setErrors((current) => ({ ...current, subjectId: null }));
							}
						}}
						aria-invalid={errors.subjectId ? true : undefined}
						aria-describedby={
							errors.subjectId
								? "topic-course-error"
								: !hasCourses
									? "topic-course-hint"
									: undefined
						}
						className={`${selectClass} mt-2`}
					>
						{hasCourses ? (
							courses.map((course) => (
								<option key={course.id} value={course.id}>
									{course.name}
								</option>
							))
						) : (
							<option value="">No courses yet</option>
						)}
					</select>
					{errors.subjectId ? (
						<p
							id="topic-course-error"
							role="alert"
							className="mt-2 text-sm text-destructive"
						>
							{errors.subjectId}
						</p>
					) : !hasCourses ? (
						<p
							id="topic-course-hint"
							className="mt-2 text-sm text-on-surface-muted"
						>
							Add a course first, then topics can belong to it.{" "}
							<Link
								href="/courses"
								className="font-medium text-on-surface underline underline-offset-4 transition-colors duration-150 hover:text-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
							>
								Go to Courses
							</Link>
						</p>
					) : null}
				</div>

				<div className={fieldClass}>
					<label htmlFor="topic-estimated-minutes" className={labelClass}>
						Estimated minutes{" "}
						<span className="font-normal text-on-surface-muted">
							(optional)
						</span>
					</label>
					<Input
						id="topic-estimated-minutes"
						type="number"
						min="0"
						step="1"
						inputMode="numeric"
						value={estimatedMinutes}
						onChange={(event) => {
							setDraft((current) => ({
								...current,
								estimatedMinutes: event.target.value,
							}));
							if (errors.estimatedMinutes) {
								setErrors((current) => ({
									...current,
									estimatedMinutes: null,
								}));
							}
						}}
						placeholder="e.g. 45"
						aria-invalid={errors.estimatedMinutes ? true : undefined}
						aria-describedby={
							errors.estimatedMinutes
								? "topic-estimated-minutes-error"
								: undefined
						}
						className="mt-2 h-11 rounded-lg bg-white px-3 text-sm text-on-surface md:text-sm"
					/>
					{errors.estimatedMinutes ? (
						<p
							id="topic-estimated-minutes-error"
							role="alert"
							className="mt-2 text-sm text-destructive"
						>
							{errors.estimatedMinutes}
						</p>
					) : null}
				</div>

				<div className={fieldClass}>
					<label htmlFor="topic-priority" className={labelClass}>
						Priority
					</label>
					<select
						id="topic-priority"
						value={priority}
						onChange={(event) =>
							setDraft((current) => ({
								...current,
								priority: event.target.value as TaskPriority,
							}))
						}
						className={`${selectClass} mt-2`}
					>
						{PRIORITY_OPTIONS.map((option) => (
							<option key={option.value} value={option.value}>
								{option.label}
							</option>
						))}
					</select>
				</div>

				{isError ? (
					<p role="alert" className="text-sm text-destructive">
						Couldn’t add this topic. Please try again.
					</p>
				) : null}

				<Button
					type="submit"
					disabled={isPending || !hasCourses}
					className="h-11 w-full rounded-lg bg-inverse-surface text-sm text-on-primary transition-colors duration-150 hover:bg-inverse-surface-hover"
				>
					<Plus aria-hidden="true" className="size-4" />
					{isPending ? "Adding…" : "Add topic"}
				</Button>

				{justAdded ? (
					<p role="status" className="text-sm text-on-surface-muted">
						Added {justAdded}.
					</p>
				) : null}
			</form>
		</article>
	);
}
