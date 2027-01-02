import { Skeleton } from "@/components/ui/skeleton";

// Mirrors the loaded courses layout (course list panel beside the
// add-course form) so the layout does not jump when the data arrives.
export function CoursesSkeleton() {
	return (
		<div aria-hidden="true" className="grid items-start gap-5 lg:grid-cols-12">
			<article className="rounded-3xl border border-outline bg-white p-5 shadow-[0_1px_3px_rgba(11,13,26,0.07)] sm:p-6 lg:col-span-7">
				<div className="flex flex-wrap items-start justify-between gap-3">
					<div className="space-y-2">
						<Skeleton className="h-6 w-32 rounded-md bg-muted motion-reduce:animate-none" />
						<Skeleton className="h-4 w-24 rounded-md bg-muted motion-reduce:animate-none" />
					</div>
					<Skeleton className="h-10 w-full rounded-md bg-muted motion-reduce:animate-none sm:w-56" />
				</div>

				<div className="mt-2 divide-y divide-outline">
					{Array.from({ length: 3 }).map((_, index) => (
						<div
							// biome-ignore lint/suspicious/noArrayIndexKey: fixed skeleton placeholders have no stable identity
							key={index}
							className="flex min-w-0 items-center gap-3.5 py-4 first:pt-3 last:pb-0"
						>
							<Skeleton className="size-11 shrink-0 rounded-xl bg-muted motion-reduce:animate-none" />
							<div className="min-w-0 flex-1 space-y-2">
								<Skeleton
									className={`h-4 rounded-md bg-muted motion-reduce:animate-none ${index === 1 ? "w-28" : "w-40 max-w-full"}`}
								/>
								<Skeleton className="h-4 w-32 rounded-md bg-muted motion-reduce:animate-none" />
							</div>
							<div className="shrink-0 space-y-2">
								<Skeleton className="ml-auto h-4 w-16 rounded-md bg-muted motion-reduce:animate-none" />
								<Skeleton className="ml-auto h-4 w-20 rounded-md bg-muted motion-reduce:animate-none" />
							</div>
						</div>
					))}
				</div>
			</article>

			<article className="rounded-3xl border border-outline bg-white p-5 shadow-[0_1px_3px_rgba(11,13,26,0.07)] sm:p-6 lg:col-span-5 lg:sticky lg:top-5">
				<div className="space-y-2">
					<Skeleton className="h-6 w-36 rounded-md bg-muted motion-reduce:animate-none" />
					<Skeleton className="h-4 w-56 max-w-full rounded-md bg-muted motion-reduce:animate-none" />
				</div>
				<div className="mt-5 space-y-5">
					<div className="space-y-2">
						<Skeleton className="h-4 w-24 rounded-md bg-muted motion-reduce:animate-none" />
						<Skeleton className="h-10 w-full rounded-md bg-muted motion-reduce:animate-none" />
					</div>
					<div className="space-y-2.5">
						<Skeleton className="h-4 w-20 rounded-md bg-muted motion-reduce:animate-none" />
						<div className="flex flex-wrap gap-2.5">
							{Array.from({ length: 6 }).map((_, index) => (
								<Skeleton
									// biome-ignore lint/suspicious/noArrayIndexKey: fixed skeleton placeholders have no stable identity
									key={index}
									className="size-10 rounded-lg bg-muted motion-reduce:animate-none"
								/>
							))}
						</div>
					</div>
					<Skeleton className="h-10 w-full rounded-md bg-muted motion-reduce:animate-none" />
				</div>
			</article>
		</div>
	);
}
