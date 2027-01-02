"use client";

import { createSubjectSchema } from "@study-planner/shared/schema/subject";
import { BookOpen, Plus } from "lucide-react";
import { type FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { usePersistentForm } from "@/hooks/use-persistent-form";
import { useCreateCourse } from "../_hooks/courses/hook-client";

// Chart palette from globals.css (--chart-1…5) plus the ink used for
// --chart-5 in dark mode. The course colour is data (it marks the course
// across the plan, as in the dashboard), not a UI accent.
const COLOR_OPTIONS = [
	{ value: "#2b9df4", label: "Blue" },
	{ value: "#25e0b8", label: "Mint" },
	{ value: "#ff7a18", label: "Orange" },
	{ value: "#ffb03a", label: "Amber" },
	{ value: "#6d5cff", label: "Violet" },
	{ value: "#0b0d1a", label: "Ink" },
] as const;

type CourseDraft = {
	name: string;
	color: string;
};

export function AddCourseForm() {
	const [draft, setDraft] = usePersistentForm<CourseDraft>("add-course-draft", {
		name: "",
		color: COLOR_OPTIONS[0].value,
	});
	const { name, color } = draft;
	const [nameError, setNameError] = useState<string | null>(null);
	const [justAdded, setJustAdded] = useState<string | null>(null);
	const { mutate, isPending, isError } = useCreateCourse();

	const selectedColorLabel =
		COLOR_OPTIONS.find((option) => option.value === color)?.label ?? "Blue";

	function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		setJustAdded(null);

		const parsed = createSubjectSchema.safeParse({ name, color });
		if (!parsed.success) {
			const nameIssue = parsed.error.issues.find(
				(issue) => issue.path[0] === "name",
			);
			setNameError(
				name.trim() === ""
					? "Enter a course name."
					: (nameIssue?.message ?? "Check the course name and try again."),
			);
			return;
		}

		setNameError(null);
		mutate(parsed.data, {
			onSuccess: (course) => {
				// Keep the colour draft; only clear what was submitted.
				setDraft((current) => ({ ...current, name: "" }));
				setJustAdded(course.name);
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
					<BookOpen className="size-4.5" />
				</span>
				<div className="min-w-0">
					<h2 className="font-heading text-lg leading-tight font-semibold text-on-surface">
						Add a course
					</h2>
					<p className="mt-0.5 text-sm text-on-surface-muted">
						Its colour marks the course across your plan.
					</p>
				</div>
			</div>

			<form onSubmit={handleSubmit} noValidate className="mt-5 space-y-5">
				<div>
					<label
						htmlFor="course-name"
						className="text-sm font-medium text-on-surface"
					>
						Course name
					</label>
					<Input
						id="course-name"
						type="text"
						value={name}
						onChange={(event) => {
							setDraft((current) => ({
								...current,
								name: event.target.value,
							}));
							if (nameError) setNameError(null);
						}}
						placeholder="e.g. Linear Algebra"
						autoComplete="off"
						aria-invalid={nameError ? true : undefined}
						aria-describedby={nameError ? "course-name-error" : undefined}
						className="mt-2 h-11 rounded-lg bg-white px-3 text-sm text-on-surface md:text-sm"
					/>
					{nameError ? (
						<p
							id="course-name-error"
							role="alert"
							className="mt-2 text-sm text-destructive"
						>
							{nameError}
						</p>
					) : null}
				</div>

				<fieldset>
					<legend className="text-sm font-medium text-on-surface">
						Colour
						<span className="ml-2 font-normal text-on-surface-muted">
							{selectedColorLabel}
						</span>
					</legend>
					<div className="mt-2.5 flex flex-wrap gap-2.5">
						{COLOR_OPTIONS.map((option) => (
							<label
								key={option.value}
								className="relative inline-flex cursor-pointer"
							>
								<input
									type="radio"
									name="course-color"
									value={option.value}
									checked={color === option.value}
									onChange={() =>
										setDraft((current) => ({
											...current,
											color: option.value,
										}))
									}
									aria-label={option.label}
									className="peer sr-only"
								/>
								<span
									aria-hidden="true"
									className="size-10 rounded-xl border border-outline transition-colors duration-150 peer-checked:ring-2 peer-checked:ring-ring peer-checked:ring-offset-2 peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2"
									style={{ backgroundColor: option.value }}
								/>
							</label>
						))}
					</div>
				</fieldset>

				{isError ? (
					<p role="alert" className="text-sm text-destructive">
						Couldn’t add this course. Please try again.
					</p>
				) : null}

				<Button
					type="submit"
					disabled={isPending}
					className="h-11 w-full rounded-lg bg-inverse-surface text-sm text-on-primary transition-colors duration-150 hover:bg-inverse-surface-hover"
				>
					<Plus aria-hidden="true" className="size-4" />
					{isPending ? "Adding…" : "Add course"}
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
