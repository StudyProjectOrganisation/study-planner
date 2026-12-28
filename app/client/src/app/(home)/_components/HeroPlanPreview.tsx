import { Coffee, Sparkles } from "lucide-react";
import { cn } from "@/lib/cn";

const weekDays = [
	{ day: "Mon", date: "11" },
	{ day: "Tue", date: "12", active: true },
	{ day: "Wed", date: "13" },
	{ day: "Thu", date: "14" },
	{ day: "Fri", date: "15" },
];

type Session =
	| {
			kind: "study";
			time: string;
			title: string;
			course: string;
			minutes: number;
			courseColor: string;
	  }
	| { kind: "break"; time: string; label: string };

const sessions: Session[] = [
	{
		kind: "study",
		time: "09:00",
		title: "Eigenvalues & eigenvectors",
		course: "Linear Algebra",
		minutes: 45,
		courseColor: "bg-primary",
	},
	{ kind: "break", time: "09:45", label: "15 min break" },
	{
		kind: "study",
		time: "10:00",
		title: "Matrix diagonalization",
		course: "Linear Algebra",
		minutes: 45,
		courseColor: "bg-primary",
	},
	{
		kind: "study",
		time: "14:00",
		title: "Gradient descent",
		course: "Machine Learning",
		minutes: 45,
		courseColor: "bg-accent-blue",
	},
];

const summaryChips = [
	"18 topics extracted",
	"6h 45m estimated",
	"Up to 90-min blocks",
];

export function HeroPlanPreview() {
	return (
		<figure
			data-sample="true"
			className="relative mx-auto w-full min-w-0 max-w-[500px]"
		>
			<div
				aria-hidden="true"
				className="absolute -right-5 -top-5 -z-10 size-40 rounded-lg bg-[radial-gradient(#C6CBDE_1px,transparent_1px)] [background-size:12px_12px] opacity-70"
			/>
			<div
				aria-hidden="true"
				className="absolute -bottom-6 -left-8 -z-10 size-32 rounded-full border border-outline"
			/>

			<div className="rounded-lg border border-outline bg-background">
				<div className="flex items-center justify-between gap-4 border-b border-outline px-5 py-4 sm:px-6">
					<div>
						<p className="type-caption uppercase tracking-[0.08em] text-on-surface-muted">
							This week
						</p>
						<p className="mt-0.5 type-headline-md text-on-surface">
							Your study plan
						</p>
					</div>
					<span className="inline-flex items-center gap-1.5 rounded-full bg-surface-container-low px-2.5 py-1 type-caption text-primary">
						<span
							aria-hidden="true"
							className="size-1.5 rounded-full bg-primary"
						/>
						On track
					</span>
				</div>

				<div className="grid grid-cols-5 gap-1 border-b border-outline px-4 py-4 sm:px-5">
					{weekDays.map((day) => (
						<div
							key={day.day}
							className={cn(
								"rounded-md px-1 py-2 text-center",
								day.active
									? "bg-primary text-on-primary"
									: "text-on-surface-muted",
							)}
						>
							<p className="type-caption">{day.day}</p>
							<p className="mt-0.5 text-base font-semibold leading-none">
								{day.date}
							</p>
						</div>
					))}
				</div>

				<div className="px-5 py-4 sm:px-6">
					<div className="flex items-center justify-between gap-4">
						<p className="text-sm font-semibold text-on-surface">
							Tuesday, May 12
						</p>
						<p className="type-caption text-on-surface-muted">2h 15m planned</p>
					</div>
					<ol className="mt-4 space-y-2.5">
						{sessions.map((session) =>
							session.kind === "break" ? (
								<li
									key={`${session.time}-break`}
									className="flex items-center gap-2.5 px-1 py-0.5 type-caption text-on-surface-muted"
								>
									<span className="w-11 shrink-0">{session.time}</span>
									<Coffee aria-hidden="true" className="size-3.5" />
									<span>{session.label}</span>
									<span aria-hidden="true" className="h-px flex-1 bg-outline" />
								</li>
							) : (
								<li
									key={`${session.time}-${session.title}`}
									className="flex items-center gap-3 rounded-md border border-outline bg-background p-3"
								>
									<span className="w-11 shrink-0 type-caption text-on-surface-muted">
										{session.time}
									</span>
									<span
										aria-hidden="true"
										className={cn(
											"h-9 w-1 shrink-0 rounded-full",
											session.courseColor,
										)}
									/>
									<div className="min-w-0 flex-1">
										<p className="truncate text-sm font-semibold text-on-surface">
											{session.title}
										</p>
										<p className="type-caption text-on-surface-muted">
											{session.course}
										</p>
									</div>
									<span className="shrink-0 rounded-sm bg-surface-container-low px-2 py-1 type-caption text-on-surface-muted">
										{session.minutes} min
									</span>
								</li>
							),
						)}
					</ol>
				</div>

				<div className="flex items-center justify-between gap-4 border-t border-outline bg-surface-container-low px-5 py-4 sm:px-6">
					<div>
						<p className="type-caption text-on-surface-muted">
							Weekly progress
						</p>
						<p className="text-sm font-semibold text-on-surface">
							3 of 8 blocks complete
						</p>
					</div>
					<div className="flex items-center gap-2">
						<Sparkles aria-hidden="true" className="size-4 text-primary" />
						<div className="h-1.5 w-24 overflow-hidden rounded-full bg-outline">
							<div className="h-full w-[38%] rounded-full bg-primary" />
						</div>
					</div>
				</div>
			</div>

			<ul className="mt-4 flex flex-wrap gap-2">
				{summaryChips.map((chip) => (
					<li
						key={chip}
						className="rounded-md border border-outline bg-background px-3 py-1.5 type-caption text-on-surface-muted"
					>
						{chip}
					</li>
				))}
			</ul>
			<figcaption className="mt-3 type-caption text-on-surface-muted">
				Sample plan — illustrative data, not a live account.
			</figcaption>
		</figure>
	);
}
