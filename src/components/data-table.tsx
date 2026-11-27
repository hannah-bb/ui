import {
	ArrowDownIcon,
	ArrowUpIcon,
	CaretUpDownIcon,
	ColumnsIcon,
	MagnifyingGlassIcon,
} from "@phosphor-icons/react";
import {
	type Column,
	type ColumnDef,
	type ColumnFiltersState,
	type ColumnVisibilityState,
	columnFilteringFeature,
	columnVisibilityFeature,
	createColumnHelper,
	createFilteredRowModel,
	createPaginatedRowModel,
	createSortedRowModel,
	filterFn_includesString,
	globalFilteringFeature,
	type PaginationState,
	type ReactTable,
	type Row,
	type RowSelectionState,
	rowPaginationFeature,
	rowSelectionFeature,
	rowSortingFeature,
	type SortingState,
	sortFn_alphanumeric,
	sortFn_datetime,
	sortFn_text,
	tableFeatures,
	useTable,
} from "@tanstack/react-table";
import { cn } from "cn";
import * as React from "react";

import { Alert, AlertAction, AlertDescription } from "@/components/alert";
import { Button } from "@/components/button";
import { Checkbox } from "@/components/checkbox";
import {
	DropdownMenu,
	DropdownMenuCheckboxItem,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/dropdown-menu";
import { FilterLabelSpacer } from "@/components/filters";
import {
	InputGroup,
	InputGroupAddon,
	InputGroupInput,
} from "@/components/input-group";
import { DEFAULT_PAGE_SIZE, PaginationPager } from "@/components/pagination";
import { Skeleton } from "@/components/skeleton";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/table";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/tooltip";

const dataTableFeatures = tableFeatures({
	columnFilteringFeature,
	columnVisibilityFeature,
	globalFilteringFeature,
	rowPaginationFeature,
	rowSelectionFeature,
	rowSortingFeature,
	filteredRowModel: createFilteredRowModel(),
	paginatedRowModel: createPaginatedRowModel(),
	sortedRowModel: createSortedRowModel(),
	filterFns: { includesString: filterFn_includesString },
	sortFns: {
		alphanumeric: sortFn_alphanumeric,
		datetime: sortFn_datetime,
		text: sortFn_text,
	},
});

type DataTableFeatures = typeof dataTableFeatures;

// biome-ignore lint/suspicious/noExplicitAny: column values are intentionally unconstrained.
type DataTableColumnDef<TData extends Record<string, any>> = ColumnDef<
	DataTableFeatures,
	TData,
	// biome-ignore lint/suspicious/noExplicitAny: matches TanStack's own TValue default.
	any
>;

// biome-ignore lint/suspicious/noExplicitAny: mirrors TanStack's RowData constraint.
type DataTableRow<TData extends Record<string, any>> = Row<
	DataTableFeatures,
	TData
>;

// biome-ignore lint/suspicious/noExplicitAny: mirrors TanStack's RowData constraint.
type DataTableInstance<TData extends Record<string, any>> = ReactTable<
	DataTableFeatures,
	TData
>;

// biome-ignore lint/suspicious/noExplicitAny: mirrors TanStack's RowData constraint.
function createDataTableColumnHelper<TData extends Record<string, any>>() {
	return createColumnHelper<DataTableFeatures, TData>();
}

type DataTableColumnHeaderProps<
	// biome-ignore lint/suspicious/noExplicitAny: mirrors TanStack's RowData constraint.
	TData extends Record<string, any>,
	TValue,
> = React.ComponentProps<"div"> & {
	column: Column<DataTableFeatures, TData, TValue>;
	title: string;
	align?: "start" | "end";
	/** Explains the column in a tooltip. */
	hint?: string;
};

function DataTableColumnHeader<
	// biome-ignore lint/suspicious/noExplicitAny: mirrors TanStack's RowData constraint.
	TData extends Record<string, any>,
	TValue,
>({
	column,
	title,
	align = "start",
	hint,
	className,
	...props
}: DataTableColumnHeaderProps<TData, TValue>) {
	const sorted = column.getIsSorted();

	if (!column.getCanSort()) {
		return (
			<div
				data-slot="data-table-column-header"
				className={cn(align === "end" && "fui:text-right", className)}
				{...props}
			>
				{hint ? (
					<Tooltip>
						<TooltipTrigger
							type="button"
							className="fui:cursor-help fui:underline fui:decoration-dotted fui:underline-offset-4"
						>
							{title}
						</TooltipTrigger>
						<TooltipContent>{hint}</TooltipContent>
					</Tooltip>
				) : (
					title
				)}
			</div>
		);
	}

	const Icon =
		sorted === "asc"
			? ArrowUpIcon
			: sorted === "desc"
				? ArrowDownIcon
				: CaretUpDownIcon;

	const sortButton = (
		<Button
			variant="ghost"
			size="sm"
			onClick={column.getToggleSortingHandler()}
			aria-label={
				sorted === "asc"
					? `${title}, sorted ascending`
					: sorted === "desc"
						? `${title}, sorted descending`
						: `${title}, not sorted`
			}
			// The sorted column looks like the active navigation entry (the
			// sidebar on the canvas background): a white pill (`bg-card`,
			// `rounded-lg`, `shadow-sm`, 12px side padding) and medium weight,
			// without the sidebar's underline. Unsorted columns get the pill at 60% on
			// hover, as an inactive entry does. `-mx-3` takes the padding back,
			// so the title still starts (or, right-aligned, ends) where the cell
			// text does; with `align="end"` the arrow sits before the title.
			// Was an underline only, with the button's padding pulled back by
			// `-mx-2` (4px off).
			className={cn(
				"fui:-mx-3 fui:h-7 fui:gap-1 fui:rounded-lg fui:border-x-0 fui:px-3 fui:has-data-[icon=inline-end]:pr-3 fui:has-data-[icon=inline-start]:pl-3",
				"fui:font-medium fui:no-underline",
				"fui:hover:bg-card/60 fui:dark:hover:bg-card/60 fui:aria-expanded:bg-transparent",
				"fui:data-[sorted=true]:bg-card fui:data-[sorted=true]:shadow-sm fui:data-[sorted=true]:text-foreground fui:data-[sorted=true]:hover:bg-card",
				align === "end" && "fui:flex-row-reverse",
			)}
			data-sorted={sorted !== false}
		>
			<span>{title}</span>
			{/* The up-down caret on every sortable column at 50%, so sorting
			    is visible without hovering; the sorted column shows its arrow.
			    Was the caret on hover and focus only. */}
			<Icon
				data-icon="inline-end"
				className={cn(sorted === false && "fui:opacity-50")}
			/>
		</Button>
	);

	return (
		<div
			data-slot="data-table-column-header"
			className={cn(
				"fui:flex fui:items-center",
				align === "end" && "fui:justify-end",
				className,
			)}
			{...props}
		>
			{hint ? (
				<Tooltip>
					<TooltipTrigger render={sortButton} />
					<TooltipContent>{hint}</TooltipContent>
				</Tooltip>
			) : (
				sortButton
			)}
		</div>
	);
}

/** The padded content of an expanded row, for `renderSubComponent`. */
function DataTableSubPanel({
	title,
	description,
	className,
	children,
}: {
	title?: React.ReactNode;
	description?: React.ReactNode;
	className?: string;
	children: React.ReactNode;
}) {
	return (
		<div
			data-slot="data-table-sub-panel"
			className={cn("fui:space-y-2 fui:px-4 fui:py-3", className)}
		>
			{title ? (
				<p className="fui:text-xs fui:text-muted-foreground">{title}</p>
			) : null}
			{description ? (
				<p className="fui:text-xs fui:text-muted-foreground">{description}</p>
			) : null}
			{children}
		</div>
	);
}

/** Checkbox column. Spread it as the first entry of `columns`. */
function dataTableSelectColumn<
	// biome-ignore lint/suspicious/noExplicitAny: mirrors TanStack's RowData constraint.
	TData extends Record<string, any>,
>(): DataTableColumnDef<TData> {
	return {
		id: "select",
		enableSorting: false,
		enableHiding: false,
		header: ({ table }) => (
			<Checkbox
				checked={table.getIsAllPageRowsSelected()}
				indeterminate={
					table.getIsSomePageRowsSelected() && !table.getIsAllPageRowsSelected()
				}
				onCheckedChange={(value) =>
					table.toggleAllPageRowsSelected(value === true)
				}
				aria-label="Select all rows on this page"
			/>
		),
		cell: ({ row }) => (
			<Checkbox
				checked={row.getIsSelected()}
				disabled={!row.getCanSelect()}
				onCheckedChange={(value) => row.toggleSelected(value === true)}
				aria-label={`Select row ${row.id}`}
			/>
		),
	};
}

// biome-ignore lint/suspicious/noExplicitAny: mirrors TanStack's RowData constraint.
type DataTableProps<TData extends Record<string, any>> = Omit<
	React.ComponentProps<"div">,
	"children"
> & {
	columns: Array<DataTableColumnDef<TData>>;
	data: TData[];
	/** Stable row identity — required for selection to survive sorting. */
	getRowId?: (row: TData, index: number) => string;
	/** Show the search field. Pass a string to override the placeholder. */
	searchable?: boolean | string;
	/** Show the column visibility menu. */
	hideableColumns?: boolean;
	/**
	 * Height of the toolbar's own controls — the search field and the column
	 * menu. Match it to the `size` of a `FilterBar` passed as `toolbar`, so
	 * every control on that row shares a bottom edge.
	 */
	toolbarSize?: "default" | "sm";
	/**
	 * `card` puts the toolbar, the table and the pagination in one bordered,
	 * rounded box (`rounded-2xl`), with a tinted header row and the pagination
	 * as its footer: for a listing that is the page's main content. `default`,
	 * a bordered table with the toolbar and pagination outside it, suits a
	 * table that already sits in a card, such as a `SectionCard`.
	 */
	variant?: "default" | "card";
	/** Show pagination controls. Pass `false` to render every row. */
	pageSize?: number | false;
	pageSizeOptions?: number[];
	enableRowSelection?: boolean;
	onRowSelectionChange?: (rows: TData[]) => void;
	/** Rendered in place of the table body when there are no matching rows. */
	empty?: React.ReactNode;
	/** Shows placeholder rows while there are no rows yet; rows already shown stay during a refetch. */
	loading?: boolean;
	loadingRows?: number;
	/**
	 * A failed load, shown in place of the rows as a destructive alert, so it
	 * is not mistaken for an empty list ("No results."). Takes precedence over
	 * `loading` and `empty`. Pass the message; nothing or `false` hides it.
	 */
	error?: React.ReactNode;
	/** Shows a button beside `error` that runs it, typically a refetch. */
	onRetry?: () => void;
	retryLabel?: React.ReactNode;
	/** Extra controls rendered in the toolbar, after the search field. */
	toolbar?: React.ReactNode;
	/**
	 * Table-level controls at the toolbar's end, right before the column menu
	 * (a `FilterSort`, say). They stay beside it when the filters wrap.
	 */
	toolbarEnd?: React.ReactNode;
	/** Optional detail row rendered directly below each data row. */
	renderSubComponent?: (row: DataTableRow<TData>) => React.ReactNode;

	/* ------------------------------ server-driven ----------------------------- */
	/*
	 * Each of the three concerns below is controlled when its state prop is
	 * passed, and the table then stops doing that work itself — TanStack's
	 * `manualSorting` / `manualPagination` / `manualFiltering`. Leave them out
	 * and everything happens client-side over `data`, as before.
	 *
	 * This is what a table whose rows come back a page at a time needs: sorting
	 * or filtering the rows already fetched would only reorder the current
	 * window while presenting it as the whole result.
	 */

	/**
	 * Sort state owned by the caller. Implies the sort is the server's, unless
	 * `manualSorting` says otherwise.
	 */
	sorting?: SortingState;
	onSortingChange?: (sorting: SortingState) => void;
	/**
	 * Page state owned by the caller. Implies paging is the server's, unless
	 * `manualPagination` says otherwise.
	 */
	pagination?: PaginationState;
	onPaginationChange?: (pagination: PaginationState) => void;
	/**
	 * Total unpaged rows, as reported by the server. Required alongside
	 * `pagination` — without it the table cannot know how many pages exist, and
	 * "Next" would stop working after the first one.
	 */
	rowCount?: number;
	/**
	 * Search term owned by the caller. Implies filtering is the server's, unless
	 * `manualFiltering` says otherwise.
	 */
	globalFilter?: string;
	onGlobalFilterChange?: (value: string) => void;

	/*
	 * Who does the work, when that is not the same question as who holds the
	 * state. Each defaults to "the server" when the matching state prop is
	 * passed, which is the common case.
	 *
	 * Set one to `false` alongside its state prop for a table that holds the
	 * complete result but keeps the state elsewhere — a listing that persists
	 * its search in the URL, say. The table then still sorts, filters and pages
	 * its rows itself, and the caller only stores the state.
	 */
	manualSorting?: boolean;
	manualPagination?: boolean;
	manualFiltering?: boolean;
};

function DataTable<
	// biome-ignore lint/suspicious/noExplicitAny: mirrors TanStack's RowData constraint.
	TData extends Record<string, any>,
>({
	columns,
	data,
	getRowId,
	searchable = false,
	hideableColumns = false,
	toolbarSize = "default",
	variant = "default",
	pageSize = DEFAULT_PAGE_SIZE,
	pageSizeOptions = [5, 10, 20, 50],
	enableRowSelection = false,
	onRowSelectionChange,
	empty = "No results.",
	loading = false,
	loadingRows = 5,
	error,
	onRetry,
	retryLabel = "Try again",
	toolbar,
	toolbarEnd,
	renderSubComponent,
	className,
	sorting: sortingProp,
	onSortingChange: onSortingChangeProp,
	pagination: paginationProp,
	onPaginationChange: onPaginationChangeProp,
	rowCount,
	globalFilter: globalFilterProp,
	onGlobalFilterChange: onGlobalFilterChangeProp,
	manualSorting: manualSortingProp,
	manualPagination: manualPaginationProp,
	manualFiltering: manualFilteringProp,
	...props
}: DataTableProps<TData>) {
	const [sorting, setSorting] = React.useState<SortingState>([]);
	const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>(
		[],
	);
	const [globalFilter, setGlobalFilter] = React.useState("");
	const [columnVisibility, setColumnVisibility] =
		React.useState<ColumnVisibilityState>({});
	const [rowSelection, setRowSelection] = React.useState<RowSelectionState>({});
	const [pagination, setPagination] = React.useState<PaginationState>({
		pageIndex: 0,
		pageSize: pageSize === false ? Infinity : pageSize,
	});

	// Server-driven by default whenever the caller holds the state, but a
	// caller with the complete result can opt back out.
	const manualSorting = manualSortingProp ?? sortingProp !== undefined;
	const manualPagination = manualPaginationProp ?? paginationProp !== undefined;
	const manualFiltering = manualFilteringProp ?? globalFilterProp !== undefined;

	/**
	 * TanStack hands updaters through as `T | ((old: T) => T)`, so resolve them
	 * against the current value before calling the caller's plain setter.
	 */
	const resolve = <T,>(updater: T | ((old: T) => T), current: T): T =>
		typeof updater === "function"
			? (updater as (old: T) => T)(current)
			: updater;

	const table = useTable({
		features: dataTableFeatures,
		columns,
		data,
		getRowId,
		enableRowSelection,
		manualSorting,
		manualPagination,
		manualFiltering,
		// Only meaningful under `manualPagination`; TanStack derives it from the
		// row count otherwise.
		rowCount: manualPagination ? rowCount : undefined,
		state: {
			sorting: sortingProp ?? sorting,
			columnFilters,
			globalFilter: globalFilterProp ?? globalFilter,
			columnVisibility,
			rowSelection,
			pagination: paginationProp ?? pagination,
		},
		onSortingChange: (updater) => {
			if (onSortingChangeProp) {
				onSortingChangeProp(resolve(updater, sortingProp ?? sorting));
				return;
			}
			setSorting(updater);
		},
		onColumnFiltersChange: setColumnFilters,
		onGlobalFilterChange: (updater) => {
			if (onGlobalFilterChangeProp) {
				onGlobalFilterChangeProp(resolve(updater, globalFilterProp ?? ""));
				return;
			}
			setGlobalFilter(updater);
		},
		onColumnVisibilityChange: setColumnVisibility,
		onRowSelectionChange: setRowSelection,
		onPaginationChange: (updater) => {
			if (onPaginationChangeProp) {
				onPaginationChangeProp(resolve(updater, paginationProp ?? pagination));
				return;
			}
			setPagination(updater);
		},
	});

	const selectedRows = table.getSelectedRowModel().rows;

	// biome-ignore lint/correctness/useExhaustiveDependencies: rowSelection is the trigger; the table instance is recreated every render.
	React.useEffect(() => {
		onRowSelectionChange?.(
			selectedRows.map((row: DataTableRow<TData>) => row.original),
		);
	}, [rowSelection]);

	const rows = table.getRowModel().rows;
	const showToolbar =
		searchable !== false || hideableColumns || !!toolbar || !!toolbarEnd;
	const card = variant === "card";
	// No footer when every row fits even the smallest page: there is nothing
	// to page through or resize. Only when the total is known (under server
	// paging that takes `rowCount`) and on the first page, so a reader is never
	// left on an empty later page without a way back.
	const totalRows =
		manualPagination && rowCount === undefined
			? undefined
			: table.getRowCount();
	const fitsSmallestPage =
		totalRows !== undefined &&
		pageSizeOptions.length > 0 &&
		totalRows <= Math.min(...pageSizeOptions) &&
		table.state.pagination.pageIndex === 0;
	const pager = pageSize !== false && !fitsSmallestPage && (
		<PaginationPager
			page={table.state.pagination.pageIndex + 1}
			pageCount={table.getPageCount()}
			onPageChange={(page) => table.setPageIndex(page - 1)}
			pageSize={table.state.pagination.pageSize}
			pageSizeOptions={pageSizeOptions}
			onPageSizeChange={(size) => table.setPageSize(size)}
		/>
	);

	return (
		<div
			data-slot="data-table"
			data-variant={variant}
			className={cn(
				card
					? "fui:flex fui:flex-col fui:overflow-hidden fui:rounded-2xl fui:border fui:bg-card"
					: "fui:flex fui:flex-col fui:gap-3",
				className,
			)}
			{...props}
		>
			{showToolbar && (
				// The column menu sits outside the wrapping container so it stays put
				// when the filters wrap.
				<div
					className={cn(
						"fui:group/toolbar fui:flex fui:items-start fui:gap-6",
						card && "fui:p-3",
					)}
				>
					<div className="fui:flex fui:min-w-0 fui:flex-1 fui:flex-wrap fui:items-end fui:gap-2">
						{searchable !== false && (
							<InputGroup
								className={cn(
									"fui:w-full",
									card ? "fui:sm:w-70" : "fui:sm:w-64",
									toolbarSize === "sm" && "fui:h-8",
								)}
							>
								<InputGroupAddon>
									<MagnifyingGlassIcon />
								</InputGroupAddon>
								<InputGroupInput
									value={globalFilter}
									onChange={(event) => setGlobalFilter(event.target.value)}
									placeholder={
										typeof searchable === "string" ? searchable : "Search…"
									}
									aria-label="Search table"
								/>
							</InputGroup>
						)}
						{toolbar}
					</div>
					{/* The end group (toolbarEnd, then the column menu) shares one
					    row, so it never splits when the filters wrap. */}
					{(toolbarEnd || hideableColumns) && (
						<div
							data-slot="data-table-toolbar-end"
							className="fui:flex fui:shrink-0 fui:items-end fui:gap-2"
						>
							{toolbarEnd}
							{hideableColumns && (
								<div className="fui:flex fui:shrink-0 fui:flex-col fui:gap-1">
									{/* Only beside a visible field label: a toolbar-style bar's
								    search keeps its label for assistive tech only. */}
									<FilterLabelSpacer className="fui:hidden fui:group-has-[[data-slot=filter-field]:not([data-label-hidden])]/toolbar:block" />
									{/* An icon button with a tooltip, as the toolbar's other
								    table-level action. Was an outline button labelled
								    "Columns". */}
									<DropdownMenu>
										<Tooltip>
											<DropdownMenuTrigger
												render={
													<TooltipTrigger
														render={
															// Tinted only while a column is hidden; outlined
															// at rest. Was always `secondary`.
															<Button
																variant={
																	table
																		.getAllColumns()
																		.some(
																			(column) =>
																				column.getCanHide() &&
																				!column.getIsVisible(),
																		)
																		? "secondary"
																		: "outline"
																}
																size={toolbarSize === "sm" ? "icon-sm" : "icon"}
																aria-label="Columns"
															>
																<ColumnsIcon />
															</Button>
														}
													/>
												}
											/>
											<TooltipContent>Columns</TooltipContent>
										</Tooltip>
										<DropdownMenuContent align="end" className="fui:w-44">
											<DropdownMenuGroup>
												<DropdownMenuLabel>Toggle columns</DropdownMenuLabel>
											</DropdownMenuGroup>
											<DropdownMenuSeparator />
											<DropdownMenuGroup>
												{table
													.getAllColumns()
													.filter((column) => column.getCanHide())
													.map((column) => (
														<DropdownMenuCheckboxItem
															key={column.id}
															checked={column.getIsVisible()}
															onCheckedChange={(value) =>
																column.toggleVisibility(!!value)
															}
															onSelect={(event) => event.preventDefault()}
															className="fui:capitalize"
														>
															{column.id}
														</DropdownMenuCheckboxItem>
													))}
											</DropdownMenuGroup>
										</DropdownMenuContent>
									</DropdownMenu>
								</div>
							)}
						</div>
					)}
				</div>
			)}

			<div
				className={cn(
					!card && "fui:overflow-hidden fui:rounded-lg fui:border fui:bg-card",
				)}
			>
				<Table aria-busy={loading || undefined}>
					<TableHeader
						className={cn(card && "fui:bg-muted fui:[&_tr]:border-b-0")}
					>
						{table.getHeaderGroups().map((headerGroup) => (
							<TableRow key={headerGroup.id}>
								{headerGroup.headers.map((header) => (
									<TableHead
										key={header.id}
										colSpan={header.colSpan}
										aria-sort={
											header.column.getIsSorted() === "asc"
												? "ascending"
												: header.column.getIsSorted() === "desc"
													? "descending"
													: undefined
										}
									>
										{header.isPlaceholder ? null : (
											<table.FlexRender header={header} />
										)}
									</TableHead>
								))}
							</TableRow>
						))}
					</TableHeader>
					<TableBody>
						{error !== undefined && error !== null && error !== false ? (
							<TableRow className="fui:hover:bg-transparent">
								<TableCell
									colSpan={table.getAllLeafColumns().length}
									className="fui:p-4 fui:whitespace-normal"
								>
									<Alert data-slot="data-table-error" variant="destructive">
										<AlertDescription>{error}</AlertDescription>
										{onRetry ? (
											<AlertAction>
												<Button variant="outline" size="sm" onClick={onRetry}>
													{retryLabel}
												</Button>
											</AlertAction>
										) : null}
									</Alert>
								</TableCell>
							</TableRow>
						) : loading && rows.length === 0 ? (
							Array.from({ length: loadingRows }, (_, index) => (
								// biome-ignore lint/suspicious/noArrayIndexKey: static list
								<TableRow key={index} className="fui:hover:bg-transparent">
									{table.getVisibleLeafColumns().map((column, columnIndex) => (
										<TableCell key={column.id}>
											<Skeleton className="fui:h-4 fui:w-full fui:max-w-32 fui:rounded" />
											{index === 0 && columnIndex === 0 ? (
												<span className="fui:sr-only">Loading…</span>
											) : null}
										</TableCell>
									))}
								</TableRow>
							))
						) : rows.length === 0 ? (
							<TableRow className="fui:hover:bg-transparent">
								<TableCell
									colSpan={table.getAllLeafColumns().length}
									className="fui:h-28 fui:text-center fui:text-muted-foreground"
								>
									{empty}
								</TableCell>
							</TableRow>
						) : (
							rows.map((row: DataTableRow<TData>) => {
								const subComponent = renderSubComponent?.(row);

								return (
									<React.Fragment key={row.id}>
										<TableRow
											data-state={row.getIsSelected() ? "selected" : undefined}
										>
											{row.getVisibleCells().map((cell) => (
												<TableCell key={cell.id}>
													<table.FlexRender cell={cell} />
												</TableCell>
											))}
										</TableRow>
										{subComponent && (
											<TableRow className="fui:hover:bg-transparent">
												<TableCell
													colSpan={row.getVisibleCells().length}
													className="fui:bg-muted/50 fui:p-0"
												>
													{subComponent}
												</TableCell>
											</TableRow>
										)}
									</React.Fragment>
								);
							})
						)}
					</TableBody>
				</Table>
			</div>

			{pager &&
				(card ? (
					<div data-slot="data-table-footer" className="fui:border-t fui:p-3">
						{pager}
					</div>
				) : (
					pager
				))}
		</div>
	);
}

export {
	createDataTableColumnHelper,
	DataTableSubPanel,
	DataTable,
	type DataTableColumnDef,
	DataTableColumnHeader,
	type DataTableFeatures,
	type DataTableInstance,
	type DataTableProps,
	type DataTableRow,
	dataTableFeatures,
	dataTableSelectColumn,
};
