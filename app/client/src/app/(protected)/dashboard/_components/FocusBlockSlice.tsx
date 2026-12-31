import type { DashboardFocusBlock } from "@study-planner/shared/schema/dashboard";
import type { CSSProperties } from "react";

export function FocusBlockSlice({ block }: { block: DashboardFocusBlock }) {
	const proportional: CSSProperties = {
		flexGrow: block.minutes,
		flexShrink: 1,
		flexBasis: "0%",
	};

	if (block.kind === "break") {
		return (
			<li
				style={proportional}
				className="flex min-h-12 min-w-12 items-center justify-center overflow-hidden rounded-lg border border-dashed border-outline-strong bg-white px-1.5 py-2 text-center text-[11px] leading-tight text-on-surface-muted"
			>
				{`${block.minutes}m break`}
			</li>
		);
	}

	return (
		<li
			style={proportional}
			className="flex min-h-12 min-w-0 items-center justify-center overflow-hidden rounded-lg bg-inverse-surface px-2 py-2 text-center text-xs font-medium leading-tight text-white"
		>
			{`${block.minutes} min focus`}
		</li>
	);
}
