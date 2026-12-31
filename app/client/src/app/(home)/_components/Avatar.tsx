import { cn } from "@/lib/cn";

const tones = [
	"bg-[linear-gradient(135deg,var(--primary),var(--accent-purple))]",
	"bg-[linear-gradient(135deg,var(--highlight-teal),var(--primary))]",
	"bg-[linear-gradient(135deg,var(--highlight-orange),var(--accent-amber))]",
	"bg-[linear-gradient(135deg,var(--accent-violet),var(--highlight-orange))]",
	"bg-[linear-gradient(135deg,var(--highlight-teal),var(--highlight-yellow))]",
] as const;

type AvatarProps = {
	name: string;
	tone?: number;
	className?: string;
};

/** Initials avatar — deterministic stand-in for student photos. */
export function Avatar({ name, tone = 0, className }: AvatarProps) {
	const initials = name
		.split(" ")
		.map((part) => part[0])
		.filter(Boolean)
		.slice(0, 2)
		.join("")
		.toUpperCase();

	return (
		<span
			aria-hidden="true"
			className={cn(
				"inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white ring-2 ring-white",
				tones[tone % tones.length],
				className ?? "size-10 text-sm",
			)}
		>
			{initials}
		</span>
	);
}
