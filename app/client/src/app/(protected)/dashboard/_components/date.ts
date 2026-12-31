/** Local `YYYY-MM-DD` key for a Date (no UTC shift). */
export function toLocalDateKey(date: Date): string {
	const month = String(date.getMonth() + 1).padStart(2, "0");
	const day = String(date.getDate()).padStart(2, "0");
	return `${date.getFullYear()}-${month}-${day}`;
}

/** Parse a `YYYY-MM-DD` key as local midnight, matching DayPicker dates. */
export function parseDateKey(key: string): Date {
	const [year, month, day] = key.split("-").map(Number);
	return new Date(year, (month ?? 1) - 1, day ?? 1);
}

const dateLabelFormatter = new Intl.DateTimeFormat("en", {
	weekday: "short",
	month: "short",
	day: "numeric",
	year: "numeric",
});

export function formatDateLabel(key: string): string {
	return dateLabelFormatter.format(parseDateKey(key));
}
