"use client";

import type { AssistantMode } from "@study-planner/shared/schema/planner";
import { ArrowUp, FileText, Paperclip, X } from "lucide-react";
import { type FormEvent, useEffect, useRef } from "react";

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

// Segmented mode switch that sits inside the composer toolbar, the way
// chat apps put their model/mode switcher next to the attach button.
const modeButtonClass =
	"inline-flex h-7 items-center rounded-full px-2.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring sm:text-sm";
const modeActiveClass =
	"bg-card text-on-surface shadow-[0_1px_2px_rgba(11,13,26,0.12)] ring-1 ring-outline";
const modeInactiveClass = "text-on-surface-muted hover:text-on-surface";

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

	// Grow with the draft (one line → up to ~8 lines), like a chat composer.
	useEffect(() => {
		// Re-measure on every draft change; the DOM node holds the new text.
		void draft;
		const node = textareaRef.current;
		if (!node) return;
		node.style.height = "auto";
		node.style.height = `${Math.min(node.scrollHeight, 200)}px`;
	}, [draft]);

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
			<form
				onSubmit={handleSubmit}
				noValidate
				className="rounded-3xl border border-outline-variant bg-card shadow-[0_8px_30px_rgba(11,13,26,0.08)] transition-colors duration-150 focus-within:border-outline-strong"
			>
				{attachmentName ? (
					<div className="flex items-center gap-2 px-4 pt-3">
						<span className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-surface-container-low px-3 py-1.5 text-xs font-medium text-on-surface">
							<FileText aria-hidden="true" className="size-3.5 shrink-0" />
							<span className="truncate">{attachmentName}</span>
						</span>
						<button
							type="button"
							onClick={onRemoveAttachment}
							aria-label={`Remove ${attachmentName}`}
							className="inline-flex size-7 items-center justify-center rounded-full text-on-surface-muted transition-colors duration-150 hover:bg-surface-container-low hover:text-on-surface focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
						>
							<X aria-hidden="true" className="size-3.5" />
						</button>
					</div>
				) : null}

				<div className="px-4 pt-3">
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
						rows={1}
						aria-describedby="planner-mode-hint planner-disclaimer"
						className="max-h-[200px] w-full resize-none bg-transparent px-1 text-[15px] leading-6 text-on-surface placeholder:text-on-surface-muted focus-visible:outline-none disabled:opacity-60"
					/>
				</div>

				<div className="flex flex-wrap items-center gap-1.5 px-2.5 pb-2.5">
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
					<button
						type="button"
						disabled={isSending || isAttaching}
						onClick={() => fileRef.current?.click()}
						aria-label="Attach a PDF"
						className="inline-flex h-9 items-center gap-1.5 rounded-full px-2.5 text-sm font-medium text-on-surface-muted transition-colors duration-150 hover:bg-surface-container-low hover:text-on-surface focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50"
					>
						<Paperclip aria-hidden="true" className="size-4" />
						<span className="hidden sm:inline">
							{isAttaching ? "Uploading PDF…" : "Attach PDF"}
						</span>
					</button>

					<fieldset className="order-3 flex w-full flex-wrap items-center gap-1 rounded-full bg-surface-container-low p-1 min-[480px]:order-none min-[480px]:w-auto">
						<legend className="sr-only">Planner mode</legend>
						{MODES.map((item) => {
							const selected = item.value === mode;
							return (
								<button
									key={item.value}
									type="button"
									aria-pressed={selected}
									onClick={() => onModeChange(item.value)}
									className={`${modeButtonClass} ${selected ? modeActiveClass : modeInactiveClass}`}
								>
									{item.label}
								</button>
							);
						})}
					</fieldset>

					<button
						type="submit"
						disabled={!canSend}
						aria-label="Send message"
						className="ml-auto inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-inverse-surface text-on-primary transition-[background-color,opacity] duration-150 hover:bg-inverse-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-30"
					>
						<ArrowUp aria-hidden="true" className="size-4" />
					</button>
				</div>
			</form>

			<p
				id="planner-mode-hint"
				className="mt-2.5 text-center text-xs text-on-surface-muted"
			>
				{active.hint}
			</p>
			<p
				id="planner-disclaimer"
				className="mt-1 text-center text-[11px] text-on-surface-muted"
			>
				The planner runs locally with Ollama. Check its plan before you save it.
				Enter sends, Shift+Enter adds a line.
			</p>
		</div>
	);
}
