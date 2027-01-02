import { act, renderHook } from "@testing-library/react";
import { useForm } from "react-hook-form";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { usePersistentForm, usePersistentRHFForm } from "./use-persistent-form";

const KEY = "test-form-draft";

type Draft = {
	title: string;
	priority: string;
};

const initialValues: Draft = { title: "", priority: "MEDIUM" };

function readStoredDraft() {
	const raw = window.localStorage.getItem(KEY);
	return raw === null ? null : (JSON.parse(raw) as Record<string, unknown>);
}

describe("usePersistentForm", () => {
	beforeEach(() => {
		window.localStorage.clear();
	});

	afterEach(() => {
		window.localStorage.clear();
		vi.restoreAllMocks();
	});

	it("returns the initial values when nothing is stored", () => {
		const { result } = renderHook(() =>
			usePersistentForm<Draft>(KEY, initialValues),
		);

		expect(result.current[0]).toEqual(initialValues);
		expect(window.localStorage.getItem(KEY)).toBeNull();
	});

	it("persists changes to localStorage", () => {
		const { result } = renderHook(() =>
			usePersistentForm<Draft>(KEY, initialValues),
		);

		act(() => {
			result.current[1]({ title: "Eigenvalues", priority: "HIGH" });
		});

		expect(result.current[0]).toEqual({
			title: "Eigenvalues",
			priority: "HIGH",
		});
		expect(readStoredDraft()).toEqual({
			title: "Eigenvalues",
			priority: "HIGH",
		});
	});

	it("supports updater functions like useState", () => {
		const { result } = renderHook(() =>
			usePersistentForm<Draft>(KEY, initialValues),
		);

		act(() => {
			result.current[1]((current) => ({ ...current, title: "Deferred" }));
		});

		expect(result.current[0].title).toBe("Deferred");
		expect(readStoredDraft()).toEqual({
			title: "Deferred",
			priority: "MEDIUM",
		});
	});

	it("restores the draft after a remount (refresh / navigation away)", () => {
		const first = renderHook(() =>
			usePersistentForm<Draft>(KEY, initialValues),
		);
		act(() => {
			first.result.current[1]({ title: "Half typed", priority: "LOW" });
		});
		first.unmount();

		const second = renderHook(() =>
			usePersistentForm<Draft>(KEY, initialValues),
		);

		expect(second.result.current[0]).toEqual({
			title: "Half typed",
			priority: "LOW",
		});
	});

	it("merges a saved draft over newer initial values and drops stale fields", () => {
		window.localStorage.setItem(
			KEY,
			JSON.stringify({ title: "Saved", staleField: "gone" }),
		);

		const { result } = renderHook(() =>
			usePersistentForm<Draft>(KEY, initialValues),
		);

		expect(result.current[0]).toEqual({ title: "Saved", priority: "MEDIUM" });
	});

	it("clearDraft removes the stored draft and resets to initial values", () => {
		const { result } = renderHook(() =>
			usePersistentForm<Draft>(KEY, initialValues),
		);

		act(() => {
			result.current[1]({ title: "Discard me", priority: "HIGH" });
		});
		expect(readStoredDraft()).not.toBeNull();

		act(() => {
			result.current[2]();
		});

		expect(result.current[0]).toEqual(initialValues);
		expect(window.localStorage.getItem(KEY)).toBeNull();
	});

	it("removes the draft when values return to the initial ones", () => {
		const { result } = renderHook(() =>
			usePersistentForm<Draft>(KEY, initialValues),
		);

		act(() => {
			result.current[1]({ title: "Typed", priority: "MEDIUM" });
		});
		expect(readStoredDraft()).not.toBeNull();

		act(() => {
			result.current[1](initialValues);
		});

		expect(window.localStorage.getItem(KEY)).toBeNull();
	});

	it("falls back to initial values when the stored draft is corrupted", () => {
		window.localStorage.setItem(KEY, "{not json");

		const { result } = renderHook(() =>
			usePersistentForm<Draft>(KEY, initialValues),
		);

		expect(result.current[0]).toEqual(initialValues);
	});

	it("keeps working in memory when storage throws", () => {
		vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
			throw new Error("quota exceeded");
		});

		const { result } = renderHook(() =>
			usePersistentForm<Draft>(KEY, initialValues),
		);

		expect(() => {
			act(() => {
				result.current[1]({ title: "Still typing", priority: "HIGH" });
			});
		}).not.toThrow();
		expect(result.current[0].title).toBe("Still typing");
	});
});

function useTestForm(exclude?: string[]) {
	const form = useForm({ defaultValues: { email: "", password: "" } });
	const { clearDraft } = usePersistentRHFForm(form, KEY, { exclude });
	return { form, clearDraft };
}

describe("usePersistentRHFForm", () => {
	beforeEach(() => {
		window.localStorage.clear();
	});

	afterEach(() => {
		window.localStorage.clear();
	});

	it("restores saved values into the form on mount", () => {
		window.localStorage.setItem(KEY, JSON.stringify({ email: "a@b.example" }));

		const { result } = renderHook(() => useTestForm(["password"]));

		expect(result.current.form.getValues()).toEqual({
			email: "a@b.example",
			password: "",
		});
	});

	it("saves changes but never excluded fields such as passwords", () => {
		const { result } = renderHook(() => useTestForm(["password"]));

		act(() => {
			result.current.form.setValue("email", "me@example.com");
			result.current.form.setValue("password", "super-secret");
		});

		const raw = window.localStorage.getItem(KEY);
		expect(raw).not.toBeNull();
		expect(raw).not.toContain("super-secret");
		expect(readStoredDraft()).toEqual({ email: "me@example.com" });
	});

	it("clearDraft removes the stored draft", () => {
		window.localStorage.setItem(KEY, JSON.stringify({ email: "a@b.example" }));

		const { result } = renderHook(() => useTestForm(["password"]));

		act(() => {
			result.current.clearDraft();
		});

		expect(window.localStorage.getItem(KEY)).toBeNull();
	});
});
