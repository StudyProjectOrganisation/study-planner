import type { PlannerPlan } from "@study-planner/shared/schema/planner";
import { PlanCard } from "./PlanCard";

export type PlannerTurn = {
	id: string;
	role: "user" | "assistant";
	content: string;
	plan?: PlannerPlan | null;
	saved?: boolean;
	attachmentName?: string;
};

export function TypingIndicator() {
	return (
		<p
			role="status"
			aria-label="Planner is thinking"
			className="flex items-center gap-1.5 py-1"
		>
			{[0, 1, 2].map((index) => (
				<span
					key={index}
					aria-hidden="true"
					className="size-2 rounded-full bg-on-surface-muted motion-safe:animate-pulse"
					style={{ animationDelay: `${index * 150}ms` }}
				/>
			))}
			<span className="ml-1 text-sm text-on-surface-muted">
				Planner is thinking…
			</span>
		</p>
	);
}

export function MessageBubble({ turn }: { turn: PlannerTurn }) {
	if (turn.role === "user") {
		return (
			<div className="flex justify-end">
				<div className="max-w-[85%] sm:max-w-[75%]">
					{turn.attachmentName ? (
						<p className="mb-1.5 truncate text-right text-xs text-on-surface-muted">
							{turn.attachmentName}
						</p>
					) : null}
					<p className="rounded-xl rounded-br-md bg-inverse-surface px-3.5 py-2.5 text-sm whitespace-pre-wrap text-on-primary">
						{turn.content}
					</p>
				</div>
			</div>
		);
	}

	return (
		<div className="max-w-3xl">
			<p className="text-sm whitespace-pre-wrap text-on-surface-variant">
				{turn.content}
			</p>
			{turn.plan ? (
				<PlanCard plan={turn.plan} saved={turn.saved === true} />
			) : null}
		</div>
	);
}
