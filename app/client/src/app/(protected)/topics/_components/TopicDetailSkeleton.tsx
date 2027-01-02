import { Skeleton } from "@/components/ui/skeleton";

// Mirrors the loaded topic detail layout (back link, title card, details
// list and course panel) so the layout does not jump when data arrives.
export function TopicDetailSkeleton() {
	return (
		<div aria-hidden="true" className="space-y-5">
			<Skeleton className="h-9 w-32 rounded-lg bg-muted motion-reduce:animate-none" />

			<article className="rounded-3xl border border-outline bg-white p-5 shadow-[0_1px_3px_rgba(11,13,26,0.07)] sm:p-6">
				<div className="flex flex-wrap items-start justify-between gap-3">
					<div className="min-w-0 space-y-2">
						<Skeleton className="h-8 w-64 max-w-full rounded-md bg-muted motion-reduce:animate-none" />
						<Skeleton className="h-4 w-48 rounded-md bg-muted motion-reduce:animate-none" />
					</div>
					<Skeleton className="h-10 w-36 shrink-0 rounded-lg bg-muted motion-reduce:animate-none" />
				</div>
				<div className="mt-5 space-y-2">
					<Skeleton className="h-4 w-full rounded-md bg-muted motion-reduce:animate-none" />
					<Skeleton className="h-4 w-2/3 rounded-md bg-muted motion-reduce:animate-none" />
				</div>
				<div className="mt-5 divide-y divide-outline">
					{Array.from({ length: 5 }).map((_, index) => (
						<div
							// biome-ignore lint/suspicious/noArrayIndexKey: fixed skeleton placeholders have no stable identity
							key={index}
							className="flex items-baseline justify-between gap-4 py-2.5"
						>
							<Skeleton className="h-4 w-24 rounded-md bg-muted motion-reduce:animate-none" />
							<Skeleton
								className={`h-4 rounded-md bg-muted motion-reduce:animate-none ${index === 4 ? "w-40" : "w-28"}`}
							/>
						</div>
					))}
				</div>
			</article>

			<article className="rounded-3xl border border-outline bg-white p-5 shadow-[0_1px_3px_rgba(11,13,26,0.07)] sm:p-6">
				<div className="flex min-w-0 items-center gap-3.5">
					<Skeleton className="size-12 shrink-0 rounded-2xl bg-muted motion-reduce:animate-none" />
					<div className="min-w-0 flex-1 space-y-2">
						<Skeleton className="h-5 w-40 max-w-full rounded-md bg-muted motion-reduce:animate-none" />
						<Skeleton className="h-4 w-28 rounded-md bg-muted motion-reduce:animate-none" />
					</div>
				</div>
			</article>
		</div>
	);
}
