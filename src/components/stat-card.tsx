import { cn } from "cn";
import type * as React from "react";

import {
	Card,
	CardAction,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/card";

// Flex, not grid: a row that does not divide evenly leaves no dead space.
function StatCardRow({ className, ...props }: React.ComponentProps<"div">) {
	return (
		<div
			data-slot="stat-card-row"
			className={cn("fui:flex fui:flex-wrap fui:gap-3", className)}
			{...props}
		/>
	);
}

const statCardSizes = {
	default: {
		value: "fui:text-4xl",
		label: "fui:text-base",
		header: undefined,
	},
	sm: {
		value: "fui:text-2xl fui:tracking-tight",
		label: "fui:text-xs",
		header: "fui:gap-0",
	},
} as const;

/**
 * A number `value` is locale-formatted; `onClick` makes the card a toggle
 * button pressed by `active`. `tone` colours the figure: brand blue by
 * default, `"destructive"` or `"alert"` when it counts something wrong or
 * worth a look (failed imports), so it does not read like good news.
 * `"accent"` is the dashboard's blue stat: the card in the brand gradient with
 * white type, for the one figure a row leads with.
 */
function StatCard({
	label,
	value,
	icon: Icon,
	size = "default",
	tone = "default",
	onClick,
	active,
	className,
}: {
	label: React.ReactNode;
	value: React.ReactNode;
	icon?: React.ComponentType<{ className?: string }>;
	size?: keyof typeof statCardSizes;
	tone?: "default" | "accent" | "destructive" | "alert";
	onClick?: () => void;
	active?: boolean;
	className?: string;
}) {
	const sizes = statCardSizes[size];
	const accent = tone === "accent";
	// A zero is not news: it takes the muted colour, so the figures that
	// matter stand out. Was the tone's colour (bright blue) for 0 as well.
	const zero = value === 0 && !accent;

	return (
		<Card
			size={size}
			render={
				onClick ? (
					<button type="button" onClick={onClick} aria-pressed={active} />
				) : undefined
			}
			// The dashboard stat's light gradient (tertiary into the background);
			// on a clickable card the hover tints the gradient's end too.
			className={cn(
				"fui:min-w-40 fui:max-w-125 fui:flex-1 fui:bg-linear-135 fui:to-60%",
				accent
					? "fui:border-transparent fui:from-chart-3 fui:to-chart-5 fui:text-white fui:ring-transparent"
					: "fui:from-tertiary fui:to-background",
				onClick &&
					"fui:text-left fui:transition-colors fui:hover:bg-tertiary fui:hover:to-tertiary fui:focus-visible:outline-none fui:focus-visible:ring-2 fui:focus-visible:ring-ring",
				active && "fui:ring-primary",
				className,
			)}
		>
			<CardHeader className={sizes.header}>
				<CardTitle
					className={cn(
						"fui:font-bold fui:tabular-nums",
						zero && "fui:text-muted-foreground",
						!zero && tone === "default" && "fui:text-accent-highlight",
						accent && "fui:text-white",
						!zero && tone === "destructive" && "fui:text-destructive",
						!zero &&
							tone === "alert" &&
							"fui:text-alert-foreground fui:dark:text-alert",
						sizes.value,
					)}
				>
					{typeof value === "number" ? value.toLocaleString() : value}
				</CardTitle>
				<CardDescription
					className={cn(
						accent ? "fui:text-white/75" : "fui:text-foreground",
						sizes.label,
					)}
				>
					{label}
				</CardDescription>
				{Icon ? (
					<CardAction>
						<Icon
							className={cn(
								"fui:size-4",
								accent ? "fui:text-white/75" : "fui:text-muted-foreground",
							)}
						/>
					</CardAction>
				) : null}
			</CardHeader>
		</Card>
	);
}

export { StatCard, StatCardRow };
