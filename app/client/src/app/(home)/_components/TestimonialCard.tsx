import { Star } from "lucide-react";
import { Avatar } from "./Avatar";

type TestimonialCardProps = {
	name: string;
	subtitle: string;
	rating: string;
	quote: string;
	tone?: number;
};

/** Centred testimonial card with avatar, star rating and quote. */
export function TestimonialCard({
	name,
	subtitle,
	rating,
	quote,
	tone = 0,
}: TestimonialCardProps) {
	return (
		<article className="flex flex-col items-center rounded-[24px] bg-white px-5 py-7 text-center shadow-[0_8px_30px_rgba(11,13,26,0.08)] sm:px-8 sm:py-9">
			<Avatar
				name={name}
				tone={tone}
				className="size-12 text-sm sm:size-14 sm:text-base"
			/>
			<h3 className="mt-4 text-base font-semibold text-on-surface">{name}</h3>
			<p className="mt-0.5 text-sm text-on-surface-muted">{subtitle}</p>
			<p className="mt-3 flex items-center gap-1">
				<span className="sr-only">Rated {rating} out of 5</span>
				<span aria-hidden="true" className="flex gap-0.5 text-accent-amber">
					{["1", "2", "3", "4", "5"].map((slot) => (
						<Star
							key={slot}
							className="size-3.5 fill-current"
							strokeWidth={0}
						/>
					))}
				</span>
				<span className="ml-1 text-xs font-medium text-on-surface-muted">
					{rating}
				</span>
			</p>
			<blockquote className="mt-4 max-w-[300px] text-sm leading-relaxed text-on-surface">
				&ldquo;{quote}&rdquo;
			</blockquote>
		</article>
	);
}
