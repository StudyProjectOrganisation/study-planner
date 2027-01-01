import Image from "next/image";

export function StudyImageSection() {
	return (
		<section className="relative hidden overflow-hidden lg:block">
			<Image
				src="/auth-abstract-art.jpg"
				alt=""
				fill
				priority
				sizes="(min-width: 1024px) 50vw, 0px"
				className="object-cover"
			/>
			<div
				aria-hidden="true"
				className="absolute inset-x-0 bottom-0 h-52 bg-gradient-to-t from-black/60 to-transparent"
			/>
			<p className="absolute bottom-8 left-8 max-w-md type-headline-md text-white">
				Turn any syllabus into a study plan that fits your week.
			</p>
		</section>
	);
}
