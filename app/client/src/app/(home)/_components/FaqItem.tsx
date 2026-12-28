import { Plus } from "lucide-react";

type FaqItemProps = {
	question: string;
	answer: string;
};

export function FaqItem({ question, answer }: FaqItemProps) {
	return (
		<details className="group border-b border-outline py-5 sm:py-6">
			<summary className="flex cursor-pointer list-none items-start justify-between gap-6 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background [&::-webkit-details-marker]:hidden">
				<h3 className="type-headline-md text-on-surface">{question}</h3>
				<span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border border-outline text-on-surface-muted transition-colors duration-150 group-open:border-primary group-open:bg-primary group-open:text-on-primary">
					<Plus
						aria-hidden="true"
						className="size-3.5 transition-transform duration-150 ease-out group-open:rotate-45 motion-reduce:transition-none"
					/>
				</span>
			</summary>
			<p className="mt-3 max-w-[640px] pr-8 type-body-md text-on-surface-muted">
				{answer}
			</p>
		</details>
	);
}
