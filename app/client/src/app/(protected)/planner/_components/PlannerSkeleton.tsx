import { Skeleton } from "@/components/ui/skeleton";

// Mirrors the loaded planner layout (conversation panel beside the
// message form) so the page does not jump when the assistant status arrives.
export function PlannerSkeleton() {
	return (
		<div aria-hidden="true" className="grid items-start gap-5 lg:grid-cols-12">
			<article className="rounded-3xl border border-outline bg-white p-5 shadow-[0_1px_3px_rgba(11,13,26,0.07)] sm:p-6 lg:col-span-7">
				<div className="space-y-2">
					<Skeleton className="h-6 w-40 rounded-md bg-muted motion-reduce:animate-none" />
					<Skeleton className="h-4 w-64 max-w-full rounded-md bg-muted motion-reduce:animate-none" />
				</div>
				<div className="mt-5 space-y-3">
					<div className="flex justify-end">
						<Skeleton className="h-12 w-56 max-w-full rounded-xl bg-muted motion-reduce:animate-none" />
					</div>
					<Skeleton className="h-4 w-3/4 rounded-md bg-muted motion-reduce:animate-none" />
					<Skeleton className="h-4 w-1/2 rounded-md bg-muted motion-reduce:animate-none" />
				</div>
			</article>

			<article className="rounded-3xl border border-outline bg-white p-5 shadow-[0_1px_3px_rgba(11,13,26,0.07)] sm:p-6 lg:col-span-5 lg:sticky lg:top-5">
				<div className="space-y-2">
					<Skeleton className="h-6 w-36 rounded-md bg-muted motion-reduce:animate-none" />
					<Skeleton className="h-4 w-56 max-w-full rounded-md bg-muted motion-reduce:animate-none" />
				</div>
				<div className="mt-5 space-y-4">
					<div className="flex flex-wrap gap-2">
						<Skeleton className="h-8 w-24 rounded-md bg-muted motion-reduce:animate-none" />
						<Skeleton className="h-8 w-24 rounded-md bg-muted motion-reduce:animate-none" />
						<Skeleton className="h-8 w-16 rounded-md bg-muted motion-reduce:animate-none" />
					</div>
					<Skeleton className="h-24 w-full rounded-md bg-muted motion-reduce:animate-none" />
					<Skeleton className="h-10 w-full rounded-md bg-muted motion-reduce:animate-none" />
				</div>
			</article>
		</div>
	);
}
