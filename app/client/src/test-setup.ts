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

// jsdom has no ResizeObserver (Recharts' ResponsiveContainer needs one);
// report a fixed 800x400 size so charts render at a determinate size.
class MockResizeObserver {
	constructor(private callback: ResizeObserverCallback) {}

	observe(target: Element) {
		this.callback(
			[
				{
					target,
					contentRect: {
						x: 0,
						y: 0,
						width: 800,
						height: 400,
						top: 0,
						left: 0,
						bottom: 400,
						right: 800,
						toJSON: () => ({}),
					},
					borderBoxSize: [
						{ inlineSize: 800, blockSize: 400 },
					] as unknown as ResizeObserverSize[],
					contentBoxSize: [
						{ inlineSize: 800, blockSize: 400 },
					] as unknown as ResizeObserverSize[],
					devicePixelContentBoxSize: [
						{ inlineSize: 800, blockSize: 400 },
					] as unknown as ResizeObserverSize[],
				} as ResizeObserverEntry,
			],
			this as unknown as ResizeObserver,
		);
	}

	unobserve() {}
	disconnect() {}
}

globalThis.ResizeObserver =
	MockResizeObserver as unknown as typeof ResizeObserver;

// jsdom has no layout engine, so every element reports 0x0; Recharts reads
// these to size its SVG. Give containers a non-zero box.
Object.defineProperties(HTMLElement.prototype, {
	clientWidth: {
		get() {
			return 800;
		},
		configurable: true,
	},
	clientHeight: {
		get() {
			return 400;
		},
		configurable: true,
	},
	offsetWidth: {
		get() {
			return 800;
		},
		configurable: true,
	},
	offsetHeight: {
		get() {
			return 400;
		},
		configurable: true,
	},
});

afterEach(() => {
	cleanup();
});
