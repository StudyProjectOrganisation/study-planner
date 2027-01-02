import { Skeleton } from "@/components/ui/skeleton";

// Mirrors the loaded course detail layout (back link, header card with
// stat line and details list, then the topic list) so the layout does
// not jump when the data arrives.
export function CourseDetailSkeleton() {
	return (
		<div aria-hidden="true" className="space-y-5">
			<Skeleton className="h-9 w-36 rounded-md bg-muted motion-reduce:animate-none" />

			<article className="overflow-hidden rounded-3xl border border-outline bg-white shadow-[0_1px_3px_rgba(11,13,26,0.07)]">
				<Skeleton className="h-1.5 w-full rounded-none bg-muted motion-reduce:animate-none" />
				<div className="p-5 sm:p-6">
					<div className="flex min-w-0 items-center gap-4">
						<Skeleton className="size-16 shrink-0 rounded-2xl bg-muted motion-reduce:animate-none" />
						<div className="min-w-0 space-y-2">
							<Skeleton className="h-8 w-56 max-w-full rounded-md bg-muted motion-reduce:animate-none" />
							<Skeleton className="h-4 w-72 max-w-full rounded-md bg-muted motion-reduce:animate-none" />
						</div>
					</div>
					<div className="mt-5 divide-y divide-outline">
						{Array.from({ length: 3 }).map((_, index) => (
							<div
								// biome-ignore lint/suspicious/noArrayIndexKey: fixed skeleton placeholders have no stable identity
								key={index}
								className="flex items-baseline justify-between gap-4 py-2.5"
							>
								<Skeleton className="h-4 w-24 rounded-md bg-muted motion-reduce:animate-none" />
								<Skeleton
									className={`h-4 rounded-md bg-muted motion-reduce:animate-none ${index === 2 ? "w-32" : "w-28"}`}
								/>
							</div>
						))}
					</div>
				</div>
			</article>

			<article className="rounded-3xl border border-outline bg-white p-5 shadow-[0_1px_3px_rgba(11,13,26,0.07)] sm:p-6">
				<div className="space-y-2">
					<Skeleton className="h-6 w-32 rounded-md bg-muted motion-reduce:animate-none" />
					<Skeleton className="h-4 w-56 max-w-full rounded-md bg-muted motion-reduce:animate-none" />
				</div>
				<div className="mt-4 divide-y divide-outline">
					{Array.from({ length: 3 }).map((_, index) => (
						<div
							// biome-ignore lint/suspicious/noArrayIndexKey: fixed skeleton placeholders have no stable identity
							key={index}
							className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2 py-3.5"
						>
							<div className="min-w-0 flex-1 basis-48 space-y-2">
								<Skeleton
									className={`h-4 rounded-md bg-muted motion-reduce:animate-none ${index === 1 ? "w-28" : "w-40 max-w-full"}`}
								/>
								<Skeleton className="h-4 w-52 max-w-full rounded-md bg-muted motion-reduce:animate-none" />
							</div>
							<Skeleton className="h-6 w-24 shrink-0 rounded-md bg-muted motion-reduce:animate-none" />
						</div>
					))}
				</div>
			</article>
		</div>
	);
}
