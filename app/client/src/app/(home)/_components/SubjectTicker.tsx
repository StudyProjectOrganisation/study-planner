import { cn } from "@/lib/cn";

type SubjectTickerProps = {
	before: string[];
	pill: { label: string; tone: "blue" | "orange" | "yellow" };
	after: string[];
	className?: string;
};

const pillTones = {
	blue: "bg-primary text-white",
	orange: "bg-highlight-orange text-white",
	yellow: "bg-highlight-yellow text-on-surface",
} as const;

/** One white ticker bar: plain items either side of a highlighted category pill. */
export function SubjectTicker({
	before,
	pill,
	after,
	className,
}: SubjectTickerProps) {
	return (
		<div
			className={cn(
				"flex items-center justify-center gap-x-6 overflow-x-auto rounded-[20px] bg-white px-6 py-4 shadow-[0_1px_2px_rgba(11,13,26,0.06)] sm:gap-x-9",
				className,
			)}
		>
			{before.map((item) => (
				<span
					key={item}
					className="whitespace-nowrap text-sm font-medium text-on-surface"
				>
					{item}
				</span>
			))}
			<span
				className={cn(
					"whitespace-nowrap rounded-full px-5 py-2 text-sm font-medium",
					pillTones[pill.tone],
				)}
			>
				{pill.label}
			</span>
			{after.map((item) => (
				<span
					key={item}
					className="whitespace-nowrap text-sm font-medium text-on-surface"
				>
					{item}
				</span>
			))}
		</div>
	);
}
