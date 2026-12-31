import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useIsMobile } from "./use-mobile";

type ChangeListener = () => void;

function mockViewport(width: number) {
	let listener: ChangeListener | null = null;
	const removeEventListener = vi.fn(() => {
		listener = null;
	});

	Object.defineProperty(window, "innerWidth", {
		value: width,
		configurable: true,
		writable: true,
	});
	vi.stubGlobal(
		"matchMedia",
		vi.fn((query: string) => ({
			matches: width < 768,
			media: query,
			onchange: null,
			addEventListener: (_type: string, callback: ChangeListener) => {
				listener = callback;
			},
			removeEventListener,
			addListener: vi.fn(),
			removeListener: vi.fn(),
			dispatchEvent: vi.fn(() => false),
		})),
	);

	return {
		removeEventListener,
		resizeTo(nextWidth: number) {
			Object.defineProperty(window, "innerWidth", {
				value: nextWidth,
				configurable: true,
				writable: true,
			});
			act(() => {
				listener?.();
			});
		},
	};
}

describe("useIsMobile", () => {
	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it("is false on a desktop-width viewport", () => {
		mockViewport(1280);

		const { result } = renderHook(() => useIsMobile());

		expect(result.current).toBe(false);
	});

	it("is true below the 768px breakpoint and false at it", () => {
		mockViewport(767);
		const mobile = renderHook(() => useIsMobile());
		expect(mobile.result.current).toBe(true);
		mobile.unmount();

		mockViewport(768);
		const desktop = renderHook(() => useIsMobile());
		expect(desktop.result.current).toBe(false);
	});

	it("updates when the viewport crosses the breakpoint", () => {
		const viewport = mockViewport(1280);
		const { result } = renderHook(() => useIsMobile());

		expect(result.current).toBe(false);

		viewport.resizeTo(375);
		expect(result.current).toBe(true);

		viewport.resizeTo(1024);
		expect(result.current).toBe(false);
	});

	it("unsubscribes from media changes on unmount", () => {
		const viewport = mockViewport(1280);
		const { unmount } = renderHook(() => useIsMobile());

		unmount();

		expect(viewport.removeEventListener).toHaveBeenCalledWith(
			"change",
			expect.any(Function),
		);
	});
});
