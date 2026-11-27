import {
	ArrowsDownUpIcon,
	CalendarDotsIcon,
	CheckIcon,
	FunnelSimpleIcon,
	MagnifyingGlassIcon,
	XIcon,
} from "@phosphor-icons/react";
import { cn } from "cn";
import { format, isSameDay, set } from "date-fns";
import * as React from "react";
import { Button } from "@/components/button";
import { Calendar } from "@/components/calendar";
import { Checkbox } from "@/components/checkbox";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuLabel,
	DropdownMenuRadioGroup,
	DropdownMenuRadioItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/dropdown-menu";
import { Input } from "@/components/input";
import {
	InputGroup,
	InputGroupAddon,
	InputGroupInput,
} from "@/components/input-group";
import { Label } from "@/components/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/popover";
import {
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/select";
import { Toggle } from "@/components/toggle";
import { ToggleGroup, ToggleGroupItem } from "@/components/toggle-group";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/tooltip";

/**
 * Filter controls for a listing, meant for `DataTable`'s `toolbar` slot.
 *
 * Every control is named by a label above it. A filter's *value* is a poor
 * substitute for its name — a row of dropdowns all reading "Any" says nothing
 * about what any of them narrow — so the label carries the name and the
 * control carries only the value.
 *
 * The controls are uncontrolled as to *when* they apply: each calls back on
 * change, and the caller decides whether that hits a server immediately or is
 * debounced. Text input almost always wants debouncing.
 */

type FilterOption<T extends string = string> = {
	value: T;
	label: string;
};

/**
 * How tall the row's controls are.
 *
 * `default` is 36px, matching `FilterSearch`'s input; `sm` is 32px for a
 * denser bar. Held on the row rather than passed to each control, because the
 * one thing that must not vary is the controls *disagreeing*: a select at
 * 32px beside an input at 36px breaks the shared bottom edge the whole
 * layout rests on.
 */
type FilterSize = "default" | "sm";

const FilterSizeContext = React.createContext<FilterSize>("default");

function useFilterSize(): FilterSize {
	return React.useContext(FilterSizeContext);
}

// True inside `FilterBar variant="toolbar"`: the search drops its visible label
// (kept for assistive tech) and the other fields get a fixed width.
const FilterToolbarContext = React.createContext(false);

const filterLabelClassName =
	"fui:text-xs fui:font-medium fui:whitespace-nowrap fui:text-muted-foreground";

/** An empty label-height line, so a control beside wrapping filters stays level with the first row. */
function FilterLabelSpacer({ className }: { className?: string }) {
	return (
		<span
			aria-hidden
			data-slot="filter-label-spacer"
			className={cn(filterLabelClassName, "fui:invisible", className)}
		>
			&nbsp;
		</span>
	);
}

/** Height utility for a control that is not a Button or a SelectTrigger. */
const filterControlHeight: Record<FilterSize, string> = {
	default: "fui:h-9",
	sm: "fui:h-8",
};

/**
 * The row of filters.
 *
 * Belongs in `DataTable`'s `toolbar` so the filters share a line with the
 * table's column menu: given a `toolbar`, `DataTable` renders that row whether
 * or not anything else is in it, and a row holding only the column button
 * reads as a stray gap.
 *
 * `flex-1` claims the space beside it, pushing the column menu to the far end.
 * `items-end` puts every control on a shared bottom edge, so a checkbox with
 * no label above it still lines up with the labelled selects.
 */
function FilterBar({
	className,
	children,
	actions,
	size = "default",
	variant = "grid",
	active,
}: {
	className?: string;
	children: React.ReactNode;
	actions?: React.ReactNode;
	size?: FilterSize;
	/**
	 * `grid` (default): labelled fields in a grid of up to five columns.
	 * `toolbar`: one wrapping row for a table card's toolbar: an unlabelled
	 * search, quick-filter pills, and `actions` such as a `FilterPopover` at
	 * the end. Any other field keeps its label above and a 12rem width.
	 */
	variant?: "grid" | "toolbar";
	/**
	 * Toolbar only: the filters in effect, as `FilterChip`s, on a line of
	 * their own under the row. Nothing renders while it holds no chips.
	 */
	active?: React.ReactNode;
}) {
	if (variant === "toolbar") {
		const hasActive = React.Children.toArray(active).length > 0;
		return (
			<FilterSizeContext.Provider value={size}>
				<FilterToolbarContext.Provider value={true}>
					<div
						data-slot="filter-bar"
						data-variant="toolbar"
						data-size={size}
						className={cn(
							"fui:flex fui:min-w-0 fui:flex-1 fui:flex-col fui:gap-3",
							className,
						)}
					>
						<div className="fui:flex fui:flex-wrap fui:items-end fui:gap-2">
							<div
								data-slot="filter-bar-filters"
								className="fui:flex fui:min-w-0 fui:flex-1 fui:flex-wrap fui:items-end fui:gap-2"
							>
								{children}
							</div>
							{actions ? (
								<div
									data-slot="filter-bar-actions"
									className="fui:ml-auto fui:flex fui:shrink-0 fui:items-center fui:gap-2"
								>
									{actions}
								</div>
							) : null}
						</div>
						{hasActive ? (
							<div
								data-slot="filter-bar-active"
								className="fui:flex fui:flex-wrap fui:items-center fui:gap-2"
							>
								{active}
							</div>
						) : null}
					</div>
				</FilterToolbarContext.Provider>
			</FilterSizeContext.Provider>
		);
	}

	return (
		<FilterSizeContext.Provider value={size}>
			<div
				data-slot="filter-bar"
				data-size={size}
				className={cn(
					"fui:flex fui:flex-1 fui:items-start fui:gap-6",
					className,
				)}
			>
				{/* The column minimum of a fifth of the row (less four gaps) caps
				    the grid at five columns; the max width caps each at 250px. */}
				<div
					data-slot="filter-bar-filters"
					className="fui:grid fui:min-w-0 fui:max-w-[calc(5*250px+3rem)] fui:flex-1 fui:grid-cols-[repeat(auto-fill,minmax(max(150px,calc((100%_-_3rem)/5)),1fr))] fui:items-end fui:justify-items-start fui:gap-3"
				>
					{children}
				</div>
				{actions ? (
					<div
						data-slot="filter-bar-actions"
						className="fui:ml-auto fui:flex fui:shrink-0 fui:flex-col fui:gap-1"
					>
						<FilterLabelSpacer />
						<div className="fui:flex fui:items-center fui:gap-2">{actions}</div>
					</div>
				) : null}
			</div>
		</FilterSizeContext.Provider>
	);
}

/** A labelled filter control. The label sits above and is bound to the input. */
function FilterField({
	label,
	htmlFor,
	labelHidden = false,
	className,
	children,
}: {
	label: string;
	htmlFor?: string;
	/** Keep the label for assistive tech only (`sr-only`). */
	labelHidden?: boolean;
	className?: string;
	children: React.ReactNode;
}) {
	const inToolbar = React.useContext(FilterToolbarContext);

	return (
		<div
			data-slot="filter-field"
			data-label-hidden={labelHidden || undefined}
			className={cn(
				"fui:flex fui:w-full fui:min-w-0 fui:flex-col fui:gap-1",
				inToolbar && !labelHidden && "fui:w-48",
				className,
			)}
		>
			<Label
				htmlFor={htmlFor}
				className={cn(filterLabelClassName, labelHidden && "fui:sr-only")}
			>
				{label}
			</Label>
			{children}
		</div>
	);
}

/** Free-text filter, with the same search affordance `DataTable` uses. */
function FilterSearch({
	label = "Search",
	value,
	onValueChange,
	placeholder,
	className,
}: {
	label?: string;
	value: string;
	onValueChange: (value: string) => void;
	placeholder?: string;
	className?: string;
}) {
	const id = React.useId();
	const size = useFilterSize();
	const inToolbar = React.useContext(FilterToolbarContext);

	return (
		<FilterField
			label={label}
			htmlFor={id}
			labelHidden={inToolbar}
			className={cn(inToolbar && "fui:sm:w-70", className)}
		>
			{/* InputGroup is 36px by default; the height utility below is a no-op
			    at that size and shrinks it for a compact bar. */}
			<InputGroup className={filterControlHeight[size]}>
				<InputGroupAddon>
					<MagnifyingGlassIcon />
				</InputGroupAddon>
				<InputGroupInput
					id={id}
					value={value}
					placeholder={placeholder}
					onChange={(event) => onValueChange(event.target.value)}
				/>
			</InputGroup>
		</FilterField>
	);
}

/**
 * In a toolbar row a dropdown names itself inside its button ("Supplier: Any")
 * rather than in a label above, so the row stays one control high. The real
 * label stays bound to the control for assistive tech.
 */
function ToolbarLabel({ label }: { label: string }) {
	const inToolbar = React.useContext(FilterToolbarContext);
	if (!inToolbar) return null;
	return (
		<span aria-hidden className="fui:shrink-0 fui:text-muted-foreground">
			{label}:
		</span>
	);
}

/**
 * Single-choice filter.
 *
 * Derives base-ui's `items` map from `options`, which is what makes the
 * trigger show the selected option's *label*. Without it `Select.Value`
 * renders the raw value, so an enum filter reads "multibuy" rather than
 * "Multibuy".
 */
function FilterSelect<T extends string>({
	label,
	value,
	onValueChange,
	options,
	placeholder = "Any",
	className,
}: {
	label: string;
	value: T;
	onValueChange: (value: T) => void;
	options: ReadonlyArray<FilterOption<T>>;
	placeholder?: string;
	className?: string;
}) {
	const id = React.useId();
	const size = useFilterSize();
	const inToolbar = React.useContext(FilterToolbarContext);
	const items = React.useMemo(
		() =>
			Object.fromEntries(options.map((option) => [option.value, option.label])),
		[options],
	);

	return (
		<FilterField
			label={label}
			htmlFor={id}
			labelHidden={inToolbar}
			className={cn(inToolbar && "fui:w-auto")}
		>
			<Select
				items={items}
				value={value}
				onValueChange={(next) => onValueChange(next as T)}
			>
				<SelectTrigger
					id={id}
					size={size}
					// "No restriction" is a real filter state, not a muted placeholder.
					className={cn(
						inToolbar ? "fui:w-auto" : "fui:w-full",
						"fui:data-placeholder:text-foreground",
						className,
					)}
				>
					<ToolbarLabel label={label} />
					<SelectValue placeholder={placeholder} />
				</SelectTrigger>
				<SelectContent>
					<SelectGroup>
						{options.map((option) => (
							<SelectItem key={option.value} value={option.value}>
								{option.label}
							</SelectItem>
						))}
					</SelectGroup>
				</SelectContent>
			</Select>
		</FilterField>
	);
}

/**
 * Multiple-choice filter: the same control as `FilterSelect`, but each option
 * toggles, and the popup stays open while picking.
 *
 * An empty selection means "no restriction" and shows the placeholder, so the
 * options list needs no "All" entry. The trigger names the first pick and
 * counts the rest ("FancyBrand +2") rather than listing them all, which would
 * widen the control and push its neighbours around as picks are added.
 */
function FilterMultiSelect<T extends string>({
	label,
	value,
	onValueChange,
	options,
	placeholder = "Any",
	className,
}: {
	label: string;
	value: ReadonlyArray<T>;
	onValueChange: (value: T[]) => void;
	options: ReadonlyArray<FilterOption<T>>;
	placeholder?: string;
	className?: string;
}) {
	const id = React.useId();
	const size = useFilterSize();
	const inToolbar = React.useContext(FilterToolbarContext);
	const labels = React.useMemo(
		() => new Map(options.map((option) => [option.value, option.label])),
		[options],
	);

	const describe = (selected: ReadonlyArray<T>) => {
		if (selected.length === 0) return placeholder;
		const first = labels.get(selected[0]) ?? selected[0];
		return selected.length === 1 ? first : `${first} +${selected.length - 1}`;
	};

	return (
		<FilterField
			label={label}
			htmlFor={id}
			labelHidden={inToolbar}
			className={cn(inToolbar && "fui:w-auto")}
		>
			<Select
				multiple
				value={[...value]}
				onValueChange={(next) => onValueChange(next as T[])}
			>
				<SelectTrigger
					id={id}
					size={size}
					// "No restriction" is a real filter state, not a muted placeholder.
					className={cn(
						inToolbar ? "fui:w-auto" : "fui:w-full",
						"fui:data-placeholder:text-foreground",
						className,
					)}
				>
					<ToolbarLabel label={label} />
					<SelectValue>
						{(selected: T[]) => (
							<span className="fui:truncate">{describe(selected)}</span>
						)}
					</SelectValue>
				</SelectTrigger>
				{/* Opens below rather than over the trigger: the popup stays open
				    while picking, and the trigger's summary should stay in view. */}
				<SelectContent alignItemWithTrigger={false} align="start">
					<SelectGroup>
						{options.map((option) => (
							<SelectItem key={option.value} value={option.value}>
								{option.label}
							</SelectItem>
						))}
					</SelectGroup>
				</SelectContent>
			</Select>
		</FilterField>
	);
}

/**
 * A period: a start and an end day.
 *
 * Picked as a range, so a period has a start before it has an end: "1–31
 * March" and, while the second click is pending, "from 1 March". A `to` with
 * no `from` is still accepted and described ("Until 31 March"), so a value
 * restored from a URL keeps working, but the calendar itself only produces
 * start-first periods.
 */
type FilterPeriod = {
	from?: Date;
	to?: Date;
};

function describePeriod(
	period: FilterPeriod | undefined,
	placeholder: string,
	withTime: boolean,
) {
	const bound = (date: Date) =>
		format(date, withTime ? "d MMM yyyy, HH:mm" : "d MMM yyyy");

	if (period?.from && period.to) {
		// The first click of a range picks one day as both ends.
		if (isSameDay(period.from, period.to)) {
			return withTime
				? `${bound(period.from)} – ${format(period.to, "HH:mm")}`
				: bound(period.from);
		}
		return `${bound(period.from)} – ${bound(period.to)}`;
	}
	if (period?.from) return `From ${bound(period.from)}`;
	if (period?.to) return `Until ${bound(period.to)}`;
	return placeholder;
}

function atTimeOf(day: Date, time: Date) {
	return set(day, {
		hours: time.getHours(),
		minutes: time.getMinutes(),
		seconds: time.getSeconds(),
		milliseconds: time.getMilliseconds(),
	});
}

// A period "until 17:30" includes the whole of 17:30.
const periodEdges = {
	from: { seconds: 0, milliseconds: 0 },
	to: { seconds: 59, milliseconds: 999 },
} as const;

const periodDefaultTimes = {
	from: { hours: 0, minutes: 0, ...periodEdges.from },
	to: { hours: 23, minutes: 59, ...periodEdges.to },
} as const;

/** When `moved` crosses the other end, the other end follows it. */
function orderPeriod(period: FilterPeriod, moved: "from" | "to"): FilterPeriod {
	const { from, to } = period;
	if (!from || !to || from <= to) return period;
	return moved === "from"
		? { from, to: set(from, periodEdges.to) }
		: { from: set(to, periodEdges.from), to };
}

function FilterPeriodTime({
	label,
	edge,
	value,
	onValueChange,
}: {
	label: string;
	edge: "from" | "to";
	value: Date | undefined;
	onValueChange: (value: Date) => void;
}) {
	const id = React.useId();

	return (
		<div className="fui:flex fui:flex-col fui:gap-1">
			<Label htmlFor={id} className={filterLabelClassName}>
				{label}
			</Label>
			<Input
				id={id}
				type="time"
				className="fui:h-8 fui:w-28"
				disabled={!value}
				value={value ? format(value, "HH:mm") : ""}
				onChange={(event) => {
					const [hours, minutes] = event.target.value.split(":").map(Number);
					// A cleared or half-typed time keeps the previous one.
					if (!value || Number.isNaN(hours) || Number.isNaN(minutes)) return;
					onValueChange(set(value, { hours, minutes, ...periodEdges[edge] }));
				}}
			/>
		</div>
	);
}

/**
 * Period filter: one control for a span, in place of a "from" box and a "to"
 * box.
 *
 * A range calendar over two months, after the shadcn range picker: the first
 * click sets the start, the second the end, and the days between are shaded so
 * the span reads at a glance. A clear button resets both ends at once.
 *
 * Values are exchanged as `Date`s at the start of each picked day, so `to`
 * is midnight *opening* the last day: compare against `endOfDay(to)` to include
 * it. A caller storing the period in a URL or a query converts at its own
 * boundary, since the format that belongs there is the caller's concern.
 *
 * `withTime` makes each end an exact, included moment: a new start day begins
 * at 00:00, a new end day runs until 23:59, and picking another day keeps the
 * time already set.
 */
function FilterDateRange({
	label,
	value,
	onValueChange,
	placeholder = "Any time",
	withTime = false,
	className,
}: {
	label: string;
	value: FilterPeriod | undefined;
	onValueChange: (period: FilterPeriod | undefined) => void;
	placeholder?: string;
	withTime?: boolean;
	className?: string;
}) {
	const id = React.useId();
	const size = useFilterSize();
	const empty = !value?.from && !value?.to;

	const pickedDay = (edge: "from" | "to", day: Date | undefined) => {
		if (!day || !withTime) return day;
		const current = value?.[edge];
		return current
			? atTimeOf(day, current)
			: set(day, periodDefaultTimes[edge]);
	};

	return (
		<FilterField
			label={label}
			htmlFor={id}
			// Times double the summary's length.
			className={cn(withTime && "fui:sm:col-span-2")}
		>
			<Popover>
				<PopoverTrigger
					render={
						<Button
							id={id}
							type="button"
							variant="outline"
							size={size}
							// `font-normal` makes it read as a field showing a value, not
							// as an action, with the inputs' `border-input`.
							//
							// Active like the search field beside it: a dark border while
							// open or focused, no grey fill and no focus ring. The `!`
							// beats the outline variant's own hover/open fill and the
							// button's focus border, which share these variants and would
							// otherwise win on source order.
							className={cn(
								"fui:w-full fui:min-w-0 fui:justify-start fui:border-input fui:font-normal fui:dark:bg-input/30",
								"fui:hover:bg-background! fui:aria-expanded:bg-background! fui:dark:hover:bg-input/30! fui:dark:aria-expanded:bg-input/30!",
								"fui:aria-expanded:border-foreground! fui:focus-visible:border-foreground! fui:focus-visible:ring-0!",
								className,
							)}
						>
							<CalendarDotsIcon className="fui:text-foreground" />
							<span className="fui:truncate">
								{describePeriod(value, placeholder, withTime)}
							</span>
						</Button>
					}
				/>
				<PopoverContent align="start" className="fui:w-auto fui:p-0">
					<Calendar
						mode="range"
						numberOfMonths={2}
						// With two months side by side, outside days would show the
						// overlap twice: an end day highlighted in both grids.
						showOutsideDays={false}
						defaultMonth={value?.from ?? value?.to}
						selected={empty ? undefined : { from: value?.from, to: value?.to }}
						onSelect={(range) =>
							onValueChange(
								range?.from || range?.to
									? orderPeriod(
											{
												from: pickedDay("from", range.from),
												to: pickedDay("to", range.to),
											},
											"from",
										)
									: undefined,
							)
						}
					/>
					{withTime ? (
						<div className="fui:flex fui:items-end fui:gap-3 fui:border-t fui:px-3 fui:py-2">
							<FilterPeriodTime
								label="Start time"
								edge="from"
								value={value?.from}
								onValueChange={(from) =>
									onValueChange(orderPeriod({ ...value, from }, "from"))
								}
							/>
							<FilterPeriodTime
								label="End time"
								edge="to"
								value={value?.to}
								onValueChange={(to) =>
									onValueChange(orderPeriod({ ...value, to }, "to"))
								}
							/>
							{empty ? null : (
								<Button
									type="button"
									variant="ghost"
									size="xs"
									className="fui:mb-1 fui:ml-auto"
									onClick={() => onValueChange(undefined)}
								>
									<XIcon />
									Clear
								</Button>
							)}
						</div>
					) : empty ? null : (
						<div className="fui:flex fui:justify-end fui:border-t fui:px-3 fui:py-2">
							<Button
								type="button"
								variant="ghost"
								size="xs"
								onClick={() => onValueChange(undefined)}
							>
								<XIcon />
								Clear
							</Button>
						</div>
					)}
				</PopoverContent>
			</Popover>
		</FilterField>
	);
}

/**
 * Boolean filter.
 *
 * Its caption follows the box rather than sitting above it: a checkbox reads
 * as "[x] Active only", and a label overhead would detach the words from the
 * control they toggle. The height matches the controls beside it so the shared
 * bottom edge still holds.
 *
 * `variant="pill"` is a one-click quick filter for a table's toolbar: a
 * rounded toggle button (`aria-pressed`) that is outlined when off and filled
 * in the primary colour, with a check, when on. Same props, same height.
 */
function FilterToggle({
	label,
	checked,
	onCheckedChange,
	variant = "checkbox",
}: {
	label: string;
	checked: boolean;
	onCheckedChange: (checked: boolean) => void;
	variant?: "checkbox" | "pill";
}) {
	const id = React.useId();
	const size = useFilterSize();

	if (variant === "pill") {
		return (
			<Toggle
				data-slot="filter-toggle"
				data-variant="pill"
				size={size}
				pressed={checked}
				onPressedChange={(pressed) => onCheckedChange(pressed)}
				// On, the pill takes the brand blue of the other picked controls
				// (`accent-highlight`, chart-3), like a checked checkbox or switch.
				// `font-normal` matches the dropdowns beside it ("Validity: Any");
				// Toggle's own medium weight made the pills read heavier.
				// The 8px control radius of the selects and buttons beside it
				// (`rounded-4xl`); full rounding is for tags and chips. Was
				// `rounded-full`.
				className="fui:rounded-4xl fui:border fui:border-border fui:bg-card fui:font-normal fui:text-foreground fui:hover:bg-tertiary fui:aria-pressed:border-accent-highlight fui:aria-pressed:bg-accent-highlight fui:aria-pressed:text-accent-highlight-foreground fui:aria-pressed:hover:bg-accent-highlight/90"
			>
				{checked ? <CheckIcon data-icon="inline-start" /> : null}
				{label}
			</Toggle>
		);
	}

	return (
		<div
			data-slot="filter-toggle"
			className={cn(
				"fui:flex fui:items-center fui:gap-2",
				filterControlHeight[size],
			)}
		>
			<Checkbox
				id={id}
				checked={checked}
				onCheckedChange={(next) => onCheckedChange(!!next)}
			/>
			<Label
				htmlFor={id}
				className="fui:text-sm fui:font-normal fui:whitespace-nowrap"
			>
				{label}
			</Label>
		</div>
	);
}

/**
 * A single choice between a few options, for a toolbar: a light pill track
 * with the options side by side, the picked one tinted. One option is always
 * picked; picking it again changes nothing. A `count` shows after its label
 * in brackets, "All (214)". `label` names the group for assistive tech.
 */
function FilterSegmented<T extends string>({
	label,
	value,
	onValueChange,
	options,
	className,
}: {
	label: string;
	value: T;
	onValueChange: (value: T) => void;
	options: ReadonlyArray<FilterOption<T> & { count?: number }>;
	className?: string;
}) {
	const size = useFilterSize();

	return (
		<ToggleGroup
			aria-label={label}
			data-slot="filter-segmented"
			value={[value]}
			onValueChange={(next) => {
				const picked = next.find((option) => option !== value);
				if (picked) onValueChange(picked as T);
			}}
			spacing={0.5}
			className={cn(
				// The same track as `TabsList`: 8px outside, a 2px inset and 6px
				// on the options. Was `rounded-full` with round options.
				"fui:items-stretch fui:rounded-4xl fui:border fui:border-input fui:bg-background fui:p-0.5",
				filterControlHeight[size],
				className,
			)}
		>
			{options.map((option) => (
				<ToggleGroupItem
					key={option.value}
					value={option.value}
					className="fui:h-auto fui:min-w-0 fui:rounded-md fui:px-3 fui:font-normal fui:aria-pressed:font-medium fui:aria-pressed:text-tertiary-foreground"
				>
					{option.label}
					{option.count !== undefined ? (
						<span className="fui:text-muted-foreground fui:tabular-nums">
							({option.count.toLocaleString()})
						</span>
					) : null}
				</ToggleGroupItem>
			))}
		</ToggleGroup>
	);
}

/**
 * The less-used filters behind one "More filters" button, for a table card's
 * toolbar (`FilterBar variant="toolbar"`, in its `actions`).
 *
 * The children are ordinary filter fields (`FilterSelect`, `FilterMultiSelect`,
 * `FilterDateRange`, …), stacked with their labels in a popover. They apply on
 * change as they do in a bar. `activeCount`, the number of these filters in
 * effect, shows as a badge on the button, so hidden filters are not
 * forgotten; pair it with `FilterChip`s in the bar's `active` line. `onReset`
 * adds a "Clear filters" action to the popover while any is active.
 */
function FilterPopover({
	children,
	activeCount = 0,
	onReset,
	// [filter concept] "More filters": the popover holds only the secondary
	// filters; the ones a list is read by stay visible in the bar. Was
	// "Filters".
	label = "More filters",
}: {
	children: React.ReactNode;
	activeCount?: number;
	onReset?: () => void;
	label?: string;
}) {
	const size = useFilterSize();

	return (
		<Popover>
			<PopoverTrigger
				render={
					// Outlined at rest, tinted only while one of its filters is in
					// effect: the tint says "a value is set". Was always `secondary`.
					<Button
						variant={activeCount > 0 ? "secondary" : "outline"}
						size={size}
						aria-label={
							activeCount > 0 ? `${label}, ${activeCount} active` : undefined
						}
					>
						<FunnelSimpleIcon data-icon="inline-start" />
						{label}
						{activeCount > 0 ? (
							<span
								data-slot="filter-popover-count"
								className="fui:inline-flex fui:h-5 fui:min-w-5 fui:items-center fui:justify-center fui:rounded-full fui:bg-primary fui:px-1.5 fui:text-xs fui:text-primary-foreground fui:tabular-nums"
							>
								{activeCount}
							</span>
						) : null}
					</Button>
				}
			/>
			<PopoverContent align="end" className="fui:w-80">
				{/* Fields here are not in the toolbar: full width, labels shown. */}
				<FilterToolbarContext.Provider value={false}>
					<div
						data-slot="filter-popover-fields"
						className="fui:flex fui:flex-col fui:gap-3"
					>
						{children}
					</div>
					{onReset && activeCount > 0 ? (
						<div className="fui:flex fui:justify-end">
							<FilterReset active onReset={onReset} />
						</div>
					) : null}
				</FilterToolbarContext.Provider>
			</PopoverContent>
		</Popover>
	);
}

/**
 * One filter in effect, shown outside the popover that set it: its name, its
 * value and a button that removes it. Belongs in `FilterBar`'s `active` line.
 */
function FilterChip({
	label,
	value,
	onRemove,
}: {
	label: string;
	value: React.ReactNode;
	onRemove: () => void;
}) {
	return (
		<span
			data-slot="filter-chip"
			className="fui:inline-flex fui:h-7 fui:items-center fui:gap-1 fui:rounded-full fui:bg-tertiary fui:pr-1 fui:pl-2.5 fui:text-xs fui:text-tertiary-foreground"
		>
			<span>
				<span className="fui:opacity-70">{label}:</span>{" "}
				<span className="fui:font-medium">{value}</span>
			</span>
			<button
				type="button"
				onClick={onRemove}
				aria-label={`Remove filter: ${label}`}
				className="fui:inline-flex fui:size-5 fui:items-center fui:justify-center fui:rounded-full fui:outline-none fui:hover:bg-foreground/10 fui:focus-visible:ring-2 fui:focus-visible:ring-ring"
			>
				<XIcon className="fui:size-3" />
			</button>
		</span>
	);
}

/**
 * The result count at the start of `FilterBar`'s `active` line: "53 rules".
 * `one` and `many` are the noun in singular and plural.
 */
function FilterCount({
	value,
	one,
	many,
}: {
	value: number;
	one: string;
	many: string;
}) {
	return (
		<span
			data-slot="filter-count"
			className="fui:text-sm fui:text-muted-foreground"
		>
			<span className="fui:font-medium fui:text-foreground fui:tabular-nums">
				{value.toLocaleString()}
			</span>{" "}
			{value === 1 ? one : many}
		</span>
	);
}

/**
 * The list's sort order as an icon button beside the table's Columns button:
 * up-and-down arrows (not the funnel, which is filtering) that open a menu
 * of `options` (each a sortable column with its
 * direction, in words, e.g. "Valid from, earliest first"). The tooltip and
 * the accessible name say the current order, so it reads without opening.
 * Keep it in sync with the column headers: they change the same state. Pass
 * it as `DataTable`'s `toolbarEnd`, so it stays beside the Columns button.
 */
function FilterSort<T extends string>({
	value,
	onValueChange,
	options,
	label = "Sort",
	defaultValue,
}: {
	value: T;
	onValueChange: (value: T) => void;
	options: ReadonlyArray<FilterOption<T>>;
	label?: string;
	/**
	 * The list's own order. While `value` differs the button is tinted, as a
	 * set filter is; at the default it is outlined. Defaults to the first
	 * option.
	 */
	defaultValue?: T;
}) {
	const size = useFilterSize();
	const sorted = value !== (defaultValue ?? options[0]?.value);
	const current = options.find((option) => option.value === value)?.label;
	const name = current ? `${label}: ${current}` : label;

	return (
		<DropdownMenu>
			<Tooltip>
				<DropdownMenuTrigger
					render={
						<TooltipTrigger
							render={
								<Button
									data-slot="filter-sort"
									// Tinted only when the order differs from the default.
									// Was always `secondary`.
									variant={sorted ? "secondary" : "outline"}
									size={size === "sm" ? "icon-sm" : "icon"}
									aria-label={name}
								>
									<ArrowsDownUpIcon />
								</Button>
							}
						/>
					}
				/>
				<TooltipContent>{name}</TooltipContent>
			</Tooltip>
			<DropdownMenuContent align="end" className="fui:w-56">
				<DropdownMenuGroup>
					<DropdownMenuLabel>{label}</DropdownMenuLabel>
				</DropdownMenuGroup>
				<DropdownMenuSeparator />
				<DropdownMenuRadioGroup
					value={value}
					onValueChange={(next) => onValueChange(next as T)}
				>
					{options.map((option) => (
						<DropdownMenuRadioItem key={option.value} value={option.value}>
							{option.label}
						</DropdownMenuRadioItem>
					))}
				</DropdownMenuRadioGroup>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}

/**
 * Clears every filter at once.
 *
 * Rendered only when something is actually filtered: where filters apply on
 * change it is easy to narrow a result and have no obvious way back, while a
 * permanently visible "Clear" is another dead control in the row.
 */
function FilterReset({
	active,
	onReset,
	label = "Clear filters",
}: {
	active: boolean;
	onReset: () => void;
	label?: string;
}) {
	const size = useFilterSize();

	if (!active) return null;

	return (
		<Button type="button" variant="ghost" size={size} onClick={onReset}>
			<XIcon />
			{label}
		</Button>
	);
}

export {
	FilterBar,
	FilterChip,
	FilterCount,
	FilterPopover,
	FilterDateRange,
	FilterField,
	FilterLabelSpacer,
	FilterMultiSelect,
	type FilterOption,
	type FilterPeriod,
	FilterReset,
	FilterSearch,
	FilterSegmented,
	FilterSelect,
	type FilterSize,
	FilterSort,
	FilterToggle,
};
