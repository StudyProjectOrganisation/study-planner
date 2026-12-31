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
				"flex flex-wrap items-center justify-center gap-x-4 gap-y-2 rounded-[20px] bg-white px-4 py-3.5 shadow-[0_1px_2px_rgba(11,13,26,0.06)] sm:gap-x-5 sm:px-5 lg:flex-nowrap lg:gap-x-9 lg:px-6 lg:py-4",
				className,
			)}
		>
			{before.map((item) => (
				<span
					key={item}
					className="whitespace-nowrap text-[13px] font-medium text-on-surface sm:text-sm"
				>
					{item}
				</span>
			))}
			<span
				className={cn(
					"whitespace-nowrap rounded-full px-4 py-1.5 text-[13px] font-medium sm:px-5 sm:py-2 sm:text-sm",
					pillTones[pill.tone],
				)}
			>
				{pill.label}
			</span>
			{after.map((item) => (
				<span
					key={item}
					className="whitespace-nowrap text-[13px] font-medium text-on-surface sm:text-sm"
				>
					{item}
				</span>
			))}
		</div>
	);
}
