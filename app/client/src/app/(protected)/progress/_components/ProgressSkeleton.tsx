import { Skeleton } from "@/components/ui/skeleton";

const panelClass =
	"rounded-3xl border border-outline bg-white p-5 shadow-[0_1px_3px_rgba(11,13,26,0.07)] sm:p-6";

// Mirrors the loaded progress layout (overall panel beside recently
// completed / overdue, then time by course and per-course progress) so
// the layout does not jump when the data arrives.
export function ProgressSkeleton() {
	return (
		<div aria-hidden="true" className="space-y-5">
			<div className="grid items-start gap-5 lg:grid-cols-12">
				<article className={`${panelClass} lg:col-span-7`}>
					<Skeleton className="h-6 w-20 rounded-md bg-muted motion-reduce:animate-none" />
					<div className="mt-3 flex items-baseline gap-2">
						<Skeleton className="h-10 w-20 rounded-md bg-muted motion-reduce:animate-none" />
						<Skeleton className="h-4 w-32 rounded-md bg-muted motion-reduce:animate-none" />
					</div>
					<Skeleton className="mt-3 h-2.5 w-full rounded-full bg-muted motion-reduce:animate-none" />

					<div className="mt-5 flex flex-col items-center gap-4 sm:flex-row sm:gap-6">
						<Skeleton className="aspect-square max-h-52 w-full max-w-56 shrink-0 rounded-full bg-muted motion-reduce:animate-none" />
						<ul className="w-full min-w-0 space-y-2">
							{Array.from({ length: 3 }).map((_, index) => (
								<li
									// biome-ignore lint/suspicious/noArrayIndexKey: fixed skeleton placeholders have no stable identity
									key={index}
									className="flex items-baseline justify-between gap-3"
								>
									<span className="flex min-w-0 items-center gap-2">
										<Skeleton className="size-2.5 shrink-0 rounded-[4px] bg-muted motion-reduce:animate-none" />
										<Skeleton className="h-4 w-24 rounded-md bg-muted motion-reduce:animate-none" />
									</span>
									<Skeleton className="h-4 w-8 shrink-0 rounded-md bg-muted motion-reduce:animate-none" />
								</li>
							))}
						</ul>
					</div>

					<dl className="mt-4 divide-y divide-outline">
						{Array.from({ length: 7 }).map((_, index) => (
							<div
								// biome-ignore lint/suspicious/noArrayIndexKey: fixed skeleton placeholders have no stable identity
								key={index}
								className="flex items-baseline justify-between gap-4 py-2.5"
							>
								<Skeleton
									className={`h-4 rounded-md bg-muted motion-reduce:animate-none ${index % 2 === 0 ? "w-40 max-w-[60%]" : "w-52 max-w-[70%]"}`}
								/>
								<Skeleton className="h-4 w-16 shrink-0 rounded-md bg-muted motion-reduce:animate-none" />
							</div>
						))}
					</dl>
					<Skeleton className="mt-3 h-4 w-72 max-w-full rounded-md bg-muted motion-reduce:animate-none" />
				</article>

				<div className="space-y-5 lg:col-span-5">
					{Array.from({ length: 2 }).map((_, panelIndex) => (
						<article
							// biome-ignore lint/suspicious/noArrayIndexKey: fixed skeleton placeholders have no stable identity
							key={panelIndex}
							className={panelClass}
						>
							<Skeleton className="h-6 w-40 rounded-md bg-muted motion-reduce:animate-none" />
							<div className="mt-2 divide-y divide-outline">
								{Array.from({ length: 2 }).map((_, rowIndex) => (
									<div
										// biome-ignore lint/suspicious/noArrayIndexKey: fixed skeleton placeholders have no stable identity
										key={rowIndex}
										className="py-3 first:pt-2 last:pb-0"
									>
										<Skeleton
											className={`h-4 rounded-md bg-muted motion-reduce:animate-none ${rowIndex === 0 ? "w-36" : "w-28"}`}
										/>
										<Skeleton className="mt-1 h-4 w-52 max-w-full rounded-md bg-muted motion-reduce:animate-none" />
									</div>
								))}
							</div>
						</article>
					))}
				</div>
			</div>

			<article className={panelClass}>
				<Skeleton className="h-6 w-32 rounded-md bg-muted motion-reduce:animate-none" />
				<Skeleton className="mt-2 h-4 w-80 max-w-full rounded-md bg-muted motion-reduce:animate-none" />
				<div className="mt-3 space-y-3">
					{Array.from({ length: 3 }).map((_, index) => (
						<div
							// biome-ignore lint/suspicious/noArrayIndexKey: fixed skeleton placeholders have no stable identity
							key={index}
							className="flex items-center gap-3"
						>
							<Skeleton className="h-4 w-24 shrink-0 rounded-md bg-muted motion-reduce:animate-none" />
							<div className="min-w-0 flex-1 space-y-1.5">
								<Skeleton
									className={`h-4 rounded-md bg-muted motion-reduce:animate-none ${index === 1 ? "w-3/4" : "w-full"}`}
								/>
								<Skeleton
									className={`h-4 rounded-md bg-muted motion-reduce:animate-none ${index === 0 ? "w-1/2" : "w-2/3"}`}
								/>
							</div>
							<Skeleton className="h-4 w-14 shrink-0 rounded-md bg-muted motion-reduce:animate-none" />
						</div>
					))}
				</div>
			</article>

			<article className={panelClass}>
				<div className="flex flex-wrap items-start justify-between gap-3">
					<div className="space-y-2">
						<Skeleton className="h-6 w-24 rounded-md bg-muted motion-reduce:animate-none" />
						<Skeleton className="h-4 w-40 rounded-md bg-muted motion-reduce:animate-none" />
					</div>
					<Skeleton className="h-9 w-36 rounded-md bg-muted motion-reduce:animate-none" />
				</div>
				<div className="mt-2 divide-y divide-outline">
					{Array.from({ length: 3 }).map((_, index) => (
						<div
							// biome-ignore lint/suspicious/noArrayIndexKey: fixed skeleton placeholders have no stable identity
							key={index}
							className="py-4 first:pt-3 last:pb-0"
						>
							<div className="flex flex-wrap items-baseline justify-between gap-2">
								<div className="flex min-w-0 items-center gap-2">
									<Skeleton className="size-2.5 shrink-0 rounded-[4px] bg-muted motion-reduce:animate-none" />
									<Skeleton className="h-5 w-36 rounded-md bg-muted motion-reduce:animate-none" />
								</div>
								<Skeleton className="h-4 w-10 shrink-0 rounded-md bg-muted motion-reduce:animate-none" />
							</div>
							<Skeleton className="mt-2.5 h-2.5 w-full rounded-full bg-muted motion-reduce:animate-none" />
							<Skeleton className="mt-2 h-4 w-64 max-w-full rounded-md bg-muted motion-reduce:animate-none" />
						</div>
					))}
				</div>
			</article>
		</div>
	);
}
