"use client";

import type {
	ChatSessionDetailResponse,
	ChatSessionResponse,
} from "@study-planner/shared/schema/chat-session";
import type {
	AssistantMode,
	PlannerResponse,
} from "@study-planner/shared/schema/planner";
import {
	CalendarPlus,
	CircleAlert,
	FileUp,
	History,
	type LucideIcon,
	MessageCircle,
	PanelLeftClose,
	PanelLeftOpen,
	Plus,
	SquarePen,
	WifiOff,
	X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import {
	Sheet,
	SheetContent,
	SheetDescription,
	SheetTitle,
	SheetTrigger,
} from "@/components/ui/sheet";
import { ChatComposer } from "../_components/ChatComposer";
import { ChatSessionsPanel } from "../_components/ChatSessionsPanel";
import {
	MessageBubble,
	type PlannerTurn,
	TypingIndicator,
} from "../_components/MessageBubble";
import { PlannerSkeleton } from "../_components/PlannerSkeleton";
import {
	useChatSession,
	useChatSessions,
	useDeleteChatSession,
	usePlannerStatus,
	useSendPlannerMessage,
	useUpdateChatSession,
	useUploadPlannerPdf,
} from "../_hooks/planner/hook-client";

// Claude-style chat shell: history rail on the left (inline on desktop, a
// drawer on small screens) beside a narrow centered thread column with the
// composer docked at the bottom, filling the space under the layout header
// (h-12) instead of scrolling with the page.
// SidebarInset already renders the single <main> landmark for protected
// pages, so this section roots at a plain <div>.
const shellClass = "flex h-[calc(100dvh-3rem)] w-full flex-col";
const threadColumnClass = "mx-auto w-full max-w-4xl";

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

function turnsFromSession(detail: ChatSessionDetailResponse): PlannerTurn[] {
	return detail.messages.map((message) => ({
		id: message.id,
		role: message.role,
		content: message.content,
		plan: message.plan,
		saved: message.subjectId !== null,
		attachmentName: message.attachmentName ?? undefined,
	}));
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
	const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
	const [historyOpen, setHistoryOpen] = useState(false);
	const [historyCollapsed, setHistoryCollapsed] = useState(false);
	const scrollRef = useRef<HTMLDivElement>(null);

	const statusQuery = usePlannerStatus();
	const sendMutation = useSendPlannerMessage();
	const uploadMutation = useUploadPlannerPdf();
	const sessionsQuery = useChatSessions();
	const sessionQuery = useChatSession(activeSessionId);
	const renameMutation = useUpdateChatSession();
	const deleteMutation = useDeleteChatSession();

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

	// Reopening a chat swaps the thread for the stored one. Guarded so a reply
	// handled locally (which sets the active id to the session it just wrote
	// to) is not clobbered by the refetch that sending triggers, and so the
	// thread is only replaced when the user actually switches sessions.
	const loadedSessionIdRef = useRef<string | null>(null);
	const activeSessionIdRef = useRef<string | null>(null);
	useEffect(() => {
		const previousActiveId = activeSessionIdRef.current;
		activeSessionIdRef.current = activeSessionId;
		if (!activeSessionId) {
			loadedSessionIdRef.current = null;
			return;
		}
		if (sessionQuery.data?.id !== activeSessionId) return;
		if (loadedSessionIdRef.current === activeSessionId) return;
		if (sendMutation.isPending) return;
		// Same session, freshly written by a send: keep the local thread.
		if (
			previousActiveId !== null &&
			previousActiveId === activeSessionId &&
			turnCount > 0
		) {
			loadedSessionIdRef.current = activeSessionId;
			return;
		}
		loadedSessionIdRef.current = activeSessionId;
		setTurns(turnsFromSession(sessionQuery.data));
		if (sessionQuery.data.mode) setMode(sessionQuery.data.mode);
		setAttachment(null);
		setError(null);
		setPendingPlanTurnId(null);
	}, [activeSessionId, sessionQuery.data, sendMutation.isPending, turnCount]);

	const sessions = sessionsQuery.data ?? [];
	const activeSession =
		sessions.find((session) => session.id === activeSessionId) ?? null;
	const threadTitle = activeSession?.title ?? sessionQuery.data?.title ?? null;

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

	function handleSelectSession(session: ChatSessionResponse) {
		if (isSending) return;
		if (session.id === activeSessionId) {
			setHistoryOpen(false);
			return;
		}
		loadedSessionIdRef.current = null;
		setActiveSessionId(session.id);
		setTurns([]);
		setDraft("");
		setAttachment(null);
		setError(null);
		setPendingPlanTurnId(null);
		setHistoryOpen(false);
	}

	function handleNewChat() {
		if (isSending) return;
		loadedSessionIdRef.current = null;
		setActiveSessionId(null);
		setTurns([]);
		setDraft("");
		setAttachment(null);
		setError(null);
		setPendingPlanTurnId(null);
		setMode("exam-plan");
		setHistoryOpen(false);
	}

	function handleRenameSession(session: ChatSessionResponse, title: string) {
		renameMutation.mutate(
			{ id: session.id, title },
			{
				onError: (renameError) => setError(friendlyError(renameError)),
			},
		);
	}

	function handleDeleteSession(session: ChatSessionResponse) {
		deleteMutation.mutate(session.id, {
			onSuccess: () => {
				if (session.id === activeSessionId) {
					loadedSessionIdRef.current = null;
					setActiveSessionId(null);
					setTurns([]);
					setAttachment(null);
					setPendingPlanTurnId(null);
				}
			},
			onError: (deleteError) => setError(friendlyError(deleteError)),
		});
	}

	async function send(
		text: string,
		overrides?: {
			applyPlan?: boolean;
			existingAssistantMessageId?: string;
		},
	) {
		const message = text.trim();
		if (!message || isSending) return;
		setError(null);

		const history = turns
			.filter((turn) => turn.id !== overrides?.existingAssistantMessageId)
			.slice(-19)
			.map((turn) => ({ role: turn.role, content: turn.content }));

		const isApplyingPlan = overrides?.existingAssistantMessageId !== undefined;
		let optimisticUserTurn: PlannerTurn | null = null;
		if (!isApplyingPlan) {
			optimisticUserTurn = {
				id: `user-${Date.now()}`,
				role: "user",
				content: message,
				attachmentName: attachment?.name,
			};
			setTurns((current) => [...current, optimisticUserTurn as PlannerTurn]);
		}
		setDraft("");

		try {
			const response: PlannerResponse = await sendMutation.mutateAsync({
				message,
				mode,
				history,
				chatSessionId: activeSessionId ?? undefined,
				existingAssistantMessageId: overrides?.existingAssistantMessageId,
				uploadId: attachment?.id,
				applyPlan: overrides?.applyPlan,
			});

			setActiveSessionId(response.chatSessionId);
			// The reply just landed in this session, so the next open/select
			// should load it rather than treat it as already rendered.
			loadedSessionIdRef.current = null;

			if (overrides?.existingAssistantMessageId) {
				const targetId = overrides.existingAssistantMessageId;
				setTurns((current) =>
					current.map((turn) =>
						turn.id === targetId
							? {
									...turn,
									id: response.assistantMessageId,
									content: response.reply,
									plan: response.plan,
									saved: response.subjectId !== null,
								}
							: turn,
					),
				);
			} else {
				setTurns((current) => {
					const withUser = optimisticUserTurn
						? current.map((turn) =>
								turn.id === optimisticUserTurn?.id
									? {
											...turn,
											id: response.userMessageId ?? turn.id,
											attachmentName: turn.attachmentName ?? attachment?.name,
										}
									: turn,
							)
						: current;
					return [
						...withUser,
						{
							id: response.assistantMessageId,
							role: "assistant" as const,
							content: response.reply,
							plan: response.plan,
							saved: response.subjectId !== null,
						},
					];
				});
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
			existingAssistantMessageId: turn.id,
		}).then((response) => {
			if (response?.subjectId) {
				setTurns((current) =>
					current.map((item) =>
						item.id === response.assistantMessageId
							? { ...item, saved: true }
							: item,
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
				<div className="flex w-full min-h-0 flex-1">
					<div className="hidden w-60 shrink-0 flex-col gap-2 border-r border-outline py-4 pr-4 lg:flex">
						<div className="h-10 w-full rounded-full bg-muted motion-reduce:animate-none" />
						<div className="mt-2 h-14 w-full rounded-2xl bg-muted motion-reduce:animate-none" />
						<div className="h-14 w-full rounded-2xl bg-muted motion-reduce:animate-none" />
						<div className="h-14 w-full rounded-2xl bg-muted motion-reduce:animate-none" />
					</div>
					<div className="min-w-0 flex-1 px-0 sm:px-6">
						<PlannerSkeleton />
					</div>
				</div>
			</div>
		);
	}

	const savedCount = turns.filter((turn) => turn.saved).length;
	const subtitle = aiDown
		? "Assistant offline — start the AI service and try again."
		: aiModel
			? `Local model · ${aiModel}${turnCount > 0 ? ` · ${turnCount} ${turnCount === 1 ? "message" : "messages"}` : ""}`
			: "Local model";

	function renderHistoryPanel(idPrefix: string) {
		return (
			<ChatSessionsPanel
				sessions={sessions}
				isPending={sessionsQuery.isPending}
				isError={sessionsQuery.isError}
				activeSessionId={activeSessionId}
				isCreating={activeSessionId === null && turnCount === 0 && !isSending}
				renamingId={
					renameMutation.isPending ? renameMutation.variables?.id : null
				}
				deletingId={deleteMutation.isPending ? deleteMutation.variables : null}
				idPrefix={idPrefix}
				onSelect={handleSelectSession}
				onNewChat={handleNewChat}
				onRename={handleRenameSession}
				onDelete={handleDeleteSession}
				onRetry={() => void sessionsQuery.refetch()}
			/>
		);
	}

	return (
		<div className={shellClass}>
			<div className="flex w-full min-h-0 flex-1">
				{historyCollapsed ? (
					<aside
						aria-label="Chat history"
						className="hidden w-14 shrink-0 flex-col items-center gap-1.5 border-r border-outline py-3 lg:flex"
					>
						<Button
							type="button"
							variant="ghost"
							size="icon"
							className="rounded-full text-on-surface-muted hover:text-on-surface"
							onClick={() => setHistoryCollapsed(false)}
							aria-label="Expand chat history"
							title="Expand chat history"
						>
							<PanelLeftOpen aria-hidden="true" className="size-4.5" />
						</Button>
						<Button
							type="button"
							variant="ghost"
							size="icon"
							className="rounded-full text-on-surface-muted hover:text-on-surface"
							onClick={handleNewChat}
							disabled={isSending}
							aria-label="New chat"
							title="New chat"
						>
							<Plus aria-hidden="true" className="size-4.5" />
						</Button>
					</aside>
				) : (
					<aside
						aria-label="Chat history"
						className="hidden w-60 shrink-0 flex-col border-r border-outline lg:flex"
					>
						{renderHistoryPanel("history-rail")}
					</aside>
				)}

				<div className="flex min-w-0 flex-1 flex-col px-4 sm:px-6">
					<header className="flex items-center gap-3 py-4">
						<Sheet open={historyOpen} onOpenChange={setHistoryOpen}>
							<SheetTrigger
								render={
									<Button
										type="button"
										variant="ghost"
										size="icon"
										className="rounded-full text-on-surface-muted hover:text-on-surface lg:hidden"
										aria-label="Open chat history"
									/>
								}
							>
								<History aria-hidden="true" className="size-5" />
							</SheetTrigger>
							<SheetContent side="left" className="bg-card p-0 sm:max-w-xs">
								<div className="flex items-center justify-between border-b border-outline px-3 py-2.5">
									<SheetTitle className="flex items-center gap-2 px-1 font-heading text-base font-semibold text-on-surface">
										<History aria-hidden="true" className="size-4.5" />
										Chat history
									</SheetTitle>
									<SheetDescription className="sr-only">
										Your saved planner conversations. Pick one to continue it,
										or start a new chat.
									</SheetDescription>
									<span className="flex items-center gap-1 pr-8">
										<Button
											type="button"
											variant="ghost"
											size="icon-sm"
											className="rounded-full text-on-surface-muted hover:text-on-surface lg:hidden"
											onClick={() => {
												setHistoryCollapsed(true);
												setHistoryOpen(false);
											}}
											aria-label="Collapse chat history"
											title="Collapse chat history"
										>
											<PanelLeftClose aria-hidden="true" className="size-4" />
										</Button>
									</span>
								</div>
								{renderHistoryPanel("history-drawer")}
							</SheetContent>
						</Sheet>

						<Button
							type="button"
							variant="ghost"
							size="icon"
							className="hidden shrink-0 rounded-full text-on-surface-muted hover:text-on-surface lg:inline-flex"
							onClick={() => setHistoryCollapsed((v) => !v)}
							aria-label={
								historyCollapsed
									? "Expand chat history"
									: "Collapse chat history"
							}
							aria-expanded={!historyCollapsed}
							title={
								historyCollapsed
									? "Expand chat history"
									: "Collapse chat history"
							}
						>
							{historyCollapsed ? (
								<PanelLeftOpen aria-hidden="true" className="size-4.5" />
							) : (
								<PanelLeftClose aria-hidden="true" className="size-4.5" />
							)}
						</Button>

						<div className="min-w-0 flex-1">
							<h1 className="truncate font-heading text-lg leading-tight font-semibold tracking-[-0.01em] text-on-surface">
								{threadTitle ?? "Planner"}
							</h1>
							<p className="truncate text-xs text-on-surface-muted tabular-nums">
								{subtitle}
								{savedCount > 0
									? ` · ${savedCount} ${savedCount === 1 ? "plan" : "plans"} saved`
									: ""}
							</p>
						</div>

						{activeSessionId ? (
							<Button
								type="button"
								variant="outline"
								size="sm"
								className="hidden h-9 shrink-0 gap-1.5 rounded-full px-3 text-on-surface hover:text-on-surface sm:inline-flex"
								onClick={handleNewChat}
								disabled={isSending}
							>
								<SquarePen aria-hidden="true" className="size-4" />
								New chat
							</Button>
						) : null}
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
									<code className="font-medium">app/ai</code> and it will come
									back.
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
										Describe an exam, attach a PDF, or ask a question using the
										form below — I’ll reply with a timed study plan you can save
										to your courses.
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
									{sessions.length > 0 ? (
										<p className="mt-5 text-sm text-on-surface-muted">
											Or pick up where you left off from{" "}
											<button
												type="button"
												className="font-medium text-primary underline-offset-4 transition-colors duration-150 hover:text-primary-hover hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring lg:hidden"
												onClick={() => setHistoryOpen(true)}
											>
												your past chats
											</button>
											<span className="hidden lg:inline">your past chats</span>.
										</p>
									) : null}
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
														<CalendarPlus
															aria-hidden="true"
															className="size-4"
														/>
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
									<span className="min-w-0 flex-1">{error}</span>
									<button
										type="button"
										onClick={() => setError(null)}
										aria-label="Dismiss error"
										className="inline-flex size-6 shrink-0 items-center justify-center rounded-full transition-colors duration-150 hover:bg-destructive/15 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
									>
										<X aria-hidden="true" className="size-3.5" />
									</button>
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
			</div>
		</div>
	);
}
