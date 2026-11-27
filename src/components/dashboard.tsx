import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { ArrowRightIcon, TrayIcon } from "@phosphor-icons/react";
import { cn } from "cn";
import type * as React from "react";

import { Button, buttonVariants } from "@/components/button";
import {
	Card,
	CardAction,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/card";
import {
	Bar,
	BarChart,
	CartesianGrid,
	Cell,
	type ChartConfig,
	ChartContainer,
	ChartTooltip,
	ChartTooltipContent,
	Label,
	LabelList,
	Pie,
	PieChart,
	XAxis,
	YAxis,
} from "@/components/chart";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyMedia,
} from "@/components/empty";
import { Skeleton } from "@/components/skeleton";

/** A tile's data state, independent of how the data is fetched. */
type DashboardResource<T> =
	| { state: "idle" }
	| { state: "loading" }
	| { state: "error"; message: string }
	| { state: "ready"; data: T };

/** An optional heading over a responsive grid of tiles. */
function DashboardSection({
	title,
	columns = 3,
	className,
	children,
}: {
	title?: React.ReactNode;
	columns?: 2 | 3;
	className?: string;
	children: React.ReactNode;
}) {
	return (
		<section
			data-slot="dashboard-section"
			className={cn("fui:flex fui:flex-col fui:gap-3", className)}
		>
			{title ? (
				<h2 className="fui:font-heading fui:text-base fui:font-medium">
					{title}
				</h2>
			) : null}
			<div
				className={cn(
					"fui:grid fui:gap-4 fui:md:grid-cols-2",
					columns === 3 && "fui:xl:grid-cols-3",
				)}
			>
				{children}
			</div>
		</section>
	);
}

/**
 * A card that renders whichever state `resource` is in, so one failing source
 * does not blank the whole dashboard. The body has a fixed `height` so the
 * grid does not reflow as data arrives.
 *
 * `skeleton` is the loading shape: `"bars"` (the default) or `"donut"`, after
 * the chart that will replace it, or any node. `onRetry` puts a "Try again"
 * button under an error; `emptyAction` (a link to where the data comes from)
 * goes under the empty message.
 */
function DashboardTile<T>({
	title,
	description,
	action,
	resource,
	isEmpty,
	emptyMessage = "Nothing to show.",
	emptyAction,
	idle,
	skeleton = "bars",
	onRetry,
	retryLabel = "Try again",
	height = 220,
	className,
	children,
}: {
	title: React.ReactNode;
	description?: React.ReactNode;
	action?: React.ReactNode;
	resource: DashboardResource<T>;
	isEmpty?: (data: T) => boolean;
	emptyMessage?: React.ReactNode;
	emptyAction?: React.ReactNode;
	idle?: React.ReactNode;
	skeleton?: "bars" | "donut" | React.ReactNode;
	onRetry?: () => void;
	retryLabel?: React.ReactNode;
	height?: number | string;
	className?: string;
	children: (data: T) => React.ReactNode;
}) {
	return (
		<Card data-slot="dashboard-tile" className={className}>
			<CardHeader>
				{/* The card's own title: heading face, base size, bold. Was
				    `text-sm font-medium`, with the description at `text-xs`. */}
				<CardTitle>{title}</CardTitle>
				{description ? (
					<CardDescription className="fui:text-sm">
						{description}
					</CardDescription>
				) : null}
				{action ? <CardAction>{action}</CardAction> : null}
			</CardHeader>
			<CardContent>
				<div className="fui:w-full" style={{ height }}>
					<DashboardTileBody
						resource={resource}
						isEmpty={isEmpty}
						emptyMessage={emptyMessage}
						emptyAction={emptyAction}
						idle={idle}
						skeleton={skeleton}
						onRetry={onRetry}
						retryLabel={retryLabel}
					>
						{children}
					</DashboardTileBody>
				</div>
			</CardContent>
		</Card>
	);
}

function DashboardTileBody<T>({
	resource,
	isEmpty,
	emptyMessage,
	emptyAction,
	idle,
	skeleton,
	onRetry,
	retryLabel,
	children,
}: {
	resource: DashboardResource<T>;
	isEmpty?: (data: T) => boolean;
	emptyMessage: React.ReactNode;
	emptyAction?: React.ReactNode;
	idle?: React.ReactNode;
	skeleton: "bars" | "donut" | React.ReactNode;
	onRetry?: () => void;
	retryLabel: React.ReactNode;
	children: (data: T) => React.ReactNode;
}) {
	switch (resource.state) {
		case "idle":
			return <TileMessage>{idle}</TileMessage>;
		case "loading":
			// Shaped like the chart that replaces it, so the tile does not jump.
			// Was one grey block filling the body.
			return skeleton === "bars" || skeleton === "donut" ? (
				<DashboardTileSkeleton shape={skeleton as "bars" | "donut"} />
			) : (
				skeleton
			);
		case "error":
			return (
				<TileMessage>
					<span className="fui:text-destructive">{resource.message}</span>
					{onRetry ? (
						<Button variant="outline" size="sm" onClick={onRetry}>
							{retryLabel}
						</Button>
					) : null}
				</TileMessage>
			);
		case "ready":
			return isEmpty?.(resource.data) ? (
				// The library's empty state, sized for a tile. Was the message
				// alone, centred.
				<Empty className="fui:h-full fui:gap-3 fui:p-0">
					<EmptyMedia
						variant="icon"
						className="fui:mb-0 fui:size-8 fui:text-muted-foreground fui:[&_svg:not([class*=size-])]:size-4"
					>
						<TrayIcon />
					</EmptyMedia>
					<EmptyDescription>{emptyMessage}</EmptyDescription>
					{emptyAction ? <EmptyContent>{emptyAction}</EmptyContent> : null}
				</Empty>
			) : (
				children(resource.data)
			);
	}
}

function TileMessage({ children }: { children: React.ReactNode }) {
	return (
		<div className="fui:flex fui:h-full fui:w-full fui:flex-col fui:items-center fui:justify-center fui:gap-3 fui:text-center fui:text-sm fui:text-muted-foreground">
			{children}
		</div>
	);
}

/** A tile's loading placeholder: a ring for a donut, rows for a bar list. */
function DashboardTileSkeleton({
	shape = "bars",
	rows = 4,
	className,
}: {
	shape?: "bars" | "donut";
	rows?: number;
	className?: string;
}) {
	if (shape === "donut") {
		return (
			<div
				data-slot="dashboard-tile-skeleton"
				className={cn(
					"fui:flex fui:h-full fui:items-center fui:justify-center",
					className,
				)}
			>
				<div className="fui:aspect-square fui:h-[76%] fui:animate-pulse fui:rounded-full fui:border-[1.75rem] fui:border-muted" />
			</div>
		);
	}

	return (
		<div
			data-slot="dashboard-tile-skeleton"
			className={cn(
				"fui:flex fui:h-full fui:flex-col fui:justify-center fui:gap-5",
				className,
			)}
		>
			{Array.from({ length: rows }, (_, index) => (
				<div
					// biome-ignore lint/suspicious/noArrayIndexKey: placeholders have no identity.
					key={index}
					className="fui:flex fui:items-center fui:gap-3"
				>
					<Skeleton className="fui:h-3 fui:w-16" />
					<Skeleton
						className="fui:h-2 fui:flex-1"
						style={{ maxWidth: `${92 - index * 14}%` }}
					/>
				</div>
			))}
		</div>
	);
}

/** A link styled as a small ghost button, with an arrow, for a tile's `action`; pass the router's link via `render`. */
function DashboardTileLink({
	className,
	children,
	render,
	...props
}: useRender.ComponentProps<"a">) {
	return useRender({
		defaultTagName: "a",
		props: mergeProps<"a">(
			{
				className: cn(
					buttonVariants({ variant: "ghost", size: "sm" }),
					className,
				),
				children: (
					<>
						{children}
						{/* → for a page in the same app; ↗ reads as an external
						    site or a new tab. Was ArrowUpRightIcon. */}
						<ArrowRightIcon />
					</>
				),
			},
			props,
		),
		render,
		state: { slot: "dashboard-tile-link" },
	});
}

/** A row of key figures above the tiles; they share the width and wrap. */
function DashboardStatRow({
	className,
	...props
}: React.ComponentProps<"div">) {
	return (
		<div
			data-slot="dashboard-stat-row"
			className={cn("fui:flex fui:flex-wrap fui:gap-4", className)}
			{...props}
		/>
	);
}

/**
 * One key figure: label, optional icon, the figure and a caption. `tone="accent"`
 * (once per row) is the gradient lead figure; `"destructive"` and `"alert"`
 * colour the figure when it counts something wrong (failed imports) or worth a
 * look. `loading` shows placeholders. Display only, unlike `StatCard`.
 */
function DashboardStat({
	label,
	value,
	caption,
	icon: Icon,
	tone = "default",
	loading = false,
	className,
}: {
	label: React.ReactNode;
	value: React.ReactNode;
	caption?: React.ReactNode;
	icon?: React.ComponentType<{ className?: string }>;
	tone?: "default" | "accent" | "destructive" | "alert";
	loading?: boolean;
	className?: string;
}) {
	const accent = tone === "accent";
	const muted = accent ? "fui:text-white/75" : "fui:text-muted-foreground";

	return (
		<div
			data-slot="dashboard-stat"
			data-tone={tone}
			aria-busy={loading || undefined}
			className={cn(
				"fui:flex fui:min-w-56 fui:flex-1 fui:flex-col fui:gap-2 fui:rounded-2xl fui:border fui:p-6 fui:bg-linear-135 fui:to-60%",
				accent
					? "fui:border-transparent fui:from-chart-3 fui:to-chart-5 fui:text-white"
					: "fui:border-border fui:from-tertiary fui:to-background fui:text-card-foreground",
				className,
			)}
		>
			<div className="fui:flex fui:items-center fui:justify-between fui:gap-2">
				<span className={cn("fui:text-sm fui:font-medium", muted)}>
					{label}
				</span>
				{Icon ? (
					<span
						className={cn(
							"fui:flex fui:size-8 fui:shrink-0 fui:items-center fui:justify-center fui:rounded-full",
							accent ? "fui:bg-white/16" : "fui:bg-tertiary",
						)}
					>
						<Icon className="fui:size-4" />
					</span>
				) : null}
			</div>
			{loading ? (
				<>
					<Skeleton
						className={cn("fui:h-9 fui:w-24", accent && "fui:bg-white/20")}
					/>
					{caption !== undefined ? (
						<Skeleton
							className={cn("fui:h-4 fui:w-36", accent && "fui:bg-white/20")}
						/>
					) : null}
				</>
			) : (
				<>
					<div
						className={cn(
							"fui:font-heading fui:text-3xl fui:font-bold fui:tracking-tight fui:tabular-nums",
							tone === "destructive" && "fui:text-destructive",
							tone === "alert" &&
								"fui:text-alert-foreground fui:dark:text-alert",
						)}
					>
						{typeof value === "number" ? value.toLocaleString() : value}
					</div>
					{caption ? (
						<div className={cn("fui:text-xs", muted)}>{caption}</div>
					) : null}
				</>
			)}
		</div>
	);
}

/** Turns a bar's value into the text in the value column. */
type ChartValueFormatter = (value: number) => string;

const formatChartValue: ChartValueFormatter = (value) => value.toLocaleString();

type DonutChartSlice = { label: string; value: number; color: string };

/** A donut with `value` and `caption` in its hole; fills its parent. */
function DonutChart({
	data,
	value,
	caption,
	labels = false,
	config = {},
	className,
}: {
	data: DonutChartSlice[];
	value?: string | number;
	caption?: string;
	labels?: boolean;
	config?: ChartConfig;
	className?: string;
}) {
	// Percentages, so the ring shrinks in a narrow spot instead of being cut off.
	const ring = labels
		? { innerRadius: "43%", outerRadius: "71%", value: "fui:text-xl", gap: 18 }
		: {
				innerRadius: "52%",
				outerRadius: "76%",
				value: "fui:text-2xl",
				gap: 20,
			};

	return (
		<ChartContainer
			config={config}
			aspect="auto"
			className={cn("fui:h-full fui:w-full", className)}
		>
			<PieChart>
				<ChartTooltip content={<ChartTooltipContent hideLabel />} />
				<Pie
					data={data}
					dataKey="value"
					nameKey="label"
					innerRadius={ring.innerRadius}
					outerRadius={ring.outerRadius}
					stroke="var(--card)"
					strokeWidth={2}
					isAnimationActive={false}
				>
					{data.map((slice) => (
						<Cell key={slice.label} fill={slice.color} />
					))}
					{labels ? (
						<LabelList
							dataKey="label"
							position="outside"
							className="fui:fill-muted-foreground fui:text-[10px]"
						/>
					) : null}
					{value !== undefined ? (
						<Label
							content={({ viewBox }) => {
								if (!viewBox || !("cx" in viewBox) || !("cy" in viewBox)) {
									return null;
								}
								const { cx = 0, cy = 0 } = viewBox;
								return (
									<text x={cx} y={cy} textAnchor="middle">
										<tspan
											x={cx}
											y={cy}
											className={cn(
												// The figure is the heading face in bold, like the other key
												// figures. Was the body face (Roboto) in bold.
												"fui:fill-foreground fui:font-heading fui:font-bold fui:tabular-nums",
												ring.value,
											)}
										>
											{value}
										</tspan>
										{caption ? (
											<tspan
												x={cx}
												y={cy + ring.gap}
												className="fui:fill-muted-foreground fui:text-xs"
											>
												{caption}
											</tspan>
										) : null}
									</text>
								);
							}}
						/>
					) : null}
				</Pie>
			</PieChart>
		</ChartContainer>
	);
}

/**
 * Horizontal bars, one per category, each in its row's `color` on a muted
 * track. Each row is `rowHeight` tall, so the gap between bars stays the same
 * however many rows there are and however tall the tile is. The name sits on the left, the value in its own
 * right-hand column (`valueWidth`), clear of the bars and of any
 * `ReferenceLine` passed as a child. Use one colour for every row when the
 * rows measure the same thing.
 *
 * Was: bars as thick as their row unless `barSize` was set, and the value
 * at each bar's end, where it could run into a reference line. Was also as
 * tall as its parent, so a few rows spread out over the whole tile.
 */
function BarListChart<T extends { label: string; color: string }>({
	data,
	dataKey,
	config = {},
	barSize = 12,
	rowHeight = 32,
	labelWidth = 128,
	valueWidth = 56,
	margin = { left: 0, right: 0 },
	tooltip = <ChartTooltipContent hideLabel />,
	formatter = formatChartValue,
	className,
	children,
}: {
	data: T[];
	dataKey: keyof T & string;
	config?: ChartConfig;
	barSize?: number;
	/** Height of each row in px; the bar sits centred in it. */
	rowHeight?: number;
	labelWidth?: number;
	valueWidth?: number;
	margin?: { left?: number; right?: number; top?: number; bottom?: number };
	tooltip?: React.ComponentProps<typeof ChartTooltip>["content"];
	formatter?: ChartValueFormatter;
	className?: string;
	children?: React.ReactNode;
}) {
	const valueByLabel = new Map(
		data.map((entry) => [entry.label, Number(entry[dataKey])]),
	);

	return (
		<ChartContainer
			config={config}
			aspect="auto"
			className={cn("fui:w-full fui:shrink-0", className)}
			style={{
				height:
					data.length * rowHeight + (margin.top ?? 0) + (margin.bottom ?? 0),
			}}
		>
			<BarChart data={data} layout="vertical" margin={margin}>
				<CartesianGrid horizontal={false} vertical={false} />
				<XAxis type="number" hide />
				<YAxis
					type="category"
					dataKey="label"
					tickLine={false}
					axisLine={false}
					tickMargin={8}
					width={labelWidth}
					className="fui:text-xs"
				/>
				{/* The value column: a second category axis on the right whose
				    ticks are the rows' values, right-aligned. */}
				<YAxis
					yAxisId="value"
					orientation="right"
					type="category"
					dataKey="label"
					tickLine={false}
					axisLine={false}
					// No tick line or margin, so a tick's `x` is the axis' left
					// edge and `x + valueWidth` its right edge.
					tickSize={0}
					tickMargin={0}
					width={valueWidth}
					tick={({ x, y, payload }) => (
						<text
							x={Number(x) + valueWidth}
							y={y}
							dy="0.355em"
							textAnchor="end"
							className="fui:fill-muted-foreground fui:text-xs fui:tabular-nums"
						>
							{formatter(valueByLabel.get(payload.value) ?? 0)}
						</text>
					)}
				/>
				<ChartTooltip content={tooltip} />
				{children}
				{/* Recharts cannot unify `Bar`'s own generic with `T`. */}
				<Bar
					dataKey={dataKey as never}
					barSize={barSize}
					radius={barSize / 2}
					background={{ fill: "var(--muted)", radius: barSize / 2 }}
					isAnimationActive={false}
				>
					{data.map((entry) => (
						<Cell key={entry.label} fill={entry.color} />
					))}
				</Bar>
			</BarChart>
		</ChartContainer>
	);
}

export {
	BarListChart,
	type DashboardResource,
	DashboardSection,
	DashboardStat,
	DashboardStatRow,
	DashboardTile,
	DashboardTileLink,
	DashboardTileSkeleton,
	DonutChart,
	type DonutChartSlice,
};
