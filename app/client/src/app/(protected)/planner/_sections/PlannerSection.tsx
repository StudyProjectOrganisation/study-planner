"use client";

import type {
	AssistantMode,
	PlannerResponse,
} from "@study-planner/shared/schema/planner";
import {
	CalendarPlus,
	CircleAlert,
	FileUp,
	type LucideIcon,
	MessageCircle,
	Sparkles,
	WifiOff,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { ChatComposer } from "../_components/ChatComposer";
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

// Claude-style chat shell: a narrow centered thread column with the
// composer docked at the bottom, filling the space under the layout
// header (h-12) instead of scrolling with the page.
// SidebarInset already renders the single <main> landmark for protected
// pages, so this section roots at a plain <div>.
const shellClass =
	"mx-auto flex h-[calc(100dvh-3rem)] w-full max-w-4xl flex-col px-4 sm:px-6";
const threadColumnClass = "mx-auto w-full max-w-3xl";

const STARTERS: {
	mode: AssistantMode;
	label: string;
	prompt: string;
	icon: LucideIcon;
}[] = [
	{
		mode: "exam-plan",
		label: "Plan my exam",
		prompt:
			"My exam covers eigenvalues, PCA, and gradient descent. I have about 6 hours — build me a study plan.",
		icon: CalendarPlus,
	},
	{
		mode: "pdf-plan",
		label: "Plan from a PDF",
		prompt: "Build a study plan from the attached PDF.",
		icon: FileUp,
	},
	{
		mode: "qa",
		label: "Explain a topic",
		prompt: "Explain eigenvalues in plain language with a simple example.",
		icon: MessageCircle,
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
			<div aria-busy="true" className={shellClass}>
				<h1 className="sr-only">Planner</h1>
				<p role="status" className="sr-only">
					Loading the planner…
				</p>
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
		<div className={shellClass}>
			<header className="flex items-center gap-3 py-4">
				<div className="flex min-w-0 items-center gap-3">
					<span
						aria-hidden="true"
						className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-inverse-surface text-on-primary"
					>
						<Sparkles className="size-4.5" />
					</span>
					<div className="min-w-0">
						<h1 className="truncate font-heading text-lg leading-tight font-semibold tracking-[-0.01em] text-on-surface">
							Planner
						</h1>
						<p className="truncate text-xs text-on-surface-muted tabular-nums">
							{subtitle}
							{savedCount > 0
								? ` · ${savedCount} ${savedCount === 1 ? "plan" : "plans"} saved`
								: ""}
						</p>
					</div>
				</div>
			</header>

			{aiDown ? (
				<div
					role="status"
					className={`${threadColumnClass} mb-3 flex gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-3.5`}
				>
					<WifiOff
						aria-hidden="true"
						className="mt-0.5 size-5 shrink-0 text-destructive"
					/>
					<div className="min-w-0 flex-1">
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
							className="mt-3 rounded-lg"
							onClick={() => void statusQuery.refetch()}
						>
							Try again
						</Button>
					</div>
				</div>
			) : null}

			<div
				className={`${threadColumnClass} flex items-baseline justify-between gap-3 pb-1`}
			>
				<h2 className="font-heading text-base font-semibold text-on-surface">
					Conversation
				</h2>
				<p
					aria-live="polite"
					className="truncate text-xs text-on-surface-muted tabular-nums"
				>
					{conversationLabel(turnCount, isSending)}
				</p>
			</div>

			<div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto">
				<div className={`${threadColumnClass} py-5`}>
					{turnCount === 0 ? (
						<div className="pt-10 pb-8 text-center sm:pt-16">
							<p className="font-heading text-[28px] leading-tight font-semibold tracking-[-0.01em] text-on-surface sm:text-4xl">
								What are we studying today?
							</p>
							<p className="mx-auto mt-3 max-w-md text-sm leading-6 text-on-surface-muted sm:text-[15px]">
								Describe an exam, attach a PDF, or ask a question using the form
								below — I’ll reply with a timed study plan you can save to your
								courses.
							</p>
							<div className="mt-8 grid gap-3 text-left sm:grid-cols-3">
								{STARTERS.map((starter) => (
									<button
										key={starter.label}
										type="button"
										aria-label={starter.label}
										onClick={() => {
											setMode(starter.mode);
											setDraft(starter.prompt);
										}}
										className="group rounded-2xl border border-outline bg-card p-4 shadow-[0_1px_3px_rgba(11,13,26,0.05)] transition-colors duration-150 hover:border-outline-strong hover:bg-surface-container-low/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
									>
										<starter.icon
											aria-hidden="true"
											className="size-5 text-primary"
										/>
										<span className="mt-3 block text-sm font-semibold text-on-surface">
											{starter.label}
										</span>
										<span className="mt-1 line-clamp-2 block text-xs leading-5 text-on-surface-muted">
											{starter.prompt}
										</span>
									</button>
								))}
							</div>
						</div>
					) : (
						<div className="space-y-8 pb-4">
							{turns.map((turn) => (
								<div key={turn.id}>
									<MessageBubble turn={turn} />
									{turn.role === "assistant" && turn.plan && !turn.saved ? (
										<div className="mt-3 pl-11">
											<Button
												type="button"
												size="sm"
												disabled={isSending}
												onClick={() => handleSavePlan(turn)}
												className="h-9 rounded-lg bg-inverse-surface px-3.5 text-sm text-on-primary transition-colors duration-150 hover:bg-inverse-surface-hover"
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
				</div>
			</div>

			<div className="pb-4 sm:pb-5">
				<div className={threadColumnClass}>
					{error ? (
						<p
							role="alert"
							className="mb-3 flex items-start gap-2 rounded-xl bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive"
						>
							<CircleAlert
								aria-hidden="true"
								className="mt-0.5 size-4 shrink-0"
							/>
							<span>{error}</span>
						</p>
					) : null}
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
			</div>
		</div>
	);
}
