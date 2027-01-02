import type { PlannerPlan } from "@study-planner/shared/schema/planner";
import { FileText, Sparkles } from "lucide-react";
import { PlanCard } from "./PlanCard";

export type PlannerTurn = {
	id: string;
	role: "user" | "assistant";
	content: string;
	plan?: PlannerPlan | null;
	saved?: boolean;
	attachmentName?: string;
};

function AssistantAvatar() {
	return (
		<span
			aria-hidden="true"
			className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-inverse-surface text-on-primary"
		>
			<Sparkles className="size-4" />
		</span>
	);
}

export function TypingIndicator() {
	return (
		<div className="flex gap-3">
			<AssistantAvatar />
			<p
				role="status"
				aria-label="Planner is thinking"
				className="flex items-center gap-1.5 pt-2"
			>
				{[0, 1, 2].map((index) => (
					<span
						key={index}
						aria-hidden="true"
						className="size-2 rounded-full bg-on-surface-muted motion-safe:animate-bounce"
						style={{ animationDelay: `${index * 150}ms` }}
					/>
				))}
				<span className="ml-1.5 text-sm text-on-surface-muted">
					Planner is thinking…
				</span>
			</p>
		</div>
	);
}

// Claude-style thread: user turns are right-aligned neutral bubbles,
// assistant turns are borderless prose beside a small avatar — the plan
// card is the only boxed element in an assistant turn.
export function MessageBubble({ turn }: { turn: PlannerTurn }) {
	if (turn.role === "user") {
		return (
			<div className="flex justify-end">
				<div className="max-w-[85%] sm:max-w-[75%]">
					{turn.attachmentName ? (
						<div className="mb-1.5 flex justify-end">
							<span className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-surface-container-low px-2.5 py-1 text-xs font-medium text-on-surface-muted">
								<FileText aria-hidden="true" className="size-3.5 shrink-0" />
								<span className="truncate">{turn.attachmentName}</span>
							</span>
						</div>
					) : null}
					<p className="rounded-2xl bg-surface-container-low px-4 py-3 text-[15px] leading-6 whitespace-pre-wrap text-on-surface">
						{turn.content}
					</p>
				</div>
			</div>
		);
	}

	return (
		<div className="flex gap-3">
			<AssistantAvatar />
			<div className="min-w-0 flex-1 pt-1">
				<p className="text-sm font-semibold text-on-surface">Planner</p>
				<p className="mt-1.5 text-[15px] leading-7 whitespace-pre-wrap text-on-surface-variant">
					{turn.content}
				</p>
				{turn.plan ? (
					<PlanCard plan={turn.plan} saved={turn.saved === true} />
				) : null}
			</div>
		</div>
	);
}
