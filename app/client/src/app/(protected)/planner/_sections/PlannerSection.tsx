"use client";

import type {
	AssistantMode,
	PlannerResponse,
} from "@study-planner/shared/schema/planner";
import { CalendarPlus } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { ChatComposer, MODES } from "../_components/ChatComposer";
import {
	MessageBubble,
	type PlannerTurn,
	TypingIndicator,
} from "../_components/MessageBubble";
import { PlannerSkeleton } from "../_components/PlannerSkeleton";
import {
	usePlannerStatus,
	useSendPlannerMessage,
	useUploadPlannerPdf,
} from "../_hooks/planner/hook-client";

// SidebarInset already renders the single <main> landmark for protected
// pages, so this section roots at a plain <div>.
const pageClass = "mx-auto w-full max-w-6xl px-4 py-5 sm:px-6 sm:py-8";
const titleClass =
	"font-heading text-2xl font-semibold tracking-[-0.01em] text-on-surface sm:text-[28px]";
const panelClass =
	"rounded-3xl border border-outline bg-white p-5 shadow-[0_1px_3px_rgba(11,13,26,0.07)] sm:p-6";
const starterButtonClass =
	"inline-flex h-8 items-center rounded-md border border-outline px-2.5 text-sm font-medium text-on-surface transition-colors duration-150 hover:text-primary-hover focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring";

const STARTERS: { mode: AssistantMode; label: string; prompt: string }[] = [
	{
		mode: "exam-plan",
		label: "Plan my exam",
		prompt:
			"My exam covers eigenvalues, PCA, and gradient descent. I have about 6 hours — build me a study plan.",
	},
	{
		mode: "pdf-plan",
		label: "Plan from a PDF",
		prompt: "Build a study plan from the attached PDF.",
	},
	{
		mode: "qa",
		label: "Explain a topic",
		prompt: "Explain eigenvalues in plain language with a simple example.",
	},
];

function friendlyError(error: unknown): string {
	if (typeof error === "object" && error !== null && "response" in error) {
		const response = (error as { response?: { status?: number } }).response;
		if (response?.status === 502) {
			return "The planner assistant is not running. Please try again shortly.";
		}
		if (response?.status === 401) {
			return "Your session expired. Sign in again and retry.";
		}
	}
	if (error instanceof Error && error.message) {
		return error.message;
	}
	return "Something went wrong. Please try again.";
}

function conversationLabel(turnCount: number, isSending: boolean): string {
	if (turnCount === 0) {
		return "No messages yet. Describe an exam, attach a PDF, or ask a question.";
	}
	if (isSending) {
		return "Planner is thinking…";
	}
	return `${turnCount} ${turnCount === 1 ? "message" : "messages"}`;
}

export function PlannerSection() {
	const [turns, setTurns] = useState<PlannerTurn[]>([]);
	const [draft, setDraft] = useState("");
	const [mode, setMode] = useState<AssistantMode>("exam-plan");
	const [attachment, setAttachment] = useState<{
		id: string;
		name: string;
	} | null>(null);
	const [error, setError] = useState<string | null>(null);
	const [pendingPlanTurnId, setPendingPlanTurnId] = useState<string | null>(
		null,
	);
	const scrollRef = useRef<HTMLDivElement>(null);

	const statusQuery = usePlannerStatus();
	const sendMutation = useSendPlannerMessage();
	const uploadMutation = useUploadPlannerPdf();

	const isSending = sendMutation.isPending;
	const isAttaching = uploadMutation.isPending;
	const isStatusPending = statusQuery.isPending;
	const aiDown = statusQuery.data?.ok === false;
	const aiModel = statusQuery.data?.model ?? null;

	const turnCount = turns.length;
	useEffect(() => {
		const node = scrollRef.current;
		if (node) node.scrollTop = node.scrollHeight;
		// Scroll on new turns and while a reply is pending (typing dots).
		void turnCount;
		void isSending;
	}, [turnCount, isSending]);

	function handleAttach(file: File) {
		setError(null);
		uploadMutation.mutate(file, {
			onSuccess: (upload) => {
				setAttachment({ id: upload.id, name: upload.originalName });
				setMode((current) => (current === "qa" ? current : "pdf-plan"));
			},
			onError: (attachError) => setError(friendlyError(attachError)),
		});
	}

	async function send(
		text: string,
		overrides?: { applyPlan?: boolean; resendTurnId?: string },
	) {
		const message = text.trim();
		if (!message || isSending) return;
		setError(null);

		const history = turns
			.filter((turn) => turn.id !== overrides?.resendTurnId)
			.slice(-19)
			.map((turn) => ({ role: turn.role, content: turn.content }));

		if (!overrides?.resendTurnId) {
			const userTurn: PlannerTurn = {
				id: `user-${Date.now()}`,
				role: "user",
				content: message,
				attachmentName: attachment?.name,
			};
			setTurns((current) => [...current, userTurn]);
		}
		setDraft("");

		try {
			const response: PlannerResponse = await sendMutation.mutateAsync({
				message,
				mode,
				history,
				uploadId: attachment?.id,
				applyPlan: overrides?.applyPlan,
			});

			if (overrides?.resendTurnId) {
				setTurns((current) =>
					current.map((turn) =>
						turn.id === overrides.resendTurnId
							? {
									...turn,
									content: response.reply,
									plan: response.plan,
									saved: response.subjectId !== null,
								}
							: turn,
					),
				);
			} else {
				setTurns((current) => [
					...current,
					{
						id: `assistant-${Date.now()}`,
						role: "assistant",
						content: response.reply,
						plan: response.plan,
						saved: response.subjectId !== null,
					},
				]);
			}
			setPendingPlanTurnId(null);
			return response;
		} catch (sendError) {
			setError(friendlyError(sendError));
			return undefined;
		}
	}

	function handleSavePlan(turn: PlannerTurn) {
		if (!turn.plan) return;
		setPendingPlanTurnId(turn.id);
		void send("Save this plan to my courses.", {
			applyPlan: true,
			resendTurnId: turn.id,
		}).then((response) => {
			if (response?.subjectId) {
				setTurns((current) =>
					current.map((item) =>
						item.id === turn.id ? { ...item, saved: true } : item,
					),
				);
			}
		});
	}

	if (isStatusPending) {
		return (
			<div aria-busy="true" className={`${pageClass} space-y-5`}>
				<div>
					<h1 className={titleClass}>Planner</h1>
					<p role="status" className="mt-1 text-sm text-on-surface-muted">
						Loading the planner…
					</p>
				</div>
				<PlannerSkeleton />
			</div>
		);
	}

	const savedCount = turns.filter((turn) => turn.saved).length;
	const subtitle = aiDown
		? "Assistant offline — start the AI service and try again."
		: aiModel
			? `Local model · ${aiModel}${turnCount > 0 ? ` · ${turnCount} ${turnCount === 1 ? "message" : "messages"}` : ""}`
			: "Local model";

	return (
		<div className={`${pageClass} space-y-5`}>
			<div>
				<h1 className={titleClass}>Planner</h1>
				<p className="mt-1 text-sm tabular-nums text-on-surface-muted">
					{subtitle}
					{savedCount > 0
						? ` · ${savedCount} ${savedCount === 1 ? "plan" : "plans"} saved`
						: ""}
				</p>
			</div>

			{aiDown ? (
				<div
					role="status"
					className="rounded-3xl border border-destructive/30 bg-white p-5 shadow-[0_1px_3px_rgba(11,13,26,0.07)] sm:p-6"
				>
					<p className="text-sm font-medium text-on-surface">
						Planner assistant is offline
					</p>
					<p className="mt-1 text-sm text-on-surface-muted">
						The local AI service isn’t responding. In Docker it starts
						automatically with the app; locally, run it from{" "}
						<code className="font-medium">app/ai</code> and it will come back.
					</p>
					<Button
						type="button"
						variant="outline"
						size="sm"
						className="mt-4 rounded-md"
						onClick={() => void statusQuery.refetch()}
					>
						Try again
					</Button>
				</div>
			) : null}

			<div className="grid items-start gap-5 lg:grid-cols-12">
				<article className={`${panelClass} lg:col-span-7`}>
					<div className="flex flex-wrap items-start justify-between gap-3">
						<div>
							<h2 className="font-heading text-lg font-semibold text-on-surface">
								Conversation
							</h2>
							<p
								aria-live="polite"
								className="mt-1 text-sm text-on-surface-muted"
							>
								{conversationLabel(turnCount, isSending)}
							</p>
						</div>
						{turnCount > 0 ? (
							<p className="text-sm text-on-surface-muted">
								Mode: {MODES.find((item) => item.value === mode)?.label}
							</p>
						) : null}
					</div>

					{turnCount === 0 ? (
						<div className="mt-5 rounded-xl border border-dashed border-outline-variant px-4 py-6">
							<p className="text-sm text-on-surface-muted">
								No messages yet. Describe an exam, attach a course PDF, or ask a
								question using the form — the planner replies here with timed
								study blocks you can save.
							</p>
							<div className="mt-3 flex flex-wrap gap-2">
								{STARTERS.map((starter) => (
									<button
										key={starter.label}
										type="button"
										onClick={() => {
											setMode(starter.mode);
											setDraft(starter.prompt);
										}}
										className={starterButtonClass}
									>
										{starter.label}
									</button>
								))}
							</div>
						</div>
					) : (
						<div
							ref={scrollRef}
							aria-live="polite"
							className="mt-5 max-h-[32rem] space-y-5 overflow-y-auto pr-1 pb-1"
						>
							{turns.map((turn) => (
								<div key={turn.id}>
									<MessageBubble turn={turn} />
									{turn.role === "assistant" && turn.plan && !turn.saved ? (
										<div className="mt-3">
											<Button
												type="button"
												size="sm"
												disabled={isSending}
												onClick={() => handleSavePlan(turn)}
												className="h-9 rounded-md bg-inverse-surface px-3 text-sm text-on-primary transition-colors duration-150 hover:bg-inverse-surface-hover"
											>
												<CalendarPlus aria-hidden="true" className="size-4" />
												{pendingPlanTurnId === turn.id && isSending
													? "Saving…"
													: "Save plan to my courses"}
											</Button>
										</div>
									) : null}
								</div>
							))}
							{isSending ? <TypingIndicator /> : null}
						</div>
					)}

					{error ? (
						<p role="alert" className="mt-4 text-sm text-destructive">
							{error}
						</p>
					) : null}
				</article>

				<div className="lg:col-span-5 lg:sticky lg:top-5">
					<article className={panelClass}>
						<h2 className="font-heading text-lg font-semibold text-on-surface">
							Message the planner
						</h2>
						<p className="mt-1 text-sm text-on-surface-muted">
							Describe an exam, attach a PDF, or ask a question.
						</p>
						<div className="mt-4">
							<ChatComposer
								draft={draft}
								onDraftChange={setDraft}
								mode={mode}
								onModeChange={setMode}
								attachmentName={attachment?.name ?? null}
								onAttach={handleAttach}
								onRemoveAttachment={() => setAttachment(null)}
								isAttaching={isAttaching}
								isSending={isSending}
								onSubmit={() => void send(draft)}
							/>
						</div>
					</article>
				</div>
			</div>
		</div>
	);
}
