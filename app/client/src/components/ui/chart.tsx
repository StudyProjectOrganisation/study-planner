"use client";

import { cn } from "cn";
import * as React from "react";
import * as RechartsPrimitive from "recharts";

export type ChartConfig = {
	[key in string]: {
		label?: React.ReactNode;
		icon?: React.ComponentType;
	} & (
		| { color?: string; theme?: never }
		| { color?: never; theme: { light?: string; dark?: string } }
	);
};

type ChartContextProps = {
	config: ChartConfig;
};

const ChartContext = React.createContext<ChartContextProps | null>(null);

function useChart() {
	const context = React.useContext(ChartContext);

	if (!context) {
		throw new Error("useChart must be used within a <ChartContainer />");
	}

	return context;
}

function ChartContainer({
	id,
	className,
	children,
	config,
	style,
	...props
}: React.ComponentProps<"div"> & {
	config: ChartConfig;
	children: React.ComponentProps<
		typeof RechartsPrimitive.ResponsiveContainer
	>["children"];
}) {
	const uniqueId = React.useId();
	const chartId = `chart-${id ?? uniqueId.replace(/:/g, "")}`;

	return (
		<ChartContext.Provider value={{ config }}>
			<div
				data-slot="chart"
				data-chart={chartId}
				className={cn(
					"flex aspect-video justify-center text-xs [&_.recharts-cartesian-axis-tick_text]:fill-muted-foreground [&_.recharts-cartesian-grid_line[stroke='#ccc']]:stroke-border/50 [&_.recharts-curve.recharts-tooltip-cursor]:stroke-border [&_.recharts-dot[stroke='#fff']]:stroke-transparent [&_.recharts-layer]:outline-none [&_.recharts-polar-grid_[stroke='#ccc']]:stroke-border [&_.recharts-radial-bar-background-sector]:fill-muted [&_.recharts-rectangle]:outline-none [&_.recharts-reference-line_[stroke='#ccc']]:stroke-border [&_.recharts-sector]:outline-none [&_.recharts-sector[stroke='#fff']]:stroke-transparent [&_.recharts-surface]:outline-none",
					className,
				)}
				style={
					{
						"--color-border": "var(--border)",
						...style,
					} as React.CSSProperties
				}
				{...props}
			>
				<ChartStyle id={chartId} config={config} />
				<RechartsPrimitive.ResponsiveContainer>
					{children}
				</RechartsPrimitive.ResponsiveContainer>
			</div>
		</ChartContext.Provider>
	);
}

const THEMES = { light: "", dark: ".dark" } as const;

export function ChartStyle({
	id,
	config,
}: {
	id: string;
	config: ChartConfig;
}) {
	const colorConfig = Object.entries(config).filter(
		([, itemConfig]) => itemConfig.theme || itemConfig.color,
	);

	if (!colorConfig.length) {
		return null;
	}

	return (
		<style
			// biome-ignore lint/security/noDangerouslySetInnerHtml: generated CSS from the static chart config, as in shadcn/ui
			dangerouslySetInnerHTML={{
				__html: Object.entries(THEMES)
					.map(
						([theme, prefix]) => `
${prefix} [data-chart=${id}] {
${colorConfig
	.map(([key, itemConfig]) => {
		const color =
			itemConfig.theme?.[theme as keyof typeof itemConfig.theme] ??
			itemConfig.color;
		return color ? `  --color-${key}: ${color};` : null;
	})
	.join("\n")}
}
`,
					)
					.join("\n"),
			}}
		/>
	);
}

const ChartTooltip = RechartsPrimitive.Tooltip;

function ChartTooltipContent({
	active,
	payload: rawPayload,
	label,
	className,
	hideLabel = false,
	hideIndicator = false,
	indicator = "dot",
	nameKey,
	labelKey,
	formatter,
}: {
	active?: boolean;
	payload?: ReadonlyArray<TooltipPayloadEntry>;
	label?: string | number;
	className?: string;
	hideLabel?: boolean;
	hideIndicator?: boolean;
	indicator?: "line" | "dot" | "dashed";
	nameKey?: string;
	labelKey?: string;
	formatter?: (
		value: number,
		name: string,
		item: TooltipPayloadEntry,
	) => React.ReactNode;
}) {
	const { config } = useChart();

	const payload = (rawPayload ?? []) as TooltipPayloadEntry[];

	const tooltipLabel = React.useMemo(() => {
		if (hideLabel || !payload.length) {
			return undefined;
		}

		if (label !== undefined && label !== null && label !== "") {
			return label;
		}

		const [item] = payload;
		const key = `${labelKey ?? item?.dataKey ?? "value"}`;
		const itemConfig = getPayloadConfigFromPayload(config, item, key);
		const value =
			!labelKey && typeof item?.name === "string"
				? item.name
				: itemConfig?.label;

		if (itemConfig?.icon) {
			return (
				<div className="flex items-center gap-1.5">
					<itemConfig.icon />
					{value}
				</div>
			);
		}
		return value;
	}, [labelKey, payload, hideLabel, config, label]);

	if (!active || !payload.length) {
		return null;
	}

	const nestLabel = payload.length === 1 && indicator !== "dot";

	return (
		<div
			className={cn(
				"grid min-w-32 items-start gap-1.5 rounded-lg border-border/50 bg-background px-2.5 py-1.5 text-xs shadow-xl",
				className,
			)}
		>
			{!nestLabel ? (
				<ChartTooltipLabel>{tooltipLabel}</ChartTooltipLabel>
			) : null}
			<div className="grid gap-1.5">
				{payload
					.filter((item) => item.type !== "none" && Number(item.value) > 0)
					.map((item, index) => {
						const key = `${nameKey ?? item.name ?? item.dataKey ?? "value"}`;
						const itemConfig = getPayloadConfigFromPayload(config, item, key);
						const indicatorColor =
							item.color ?? item.payload?.fill ?? item.payload?.color;

						return (
							<div
								key={`${item.dataKey ?? index}`}
								className={cn(
									"flex w-full flex-wrap items-stretch gap-2 [&>svg]:h-2.5 [&>svg]:w-2.5 [&>svg]:text-muted-foreground",
									indicator === "dot" && "items-center",
								)}
							>
								{itemConfig?.icon ? (
									<itemConfig.icon />
								) : hideIndicator ? null : (
									<div
										className={cn(
											"shrink-0 rounded-[2px]",
											indicator === "dot" && "h-2.5 w-2.5",
											indicator === "line" && "w-1",
											indicator === "dashed" &&
												"w-0 border-[1.5px] border-dashed bg-transparent",
										)}
										style={{
											backgroundColor: indicatorColor,
											borderColor: indicatorColor,
										}}
									/>
								)}
								<div
									className={cn(
										"flex flex-1 justify-between leading-none",
										nestLabel ? "items-end" : "items-center",
									)}
								>
									<div className="grid gap-1.5">
										{nestLabel ? (
											<ChartTooltipLabel>{tooltipLabel}</ChartTooltipLabel>
										) : null}
										<span className="text-muted-foreground">
											{itemConfig?.label ?? item.name}
										</span>
									</div>
									{item.value !== undefined && (
										<span className="font-medium text-foreground tabular-nums">
											{formatter
												? formatter(
														Number(item.value),
														String(itemConfig?.label ?? item.name ?? ""),
														item,
													)
												: Number(item.value).toLocaleString()}
										</span>
									)}
								</div>
							</div>
						);
					})}
			</div>
		</div>
	);
}

type TooltipPayloadEntry = {
	type?: string;
	color?: string;
	name?: string | number;
	value?: number | string | ReadonlyArray<number | string>;
	dataKey?: unknown;
	payload?: { fill?: string; color?: string; [key: string]: unknown };
};

function ChartTooltipLabel({ children }: { children: React.ReactNode }) {
	if (!children) {
		return null;
	}

	return <div className="font-medium">{children}</div>;
}

function ChartLegendContent({
	className,
	hideIcon = false,
	payload,
	verticalAlign = "bottom",
	nameKey,
}: React.ComponentProps<"div"> & {
	hideIcon?: boolean;
	nameKey?: string;
	payload?: Array<{
		value: string;
		type?: string;
		color?: string;
		dataKey?: unknown;
		payload?: { [key: string]: unknown };
	}>;
	verticalAlign?: "top" | "middle" | "bottom";
}) {
	const { config } = useChart();

	if (!payload?.length) {
		return null;
	}

	return (
		<div
			className={cn(
				"flex items-center justify-center gap-4",
				verticalAlign === "top" ? "pb-3" : "pt-3",
				className,
			)}
		>
			{payload
				.filter((item) => item.type !== "none")
				.map((item) => {
					const key = `${nameKey ?? item.dataKey ?? "value"}`;
					const itemConfig = getPayloadConfigFromPayload(config, item, key);

					return (
						<div
							key={item.value}
							className={cn(
								"flex items-center gap-1.5 [&>svg]:h-3 [&>svg]:w-3 [&>svg]:text-muted-foreground",
							)}
						>
							{itemConfig?.icon && !hideIcon ? (
								<itemConfig.icon />
							) : (
								<div
									className="h-2 w-2 shrink-0 rounded-[2px]"
									style={{
										backgroundColor: item.color,
									}}
								/>
							)}
							{itemConfig?.label}
						</div>
					);
				})}
		</div>
	);
}

const ChartLegend = RechartsPrimitive.Legend;

// Helper to extract item config from a payload.
function getPayloadConfigFromPayload(
	config: ChartConfig,
	payload: unknown,
	key: string,
) {
	if (typeof payload !== "object" || payload === null) {
		return undefined;
	}

	const payloadPayload =
		"payload" in payload &&
		typeof payload.payload === "object" &&
		payload.payload !== null
			? (payload.payload as Record<string, unknown>)
			: undefined;

	let configLabelKey: string = key;

	if (
		key in payload &&
		typeof (payload as Record<string, unknown>)[key] === "string"
	) {
		configLabelKey = key;
	} else if (
		payloadPayload &&
		key in payloadPayload &&
		typeof payloadPayload[key] === "string"
	) {
		configLabelKey = key;
	}

	return configLabelKey in config
		? (config[configLabelKey] as ChartConfig[string])
		: (config[key as keyof typeof config] as ChartConfig[string]);
}

export {
	ChartContainer,
	ChartLegend,
	ChartLegendContent,
	ChartTooltip,
	ChartTooltipContent,
};
