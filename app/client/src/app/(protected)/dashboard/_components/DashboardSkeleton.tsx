import { Skeleton } from "@/components/ui/skeleton";

// Mirrors the loaded dashboard (WeekBoard full-width, then TopicClusters
// and BlockTimeline in a 7/5 split) so the layout does not jump when the
// week data arrives.
export function DashboardSkeleton() {
	return (
		<div aria-hidden="true" className="space-y-5">
			<article className="rounded-3xl border border-outline bg-white p-5 shadow-[0_1px_3px_rgba(11,13,26,0.07)] sm:p-6">
				<div className="flex flex-wrap items-start justify-between gap-3">
					<div className="space-y-2">
						<Skeleton className="h-6 w-44 rounded-md bg-muted motion-reduce:animate-none" />
						<Skeleton className="h-4 w-56 max-w-full rounded-md bg-muted motion-reduce:animate-none" />
					</div>
					<Skeleton className="h-7 w-24 shrink-0 rounded-md bg-muted motion-reduce:animate-none" />
				</div>
				<div className="mt-5 grid min-w-0 grid-cols-2 gap-3 sm:grid-cols-5">
					{Array.from({ length: 5 }).map((_, index) => (
						<div
							// biome-ignore lint/suspicious/noArrayIndexKey: fixed skeleton placeholders have no stable identity
							key={index}
							className="flex min-h-44 flex-col rounded-xl border border-outline bg-background p-3"
						>
							<div className="flex items-baseline justify-between gap-2">
								<Skeleton className="h-4 w-10 rounded-md bg-muted motion-reduce:animate-none" />
								<Skeleton className="h-3 w-4 rounded-md bg-muted motion-reduce:animate-none" />
							</div>
							<Skeleton className="mt-1.5 h-3 w-14 rounded-md bg-muted motion-reduce:animate-none" />
							<div className="mt-3 flex flex-1 flex-col gap-2">
								<Skeleton className="h-16 rounded-lg bg-muted motion-reduce:animate-none" />
								{index % 2 === 0 ? (
									<Skeleton className="h-16 rounded-lg bg-muted motion-reduce:animate-none" />
								) : null}
							</div>
						</div>
					))}
				</div>
			</article>

			<div className="grid gap-5 lg:grid-cols-12">
				<article className="rounded-3xl border border-outline bg-white p-5 shadow-[0_1px_3px_rgba(11,13,26,0.07)] sm:p-6 lg:col-span-7">
					<div className="space-y-2">
						<Skeleton className="h-6 w-52 max-w-full rounded-md bg-muted motion-reduce:animate-none" />
						<Skeleton className="h-4 w-64 max-w-full rounded-md bg-muted motion-reduce:animate-none" />
					</div>
					<div className="mt-5 space-y-4">
						{Array.from({ length: 3 }).map((_, index) => (
							<div
								// biome-ignore lint/suspicious/noArrayIndexKey: fixed skeleton placeholders have no stable identity
								key={index}
							>
								<div className="flex items-baseline justify-between gap-3">
									<div className="flex min-w-0 items-center gap-2">
										<Skeleton className="size-2.5 shrink-0 rounded-[4px] bg-muted motion-reduce:animate-none" />
										<Skeleton className="h-4 w-32 rounded-md bg-muted motion-reduce:animate-none" />
									</div>
									<Skeleton className="h-3 w-14 shrink-0 rounded-md bg-muted motion-reduce:animate-none" />
								</div>
								<div className="mt-2.5 flex flex-wrap gap-1.5">
									<Skeleton className="h-6 w-24 rounded-md bg-muted motion-reduce:animate-none" />
									<Skeleton className="h-6 w-20 rounded-md bg-muted motion-reduce:animate-none" />
									{index % 2 === 0 ? (
										<Skeleton className="h-6 w-28 rounded-md bg-muted motion-reduce:animate-none" />
									) : null}
								</div>
							</div>
						))}
					</div>
				</article>

				<article className="rounded-3xl border border-outline bg-white p-5 shadow-[0_1px_3px_rgba(11,13,26,0.07)] sm:p-6 lg:col-span-5">
					<div className="space-y-2">
						<Skeleton className="h-6 w-44 rounded-md bg-muted motion-reduce:animate-none" />
						<Skeleton className="h-4 w-56 max-w-full rounded-md bg-muted motion-reduce:animate-none" />
					</div>
					<div className="mt-5 flex items-stretch gap-1.5">
						<Skeleton className="h-12 min-w-0 flex-[3] rounded-lg bg-muted motion-reduce:animate-none" />
						<Skeleton className="h-12 min-w-12 flex-1 rounded-lg bg-muted motion-reduce:animate-none" />
						<Skeleton className="h-12 min-w-0 flex-[3] rounded-lg bg-muted motion-reduce:animate-none" />
					</div>
					<div className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
						<Skeleton className="h-3 w-20 rounded-md bg-muted motion-reduce:animate-none" />
						<Skeleton className="h-3 w-20 rounded-md bg-muted motion-reduce:animate-none" />
						<Skeleton className="h-3 w-20 rounded-md bg-muted motion-reduce:animate-none" />
					</div>
				</article>
			</div>
		</div>
	);
}
