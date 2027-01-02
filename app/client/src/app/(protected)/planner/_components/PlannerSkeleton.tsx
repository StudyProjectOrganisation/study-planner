import { Skeleton } from "@/components/ui/skeleton";

// Mirrors the loaded chat shell (centered thread column with the composer
// docked at the bottom) so the page does not jump when status arrives.
export function PlannerSkeleton() {
	return (
		<div aria-hidden="true" className="flex min-h-0 flex-1 flex-col">
			<div className="flex items-center justify-between gap-3 py-4">
				<div className="flex items-center gap-3">
					<Skeleton className="size-9 shrink-0 rounded-xl bg-muted motion-reduce:animate-none" />
					<div className="space-y-1.5">
						<Skeleton className="h-5 w-24 rounded-md bg-muted motion-reduce:animate-none" />
						<Skeleton className="h-3.5 w-40 max-w-full rounded-md bg-muted motion-reduce:animate-none" />
					</div>
				</div>
				<Skeleton className="h-6 w-24 shrink-0 rounded-full bg-muted motion-reduce:animate-none" />
			</div>

			<div className="mx-auto w-full max-w-3xl flex-1 space-y-8 py-8">
				<div className="flex justify-end">
					<Skeleton className="h-14 w-64 max-w-full rounded-2xl bg-muted motion-reduce:animate-none" />
				</div>
				<div className="flex gap-3">
					<Skeleton className="size-8 shrink-0 rounded-full bg-muted motion-reduce:animate-none" />
					<div className="min-w-0 flex-1 space-y-2.5 pt-1">
						<Skeleton className="h-4 w-24 rounded-md bg-muted motion-reduce:animate-none" />
						<Skeleton className="h-4 w-3/4 rounded-md bg-muted motion-reduce:animate-none" />
						<Skeleton className="h-4 w-1/2 rounded-md bg-muted motion-reduce:animate-none" />
					</div>
				</div>
			</div>

			<div className="pb-4">
				<div className="mx-auto w-full max-w-3xl">
					<Skeleton className="h-32 w-full rounded-3xl bg-muted motion-reduce:animate-none" />
				</div>
			</div>
		</div>
	);
}
