import * as React from "react";
import type { FieldValues, UseFormReturn } from "react-hook-form";

/**
 * Draft persistence for forms.
 *
 * Values are saved to `localStorage` on every change and restored on mount,
 * so an accidental refresh or navigating away and back does not lose typed
 * input. Call `clearDraft()` (or reset the values to the initial ones) on
 * successful submit so the draft is not resurrected later.
 *
 * Reads/writes only happen in effects and event handlers, i.e. on the
 * client only — never require a `"use client"` directive in this file,
 * the boundary belongs to the consuming component.
 */

function readDraft(key: string): Record<string, unknown> | null {
	try {
		const raw = window.localStorage.getItem(key);
		if (raw === null) return null;
		const parsed: unknown = JSON.parse(raw);
		if (
			parsed === null ||
			typeof parsed !== "object" ||
			Array.isArray(parsed)
		) {
			return null;
		}
		return parsed as Record<string, unknown>;
	} catch {
		return null;
	}
}

function writeDraft(key: string, value: Record<string, unknown>) {
	try {
		window.localStorage.setItem(key, JSON.stringify(value));
	} catch {
		// Storage full or unavailable (private mode): the draft simply
		// will not persist, the form keeps working in memory.
		return;
	}
}

function removeDraft(key: string) {
	try {
		window.localStorage.removeItem(key);
	} catch {
		return;
	}
}

/**
 * `useState` drop-in for a whole form's values, persisted under `key`.
 *
 * Restoring is deferred to a mount effect (instead of a lazy `useState`
 * initializer reading `localStorage`) so the first client render matches
 * the server render and React reports no hydration mismatch. A saved
 * draft is merged over `initialValues`: new fields fall back to their
 * initial value and fields removed from `initialValues` are dropped.
 *
 * Values equal to `initialValues` remove the draft instead of storing an
 * empty one, which also makes `clearDraft()` stick.
 */
export function usePersistentForm<T extends Record<string, unknown>>(
	key: string,
	initialValues: T,
): [T, React.Dispatch<React.SetStateAction<T>>, () => void] {
	const [values, setValues] = React.useState<T>(initialValues);
	const [hydrated, setHydrated] = React.useState(false);
	const initialRef = React.useRef(initialValues);
	const initialJsonRef = React.useRef(JSON.stringify(initialValues));

	React.useEffect(() => {
		const saved = readDraft(key);
		if (saved !== null) {
			const restored: Record<string, unknown> = { ...initialRef.current };
			for (const field of Object.keys(initialRef.current)) {
				if (field in saved) {
					restored[field] = saved[field];
				}
			}
			setValues(restored as T);
		}
		setHydrated(true);
	}, [key]);

	React.useEffect(() => {
		if (!hydrated) return;
		if (JSON.stringify(values) === initialJsonRef.current) {
			removeDraft(key);
		} else {
			writeDraft(key, values);
		}
	}, [hydrated, key, values]);

	const clearDraft = React.useCallback(() => {
		removeDraft(key);
		setValues(initialRef.current);
	}, [key]);

	return [values, setValues, clearDraft];
}

export interface PersistentRHFFormOptions {
	/**
	 * Field names that are never written to storage. Always exclude
	 * secrets such as passwords — `localStorage` is readable by any
	 * script on the origin.
	 */
	exclude?: readonly string[];
}

/**
 * Same draft persistence for React Hook Form: restores the saved values
 * over the form's defaults on mount, then saves every change (minus
 * `exclude`d fields). Call the returned `clearDraft()` on successful
 * submit.
 */
export function usePersistentRHFForm<TFieldValues extends FieldValues>(
	form: UseFormReturn<TFieldValues>,
	key: string,
	options?: PersistentRHFFormOptions,
): { clearDraft: () => void } {
	const formRef = React.useRef(form);
	const excludeRef = React.useRef(options?.exclude ?? []);

	const clearDraft = React.useCallback(() => {
		removeDraft(key);
	}, [key]);

	React.useEffect(() => {
		const saved = readDraft(key);
		if (saved !== null) {
			formRef.current.reset({
				...formRef.current.getValues(),
				...saved,
			} as TFieldValues);
		}
		const subscription = formRef.current.watch((values) => {
			const draft: Record<string, unknown> = {};
			for (const [name, value] of Object.entries(values)) {
				if (!excludeRef.current.includes(name)) {
					draft[name] = value;
				}
			}
			writeDraft(key, draft);
		});
		return () => subscription.unsubscribe();
	}, [key]);

	return { clearDraft };
}
