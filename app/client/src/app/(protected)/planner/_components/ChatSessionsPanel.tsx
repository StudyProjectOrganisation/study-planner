"use client";

import type { ChatSessionResponse } from "@study-planner/shared/schema/chat-session";
import { Check, History, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

const relativeFormatter = new Intl.RelativeTimeFormat("en", {
	numeric: "auto",
	style: "narrow",
});

function relativeLabel(iso: string): string {
	const diffMs = Date.now() - new Date(iso).getTime();
	if (Number.isNaN(diffMs)) return "";
	const abs = Math.abs(diffMs);
	const minute = 60_000;
	const hour = 60 * minute;
	const day = 24 * hour;
	const week = 7 * day;
	const month = 30 * day;
	const year = 365 * day;
	if (abs < minute) return "just now";
	if (abs < hour) {
		return relativeFormatter.format(-Math.round(diffMs / minute), "minute");
	}
	if (abs < day) {
		return relativeFormatter.format(-Math.round(diffMs / hour), "hour");
	}
	if (abs < week) {
		return relativeFormatter.format(-Math.round(diffMs / day), "day");
	}
	if (abs < month) {
		return relativeFormatter.format(-Math.round(diffMs / week), "week");
	}
	if (abs < year) {
		return relativeFormatter.format(-Math.round(diffMs / month), "month");
	}
	return relativeFormatter.format(-Math.round(diffMs / year), "year");
}

function sessionMeta(session: ChatSessionResponse): string {
	const parts: string[] = [];
	if (session.messageCount > 0) {
		parts.push(
			`${session.messageCount} ${session.messageCount === 1 ? "message" : "messages"}`,
		);
	}
	const when = relativeLabel(session.updatedAt);
	if (when) parts.push(when);
	return parts.join(" · ");
}

type ChatSessionsPanelProps = {
	sessions: ChatSessionResponse[];
	isPending: boolean;
	isError: boolean;
	activeSessionId: string | null;
	isCreating: boolean;
	renamingId: string | null;
	deletingId: string | null;
	/** Keeps input ids unique when the panel mounts twice (rail + drawer). */
	idPrefix?: string;
	onSelect: (session: ChatSessionResponse) => void;
	onNewChat: () => void;
	onRename: (session: ChatSessionResponse, title: string) => void;
	onDelete: (session: ChatSessionResponse) => void;
	onRetry: () => void;
};

export function ChatSessionsPanel({
	sessions,
	isPending,
	isError,
	activeSessionId,
	isCreating,
	renamingId,
	deletingId,
	idPrefix = "chat-session",
	onSelect,
	onNewChat,
	onRename,
	onDelete,
	onRetry,
}: ChatSessionsPanelProps) {
	const [query, setQuery] = useState("");
	const [renamingSessionId, setRenamingSessionId] = useState<string | null>(
		null,
	);
	const [draftTitle, setDraftTitle] = useState("");
	const [confirmingDeleteId, setConfirmingDeleteId] = useState<string | null>(
		null,
	);

	const normalizedQuery = query.trim().toLowerCase();
	const visibleSessions =
		normalizedQuery === ""
			? sessions
			: sessions.filter((session) =>
					session.title.toLowerCase().includes(normalizedQuery),
				);

	function startRename(session: ChatSessionResponse) {
		setConfirmingDeleteId(null);
		setRenamingSessionId(session.id);
		setDraftTitle(session.title);
	}

	function cancelRename() {
		setRenamingSessionId(null);
		setDraftTitle("");
	}

	function submitRename(session: ChatSessionResponse) {
		const title = draftTitle.trim();
		if (!title || title === session.title) {
			cancelRename();
			return;
		}
		onRename(session, title);
		cancelRename();
	}

	return (
		<div className="flex min-h-0 flex-1 flex-col">
			<div className="p-2.5 pb-2">
				<Button
					type="button"
					variant="outline"
					className="h-10 w-full justify-start gap-2 rounded-full px-3.5 text-sm font-medium text-on-surface hover:text-on-surface"
					onClick={onNewChat}
					disabled={isCreating}
				>
					<Plus aria-hidden="true" className="size-4" />
					New chat
				</Button>

				{sessions.length > 0 ? (
					<div className="relative mt-2.5">
						<label htmlFor={`${idPrefix}-search`} className="sr-only">
							Search chats
						</label>
						<Search
							aria-hidden="true"
							className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-on-surface-muted"
						/>
						<Input
							id={`${idPrefix}-search`}
							type="search"
							value={query}
							onChange={(event) => setQuery(event.target.value)}
							placeholder="Search chats"
							className="h-10 rounded-full bg-card pr-3 pl-9 text-sm text-on-surface shadow-[0_1px_2px_rgba(11,13,26,0.04)] md:text-sm"
						/>
					</div>
				) : null}
			</div>

			<div className="min-h-0 flex-1 overflow-y-auto px-2.5 pb-2.5">
				{isPending ? (
					<div aria-busy="true" className="space-y-2">
						<p role="status" className="sr-only">
							Loading your past chats…
						</p>
						<Skeleton className="h-14 w-full rounded-2xl bg-muted motion-reduce:animate-none" />
						<Skeleton className="h-14 w-full rounded-2xl bg-muted motion-reduce:animate-none" />
						<Skeleton className="h-14 w-full rounded-2xl bg-muted motion-reduce:animate-none" />
					</div>
				) : isError ? (
					<div
						role="alert"
						className="rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-5 text-center"
					>
						<p className="text-sm text-on-surface">
							Couldn’t load your past chats.
						</p>
						<Button
							type="button"
							variant="outline"
							size="sm"
							className="mt-3 rounded-full"
							onClick={onRetry}
						>
							Try again
						</Button>
					</div>
				) : sessions.length === 0 ? (
					<div className="flex flex-col items-center px-4 py-10 text-center">
						<span
							aria-hidden="true"
							className="flex size-11 items-center justify-center rounded-full bg-surface-container-low text-on-surface-muted"
						>
							<History className="size-5" />
						</span>
						<p className="mt-3 max-w-[220px] text-sm text-on-surface-muted">
							No past chats yet. Start a new one and it will show up here.
						</p>
					</div>
				) : visibleSessions.length === 0 ? (
					<div className="flex flex-col items-center px-4 py-10 text-center">
						<span
							aria-hidden="true"
							className="flex size-11 items-center justify-center rounded-full bg-surface-container-low text-on-surface-muted"
						>
							<Search className="size-5" />
						</span>
						<p className="mt-3 max-w-[220px] text-sm text-on-surface-muted">
							No chats match “{query.trim()}”.
						</p>
						<Button
							type="button"
							variant="outline"
							size="sm"
							className="mt-3 rounded-full"
							onClick={() => setQuery("")}
						>
							Clear search
						</Button>
					</div>
				) : (
					<ul className="space-y-1">
						{visibleSessions.map((session) => {
							const isActive = session.id === activeSessionId;
							const isRenaming = renamingSessionId === session.id;
							const isConfirmingDelete = confirmingDeleteId === session.id;
							const isBusy =
								renamingId === session.id || deletingId === session.id;
							const meta = sessionMeta(session);

							return (
								<li key={session.id}>
									{isRenaming ? (
										<form
											className="rounded-2xl bg-card p-2 shadow-[0_1px_3px_rgba(11,13,26,0.08)] ring-1 ring-outline"
											onSubmit={(event) => {
												event.preventDefault();
												submitRename(session);
											}}
										>
											<label
												htmlFor={`${idPrefix}-title-${session.id}`}
												className="sr-only"
											>
												Rename chat
											</label>
											<Input
												id={`${idPrefix}-title-${session.id}`}
												value={draftTitle}
												onChange={(event) => setDraftTitle(event.target.value)}
												maxLength={100}
												autoFocus
												onKeyDown={(event) => {
													if (event.key === "Escape") cancelRename();
												}}
												className="h-9 rounded-xl bg-white px-2.5 text-sm text-on-surface md:text-sm"
											/>
											<div className="mt-1.5 flex justify-end gap-1">
												<Button
													type="button"
													variant="ghost"
													size="icon-sm"
													className="rounded-full text-on-surface-muted hover:text-on-surface"
													onClick={cancelRename}
													aria-label="Cancel rename"
												>
													<X aria-hidden="true" className="size-4" />
												</Button>
												<Button
													type="submit"
													variant="ghost"
													size="icon-sm"
													className="rounded-full text-on-surface hover:text-on-surface"
													disabled={isBusy || draftTitle.trim() === ""}
													aria-label="Save chat name"
												>
													<Check aria-hidden="true" className="size-4" />
												</Button>
											</div>
										</form>
									) : isConfirmingDelete ? (
										<div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-3">
											<p className="text-sm font-medium text-on-surface">
												Delete this chat?
											</p>
											<p className="mt-0.5 text-xs text-on-surface-muted">
												This removes the conversation for good.
											</p>
											<div className="mt-2.5 flex justify-end gap-1.5">
												<Button
													type="button"
													variant="outline"
													size="sm"
													className="rounded-full"
													onClick={() => setConfirmingDeleteId(null)}
													disabled={isBusy}
												>
													Keep it
												</Button>
												<Button
													type="button"
													variant="destructive"
													size="sm"
													className="rounded-full"
													disabled={isBusy}
													onClick={() => {
														onDelete(session);
														setConfirmingDeleteId(null);
													}}
												>
													<Trash2 aria-hidden="true" className="size-3.5" />
													{deletingId === session.id ? "Deleting…" : "Delete"}
												</Button>
											</div>
										</div>
									) : (
										<div
											className={`group relative rounded-2xl transition-colors duration-150 ${
												isActive
													? "bg-card shadow-[0_1px_3px_rgba(11,13,26,0.08)] ring-1 ring-outline"
													: "hover:bg-surface-container-low/70"
											}`}
										>
											<button
												type="button"
												onClick={() => onSelect(session)}
												aria-current={isActive ? "true" : undefined}
												className="block w-full px-3 py-2.5 pr-14 text-left focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
											>
												<span className="block truncate text-sm font-medium text-on-surface">
													{session.title}
												</span>
												{meta ? (
													<span className="mt-0.5 block truncate text-xs tabular-nums text-on-surface-muted">
														{meta}
													</span>
												) : null}
											</button>
											<div className="absolute top-1/2 right-2 flex -translate-y-1/2 gap-0.5 opacity-0 transition-opacity duration-150 group-focus-within:opacity-100 group-hover:opacity-100">
												<Button
													type="button"
													variant="ghost"
													size="icon-sm"
													className="rounded-full text-on-surface-muted hover:text-on-surface"
													aria-label={`Rename ${session.title}`}
													onClick={() => startRename(session)}
													disabled={isBusy}
												>
													<Pencil aria-hidden="true" className="size-3.5" />
												</Button>
												<Button
													type="button"
													variant="ghost"
													size="icon-sm"
													className="rounded-full text-on-surface-muted hover:text-destructive hover:bg-destructive/10"
													aria-label={`Delete ${session.title}`}
													onClick={() => {
														setRenamingSessionId(null);
														setConfirmingDeleteId(session.id);
													}}
													disabled={isBusy}
												>
													<Trash2 aria-hidden="true" className="size-3.5" />
												</Button>
											</div>
										</div>
									)}
								</li>
							);
						})}
					</ul>
				)}
			</div>
		</div>
	);
}
