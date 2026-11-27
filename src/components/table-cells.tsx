import {
	CaretDownIcon,
	CaretUpIcon,
	CheckCircleIcon,
	CheckIcon,
	type Icon,
	WarningIcon,
	XIcon,
} from "@phosphor-icons/react";
import { cn } from "cn";
import type * as React from "react";
import { Badge } from "@/components/badge";
import { Button } from "@/components/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/tooltip";
import {
	type DateValue,
	DEFAULT_DATE_FORMAT,
	defaultTimeFormat,
	formatDateTime,
	formatMoney,
	parseDate,
} from "@/lib/format";

/**
 * Cell renderers for `DataTable` and `Table`.
 *
 * A listing is scanned far more often than it is read line by line, so the
 * values that repeat down a column — flags, kinds, states — are better as a
 * glyph or a tag than as a word. Anything carried by shape or colour alone
 * also carries text for assistive tech.
 */

type BadgeVariant = React.ComponentProps<typeof Badge>["variant"];

/**
 * A yes/no flag: a tick for yes and a muted dash for no, so the yeses stand out
 * down the column; an unknown value (`undefined`/`null`) stays blank. `label`
 * names the flag for assistive tech.
 *
 * `tone="semantic"` is for a column where yes means good: the tick turns
 * `--success`. No stays the muted dash in either tone.
 */
function BooleanCell({
	value,
	label,
	tone = "neutral",
}: {
	value: boolean | undefined | null;
	label: string;
	tone?: "neutral" | "semantic";
}) {
	const semantic = tone === "semantic";
	const unknown = value === undefined || value === null;
	const spoken = unknown ? "unknown" : value ? "yes" : "no";

	return (
		<span
			data-slot="boolean-cell"
			data-value={spoken}
			className="fui:inline-flex fui:size-6 fui:items-center fui:justify-center"
		>
			{unknown ? null : value ? (
				<CheckIcon
					className={cn(
						"fui:size-4",
						semantic ? "fui:text-success" : "fui:text-foreground",
					)}
					aria-hidden
				/>
			) : (
				<span className="fui:text-muted-foreground" aria-hidden>
					—
				</span>
			)}
			<span className="fui:sr-only">
				{label}: {spoken}
			</span>
		</span>
	);
}

/**
 * The tag palette: six categorical colours (`--label-color-1` … `-6` in the
 * theme), for categories that have no good/bad meaning (a type, an area, a
 * source). Pick one per category and keep it stable, so a category keeps its
 * colour across every table. A state that really is good or bad ("Enabled",
 * "Failed") takes the `success`, `alert` or `destructive` variant instead.
 */
type TagColor =
	| "label-1"
	| "label-2"
	| "label-3"
	| "label-4"
	| "label-5"
	| "label-6";

/**
 * A tinted fill under text in the full colour. Dark mode switches to the
 * foreground (white) text on a heavier tint: six distinct hues read as
 * near-identical against a dark surface, and a 10% tint is barely visible
 * there, so the fill carries the colour and the text stays legible.
 *
 * Literal strings, not built from a template: Tailwind only emits CSS for
 * class names it finds verbatim in the source.
 */
const tagColorClassNames: Record<TagColor, string> = {
	"label-1":
		"fui:bg-label-color-1/10 fui:text-label-color-1 fui:dark:bg-label-color-1/50 fui:dark:text-foreground",
	"label-2":
		"fui:bg-label-color-2/10 fui:text-label-color-2 fui:dark:bg-label-color-2/50 fui:dark:text-foreground",
	"label-3":
		"fui:bg-label-color-3/10 fui:text-label-color-3 fui:dark:bg-label-color-3/50 fui:dark:text-foreground",
	"label-4":
		"fui:bg-label-color-4/10 fui:text-label-color-4 fui:dark:bg-label-color-4/50 fui:dark:text-foreground",
	"label-5":
		"fui:bg-label-color-5/10 fui:text-label-color-5 fui:dark:bg-label-color-5/50 fui:dark:text-foreground",
	"label-6":
		"fui:bg-label-color-6/10 fui:text-label-color-6 fui:dark:bg-label-color-6/50 fui:dark:text-foreground",
};

/**
 * The `label-*` colours as plain CSS values, in palette order, for chart
 * marks: an SVG `fill` takes a colour, not a class. Index `n` is `label-(n+1)`,
 * so a chart colouring the same categories as a table can line them up.
 */
const tagColorValues = [
	"var(--label-color-1)",
	"var(--label-color-2)",
	"var(--label-color-3)",
	"var(--label-color-4)",
	"var(--label-color-5)",
	"var(--label-color-6)",
] as const;

/** The tag colour for the `index`-th category as a CSS value, cycling through the palette. */
function tagColorAt(index: number): string {
	const length = tagColorValues.length;
	return tagColorValues[((index % length) + length) % length] as string;
}

/**
 * A tag colour per distinct key, in order. Derive it once from sorted keys for
 * every chart showing the same categories, so each keeps one colour.
 */
function assignTagColors(keys: Iterable<string>): Map<string, string> {
	const colors = new Map<string, string>();
	for (const key of keys) {
		if (!colors.has(key)) colors.set(key, tagColorAt(colors.size));
	}
	return colors;
}

/**
 * A single tag.
 *
 * `outline` by default: a listing can carry several tag columns, and filled
 * badges in each turn the table into a colour chart. Spend colour only where
 * it means something, by passing a `variant` or a `color`.
 *
 * `color` takes precedence over `variant`. The tag then renders with no
 * variant styles at all, only the badge's shape and the palette colour, so
 * the two never compete for the background.
 *
 * `icon` leads the label, for a tag whose glyph carries meaning on top of its
 * colour. It is marked `data-icon="inline-start"` rather than sized here: the
 * badge keys its padding and icon size off that attribute.
 */
function TagCell({
	children,
	variant = "outline",
	color,
	icon: LeadingIcon,
	hint,
	className,
}: {
	children: React.ReactNode;
	variant?: BadgeVariant;
	color?: TagColor;
	icon?: Icon;
	hint?: React.ReactNode;
	className?: string;
}) {
	if (children === null || children === undefined || children === "") {
		return <EmptyCell />;
	}

	const tag = (
		<Badge
			variant={color ? null : variant}
			data-color={color}
			className={cn(
				color && tagColorClassNames[color],
				hint && "fui:cursor-help",
				className,
			)}
		>
			{LeadingIcon ? (
				<LeadingIcon data-icon="inline-start" aria-hidden />
			) : null}
			{children}
		</Badge>
	);

	if (!hint) {
		return tag;
	}

	return (
		<Tooltip>
			<TooltipTrigger render={tag} />
			<TooltipContent>{hint}</TooltipContent>
		</Tooltip>
	);
}

/**
 * The outcomes a status column most often needs, each a fixed pair of glyph
 * and colour so the same outcome looks the same in every table:
 *
 * - `success`: a tick on green, for a step that completed ("Imported").
 * - `destructive`: a cross on red, for one that failed ("Failed").
 * - `alert`: a warning sign on yellow, for one that needs a look but has not
 *   failed ("Needs review").
 * - `info`: a circled tick on blue, for one settled some other way, after
 *   the fact ("Resolved").
 */
type StatusTone = "success" | "destructive" | "alert" | "info";

const statusTones: Record<
	StatusTone,
	{ icon: Icon; variant?: BadgeVariant; color?: TagColor }
> = {
	success: { icon: CheckIcon, variant: "success" },
	destructive: { icon: XIcon, variant: "destructive" },
	alert: { icon: WarningIcon, variant: "alert" },
	info: { icon: CheckCircleIcon, color: "label-1" },
};

/**
 * A status as a coloured tag with a leading icon, from the default set in
 * {@link StatusTone}. The label is the caller's own word for the outcome;
 * pass `icon` to swap the glyph while keeping the tone's colour.
 */
function StatusTagCell({
	status,
	icon,
	hint,
	children,
	className,
}: {
	status: StatusTone;
	icon?: Icon;
	hint?: React.ReactNode;
	children: React.ReactNode;
	className?: string;
}) {
	const tone = statusTones[status];

	return (
		<TagCell
			variant={tone.variant}
			color={tone.color}
			icon={icon ?? tone.icon}
			hint={hint}
			className={className}
		>
			{children}
		</TagCell>
	);
}

/**
 * Several tags in one cell, wrapping rather than widening the column.
 *
 * `color` is either one colour for every tag, or a function picking each
 * tag's colour from its value, so a category keeps the colour it has in a
 * single-tag column.
 */
function TagListCell({
	values,
	variant = "outline",
	color,
	empty,
}: {
	values: ReadonlyArray<string>;
	variant?: BadgeVariant;
	color?: TagColor | ((value: string) => TagColor | undefined);
	empty?: React.ReactNode;
}) {
	if (values.length === 0) {
		return empty !== undefined ? empty : <EmptyCell />;
	}

	return (
		<div className="fui:flex fui:flex-wrap fui:gap-1">
			{values.map((value) => (
				<TagCell
					key={value}
					variant={variant}
					color={typeof color === "function" ? color(value) : color}
				>
					{value}
				</TagCell>
			))}
		</div>
	);
}

/**
 * An identifier, in the table's regular font.
 *
 * `tabular-nums` gives every digit the same width, so digit runs still line
 * up down the column without switching to a monospace, which reads as a
 * different kind of value next to the rest of the row.
 *
 * Presentational only. A cell that navigates wraps this in the router's own
 * link component — taking a route as a string here would mean casting away
 * whatever type safety that router provides.
 *
 * `mono` opts back into a monospace, for a value that really is code. Tables
 * should not need it; it defaults to off.
 */
function IdCell({
	children,
	className,
	mono = false,
	...props
}: React.ComponentProps<"span"> & { mono?: boolean }) {
	return (
		<span
			className={cn("fui:tabular-nums", mono && "fui:font-mono", className)}
			{...props}
		>
			{children}
		</span>
	);
}

/**
 * Affordance for a cell whose whole content navigates somewhere, to put on the
 * router link that wraps it.
 */
// `fui-link` (motion.css): the underline draws in on hover, and rests as a
// faint hairline where links stay underlined (`data-underline-links`).
const cellLinkClassName = "fui:text-link fui-link";

/** A value the row does not have, rendered so the column keeps its rhythm. */
function EmptyCell() {
	return <span className="fui:text-muted-foreground">—</span>;
}

/** The day, then the time muted ("05.05.2026, 10:00", seconds only when set); an unset value (see `parseDate`) renders `empty`. */
function DateTimeCell({
	value,
	locale,
	dateFormat = DEFAULT_DATE_FORMAT,
	timeFormat,
	empty = <EmptyCell />,
}: {
	value: DateValue;
	locale?: string;
	dateFormat?: Intl.DateTimeFormatOptions;
	timeFormat?: Intl.DateTimeFormatOptions;
	empty?: React.ReactNode;
}) {
	const date = parseDate(value);
	if (!date) return empty;

	return (
		<span data-slot="date-time-cell" className="fui:whitespace-nowrap">
			<span className="fui:text-foreground">
				{new Intl.DateTimeFormat(locale, dateFormat).format(date)}
			</span>
			{/* The comma between the date and the time, as `formatDateTime`
			    writes it; outside the date so the date stays one text node. */}
			,{" "}
			<span className="fui:text-muted-foreground">
				{new Intl.DateTimeFormat(
					locale,
					timeFormat ?? defaultTimeFormat(date),
				).format(date)}
			</span>
		</span>
	);
}

/** A right-aligned, tabular number; a string renders as given. Pair with `align="end"` on the header. */
function NumberCell({
	value,
	locale,
	format,
}: {
	value: number | string | null | undefined;
	locale?: string;
	format?: Intl.NumberFormatOptions;
}) {
	if (value === null || value === undefined || value === "") {
		return (
			<div data-slot="number-cell" className="fui:text-right">
				<EmptyCell />
			</div>
		);
	}

	return (
		<div data-slot="number-cell" className="fui:text-right fui:tabular-nums">
			{typeof value === "number" ? value.toLocaleString(locale, format) : value}
		</div>
	);
}

/**
 * A period in one cell, days only: "10.05.–09.06.2025" (the year once when
 * both ends share it), "from 20.05.2025" without an end, "until 09.06.2025"
 * without a start. The full start and end, with their times, are in the
 * tooltip. Sort the column by its start.
 */
function DateRangeCell({
	from,
	to,
	locale,
	fromLabel = "from",
	untilLabel = "until",
	empty = <EmptyCell />,
}: {
	from: DateValue;
	to: DateValue;
	locale?: string;
	fromLabel?: string;
	untilLabel?: string;
	empty?: React.ReactNode;
}) {
	const start = parseDate(from);
	const end = parseDate(to);
	if (!start && !end) return empty;

	const day = (date: Date) =>
		new Intl.DateTimeFormat(locale, DEFAULT_DATE_FORMAT).format(date);
	const dayMonth = (date: Date) =>
		new Intl.DateTimeFormat(locale, {
			day: "2-digit",
			month: "2-digit",
		}).format(date);

	const text =
		start && end
			? start.getFullYear() === end.getFullYear()
				? `${dayMonth(start)}–${day(end)}`
				: `${day(start)}–${day(end)}`
			: start
				? `${fromLabel} ${day(start)}`
				: `${untilLabel} ${day(end as Date)}`;
	const title = [
		start ? formatDateTime(start, { locale }) : "",
		end ? formatDateTime(end, { locale }) : "",
	].join(" – ");

	return (
		<span
			data-slot="date-range-cell"
			className="fui:whitespace-nowrap fui:tabular-nums"
			title={title.trim()}
		>
			{text}
		</span>
	);
}

/**
 * An amount, right-aligned with tabular figures and two decimals: "CHF 12.90",
 * or the figure alone when the column header already names the currency
 * (`currency` left out). Pair with `align="end"` on the header.
 */
function MoneyCell({
	value,
	currency,
	locale,
}: {
	value: number | null | undefined;
	currency?: string;
	locale?: string;
}) {
	const text = formatMoney(value, currency, { locale });

	return (
		<div data-slot="money-cell" className="fui:text-right fui:tabular-nums">
			{text || <EmptyCell />}
		</div>
	);
}

/** Free text cut to one line, with the whole text in its tooltip. */
function TruncateCell({ children }: { children: string | null | undefined }) {
	if (!children) return <EmptyCell />;

	return (
		<span
			data-slot="truncate-cell"
			className="fui:block fui:max-w-64 fui:truncate"
			title={children}
		>
			{children}
		</span>
	);
}

/** A link opening in a new tab; long values wrap, or with `truncate` cut to one line. */
function ExternalLinkCell({
	href,
	children,
	truncate = false,
}: {
	href: string | null | undefined;
	children?: React.ReactNode;
	truncate?: boolean;
}) {
	if (!href) return <EmptyCell />;

	return (
		<a
			data-slot="external-link-cell"
			href={href}
			target="_blank"
			rel="noreferrer"
			className={cellLinkClassName}
		>
			<IdCell
				className={
					truncate ? "fui:block fui:max-w-xs fui:truncate" : "fui:break-all"
				}
				title={truncate ? href : undefined}
			>
				{children ?? href}
			</IdCell>
		</a>
	);
}

/**
 * A value that toggles a detail row (`renderSubComponent`). With
 * `expandable={false}` it renders as plain text rather than opening an empty panel.
 */
function ExpandToggleCell({
	expanded,
	onToggle,
	expandable = true,
	children,
}: {
	expanded: boolean;
	onToggle: () => void;
	expandable?: boolean;
	children: React.ReactNode;
}) {
	if (!expandable) return children;

	return (
		<Button
			variant="outline"
			size="xs"
			aria-expanded={expanded}
			onClick={onToggle}
		>
			{children}
			{expanded ? <CaretUpIcon /> : <CaretDownIcon />}
		</Button>
	);
}

const thumbnailSizes = {
	sm: "fui:size-8",
	md: "fui:size-12",
	lg: "fui:size-32",
} as const;

/**
 * An image contained on a white square, so transparent and off-white images
 * keep their edges. Without `src`, a same-size placeholder.
 */
function ThumbnailCell({
	src,
	alt,
	size = "md",
	bordered = false,
	className,
	...props
}: Omit<React.ComponentProps<"img">, "src" | "alt"> & {
	src: string | null | undefined;
	alt: string;
	size?: keyof typeof thumbnailSizes;
	bordered?: boolean;
}) {
	if (!src) {
		return (
			<div
				data-slot="thumbnail-cell"
				role="img"
				aria-label={alt}
				className={cn(
					"fui:flex fui:items-center fui:justify-center fui:rounded fui:bg-muted fui:text-[10px] fui:font-medium fui:text-muted-foreground",
					thumbnailSizes[size],
					bordered && "fui:border",
					className,
				)}
			>
				—
			</div>
		);
	}

	return (
		<img
			data-slot="thumbnail-cell"
			src={src}
			alt={alt}
			className={cn(
				"fui:rounded fui:bg-white fui:object-contain",
				thumbnailSizes[size],
				bordered && "fui:border",
				className,
			)}
			{...props}
		/>
	);
}

export {
	assignTagColors,
	BooleanCell,
	cellLinkClassName,
	DateRangeCell,
	DateTimeCell,
	EmptyCell,
	ExpandToggleCell,
	ExternalLinkCell,
	IdCell,
	MoneyCell,
	NumberCell,
	StatusTagCell,
	type StatusTone,
	TagCell,
	type TagColor,
	TagListCell,
	tagColorAt,
	tagColorValues,
	ThumbnailCell,
	TruncateCell,
};
