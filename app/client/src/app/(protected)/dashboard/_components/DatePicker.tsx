import { CalendarDays } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/ui/popover";
import { formatDateLabel, parseDateKey, toLocalDateKey } from "./date";

export function DatePicker({
	value,
	onChange,
}: {
	/** Selected date as a local `YYYY-MM-DD` key; undefined shows the current week. */
	value?: string;
	onChange: (dateKey: string) => void;
}) {
	const [open, setOpen] = useState(false);
	const selected = value ? parseDateKey(value) : undefined;

	return (
		<Popover open={open} onOpenChange={setOpen}>
			<PopoverTrigger
				render={
					<Button
						type="button"
						variant="outline"
						size="sm"
						className="rounded-md"
					/>
				}
			>
				<CalendarDays aria-hidden="true" className="size-4" />
				{value ? formatDateLabel(value) : "Jump to date"}
			</PopoverTrigger>
			<PopoverContent side="bottom" align="end" className="w-auto p-0">
				<Calendar
					mode="single"
					selected={selected}
					defaultMonth={selected ?? new Date()}
					onSelect={(day) => {
						if (!day) {
							return;
						}
						onChange(toLocalDateKey(day));
						setOpen(false);
					}}
				/>
			</PopoverContent>
		</Popover>
	);
}
