import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// jsdom has no IntersectionObserver (Framer's whileInView needs one);
// report every observed element as intersecting so reveals trigger in tests.
class MockIntersectionObserver {
	constructor(private callback: IntersectionObserverCallback) {}

	observe(target: Element) {
		this.callback(
			[
				{
					isIntersecting: true,
					intersectionRatio: 1,
					target,
				} as IntersectionObserverEntry,
			],
			this as unknown as IntersectionObserver,
		);
	}

	unobserve() {}
	disconnect() {}
	takeRecords() {
		return [];
	}
}

globalThis.IntersectionObserver =
	MockIntersectionObserver as unknown as typeof IntersectionObserver;

afterEach(() => {
	cleanup();
});
