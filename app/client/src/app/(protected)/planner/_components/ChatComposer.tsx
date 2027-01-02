"use client";

import type { AssistantMode } from "@study-planner/shared/schema/planner";
import { ArrowUp, FileText, Paperclip, X } from "lucide-react";
import { type FormEvent, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";

export const MODES: {
	value: AssistantMode;
	label: string;
	placeholder: string;
	hint: string;
}[] = [
	{
		value: "exam-plan",
		label: "Exam plan",
		placeholder: "Describe your exam or syllabus…",
		hint: "Paste the topics from your syllabus and get a timed plan.",
	},
	{
		value: "pdf-plan",
		label: "PDF plan",
		placeholder: "Attach a PDF, then send to build its plan…",
		hint: "Attach a course PDF and the planner extracts its topics.",
	},
	{
		value: "qa",
		label: "Ask",
		placeholder: "Ask about your material…",
		hint: "Ask a study question, optionally about an attached PDF.",
	},
];

// Matches the status filter buttons on the Topics page.
const filterButtonClass =
	"inline-flex h-8 items-center rounded-md px-2.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring";
const filterActiveClass =
	"bg-inverse-surface text-on-primary hover:bg-inverse-surface-hover";
const filterInactiveClass =
	"border border-outline text-on-surface-muted hover:text-on-surface";

type ChatComposerProps = {
	draft: string;
	onDraftChange: (value: string) => void;
	mode: AssistantMode;
	onModeChange: (mode: AssistantMode) => void;
	attachmentName: string | null;
	onAttach: (file: File) => void;
	onRemoveAttachment: () => void;
	isAttaching: boolean;
	isSending: boolean;
	onSubmit: () => void;
	autoFocus?: boolean;
};

export function ChatComposer({
	draft,
	onDraftChange,
	mode,
	onModeChange,
	attachmentName,
	onAttach,
	onRemoveAttachment,
	isAttaching,
	isSending,
	onSubmit,
	autoFocus = false,
}: ChatComposerProps) {
	const fileRef = useRef<HTMLInputElement>(null);
	const textareaRef = useRef<HTMLTextAreaElement>(null);

	useEffect(() => {
		if (autoFocus) textareaRef.current?.focus();
	}, [autoFocus]);

	const active = MODES.find((item) => item.value === mode) ?? MODES[0];
	const canSend =
		!isSending &&
		!isAttaching &&
		draft.trim().length > 0 &&
		(mode !== "pdf-plan" || attachmentName !== null);

	function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (canSend) onSubmit();
	}

	return (
		<div>
			<fieldset className="flex flex-wrap gap-2">
				<legend className="sr-only">Planner mode</legend>
				{MODES.map((item) => {
					const selected = item.value === mode;
					return (
						<button
							key={item.value}
							type="button"
							aria-pressed={selected}
							onClick={() => onModeChange(item.value)}
							className={`${filterButtonClass} ${selected ? filterActiveClass : filterInactiveClass}`}
						>
							{item.label}
						</button>
					);
				})}
			</fieldset>

			<form onSubmit={handleSubmit} noValidate className="mt-4 space-y-3">
				<div>
					<label htmlFor="planner-message" className="sr-only">
						Message the planner
					</label>
					<textarea
						ref={textareaRef}
						id="planner-message"
						value={draft}
						onChange={(event) => onDraftChange(event.target.value)}
						onKeyDown={(event) => {
							if (event.key === "Enter" && !event.shiftKey) {
								event.preventDefault();
								if (canSend) onSubmit();
							}
						}}
						placeholder={active.placeholder}
						rows={3}
						aria-describedby="planner-mode-hint planner-disclaimer"
						className="w-full resize-y rounded-md border border-outline-variant bg-white px-3 py-2.5 text-sm text-on-surface transition-colors duration-150 placeholder:text-on-surface-muted focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:outline-none disabled:opacity-60"
					/>
				</div>

				{attachmentName ? (
					<div className="flex items-center gap-2">
						<span className="inline-flex max-w-full items-center gap-1.5 rounded-md bg-surface-container-low px-2.5 py-1.5 text-xs font-medium text-on-surface">
							<FileText aria-hidden="true" className="size-3.5 shrink-0" />
							<span className="truncate">{attachmentName}</span>
						</span>
						<button
							type="button"
							onClick={onRemoveAttachment}
							aria-label={`Remove ${attachmentName}`}
							className="inline-flex size-7 items-center justify-center rounded-md text-on-surface-muted transition-colors duration-150 hover:text-on-surface focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
						>
							<X aria-hidden="true" className="size-3.5" />
						</button>
					</div>
				) : null}

				<div className="flex flex-wrap items-center gap-2">
					<input
						ref={fileRef}
						type="file"
						accept="application/pdf,.pdf"
						className="sr-only"
						aria-label="Attach a PDF"
						onChange={(event) => {
							const file = event.target.files?.[0];
							if (file) onAttach(file);
							event.target.value = "";
						}}
					/>
					<Button
						type="button"
						variant="outline"
						size="sm"
						disabled={isSending || isAttaching}
						onClick={() => fileRef.current?.click()}
						className="h-9 rounded-md px-2.5 text-sm"
					>
						<Paperclip aria-hidden="true" className="size-4" />
						{isAttaching ? "Uploading PDF…" : "Attach PDF"}
					</Button>
					<Button
						type="submit"
						disabled={!canSend}
						className="ml-auto h-10 rounded-md bg-inverse-surface px-4 text-sm text-on-primary transition-colors duration-150 hover:bg-inverse-surface-hover"
					>
						<ArrowUp aria-hidden="true" className="size-4" />
						Send message
					</Button>
				</div>
			</form>

			<p id="planner-mode-hint" className="mt-3 text-sm text-on-surface-muted">
				{active.hint}
			</p>
			<p id="planner-disclaimer" className="mt-1 text-xs text-on-surface-muted">
				The planner runs locally with Ollama. Check its plan before you save it.
				Enter sends, Shift+Enter adds a line.
			</p>
		</div>
	);
}
