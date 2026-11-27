import { DownloadIcon } from "@phosphor-icons/react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { endOfDay } from "date-fns";
import * as React from "react";

import { Button } from "../components/button";
import {
	createDataTableColumnHelper,
	DataTable,
	DataTableColumnHeader,
} from "../components/data-table";
import {
	FilterBar,
	FilterChip,
	FilterDateRange,
	FilterMultiSelect,
	type FilterOption,
	type FilterPeriod,
	FilterPopover,
	FilterReset,
	FilterSearch,
	FilterSegmented,
	FilterSelect,
	type FilterSize,
	FilterSort,
	FilterToggle,
} from "../components/filters";
import {
	BooleanCell,
	cellLinkClassName,
	IdCell,
	TagCell,
} from "../components/table-cells";
import { formatDate } from "../lib/format";

type Status = "active" | "draft" | "archived";

type Product = {
	id: string;
	name: string;
	brand: string;
	status: Status;
	discountable: boolean;
	importedAt: Date;
};

const products: Product[] = [
	{
		id: "SKU-101039267",
		name: "Trail running shoe",
		brand: "FancyBrand",
		status: "active",
		discountable: true,
		importedAt: new Date("2026-09-17T15:31:33Z"),
	},
	{
		id: "SKU-101039268",
		name: "Merino base layer",
		brand: "Northwise",
		status: "active",
		discountable: false,
		importedAt: new Date("2026-09-12T09:04:10Z"),
	},
	{
		id: "SKU-101039271",
		name: "Packable rain jacket",
		brand: "FancyBrand",
		status: "draft",
		discountable: true,
		importedAt: new Date("2026-09-03T11:48:52Z"),
	},
	{
		id: "SKU-101039275",
		name: "Insulated bottle",
		brand: "Hydra",
		status: "active",
		discountable: true,
		importedAt: new Date("2026-08-28T07:15:00Z"),
	},
	{
		id: "SKU-101039280",
		name: "Hiking poles",
		brand: "Northwise",
		status: "archived",
		discountable: false,
		importedAt: new Date("2026-08-14T13:22:41Z"),
	},
	{
		id: "SKU-101039284",
		name: "Daypack 22L",
		brand: "Hydra",
		status: "draft",
		discountable: false,
		importedAt: new Date("2026-08-02T16:09:27Z"),
	},
];

const brandOptions: FilterOption<string>[] = [
	{ value: "FancyBrand", label: "FancyBrand" },
	{ value: "Northwise", label: "Northwise" },
	{ value: "Hydra", label: "Hydra" },
];

const statusOptions: FilterOption<Status | "all">[] = [
	{ value: "all", label: "Any status" },
	{ value: "active", label: "Active" },
	{ value: "draft", label: "Draft" },
	{ value: "archived", label: "Archived" },
];

type FilterState = {
	search: string;
	brands: string[];
	status: Status | "all";
	period: FilterPeriod | undefined;
	discountableOnly: boolean;
};

const initialFilters: FilterState = {
	search: "",
	brands: [],
	status: "all",
	period: undefined,
	discountableOnly: false,
};

function isFiltered(filters: FilterState) {
	return (
		filters.search !== "" ||
		filters.brands.length > 0 ||
		filters.status !== "all" ||
		filters.period !== undefined ||
		filters.discountableOnly
	);
}

function applyFilters(rows: Product[], filters: FilterState) {
	const query = filters.search.trim().toLowerCase();
	return rows.filter(
		(product) =>
			(query === "" ||
				product.name.toLowerCase().includes(query) ||
				product.id.toLowerCase().includes(query)) &&
			(filters.brands.length === 0 || filters.brands.includes(product.brand)) &&
			(filters.status === "all" || product.status === filters.status) &&
			(!filters.period?.from || product.importedAt >= filters.period.from) &&
			(!filters.period?.to ||
				product.importedAt <= endOfDay(filters.period.to)) &&
			(!filters.discountableOnly || product.discountable),
	);
}

function ProductFilterBar({
	filters,
	onFiltersChange,
	size,
	actions,
}: {
	filters: FilterState;
	onFiltersChange: (filters: FilterState) => void;
	size?: FilterSize;
	actions?: React.ReactNode;
}) {
	const set = <K extends keyof FilterState>(key: K, value: FilterState[K]) =>
		onFiltersChange({ ...filters, [key]: value });

	return (
		<FilterBar size={size} actions={actions}>
			<FilterSearch
				label="Search"
				placeholder="Name or product ID"
				value={filters.search}
				onValueChange={(value) => set("search", value)}
			/>
			<FilterMultiSelect
				label="Brand"
				placeholder="All brands"
				value={filters.brands}
				onValueChange={(value) => set("brands", value)}
				options={brandOptions}
			/>
			<FilterSelect
				label="Status"
				value={filters.status}
				onValueChange={(value) => set("status", value)}
				options={statusOptions}
			/>
			<FilterDateRange
				label="Imported"
				value={filters.period}
				onValueChange={(period) => set("period", period)}
			/>
			<FilterToggle
				label="Discountable only"
				checked={filters.discountableOnly}
				onCheckedChange={(checked) => set("discountableOnly", checked)}
			/>
			<FilterReset
				active={isFiltered(filters)}
				onReset={() => onFiltersChange(initialFilters)}
			/>
		</FilterBar>
	);
}

function ProductFilters({
	size = "default",
	withActions = false,
	initial = initialFilters,
}: {
	size?: FilterSize;
	withActions?: boolean;
	initial?: FilterState;
}) {
	const [filters, setFilters] = React.useState(initial);

	return (
		<ProductFilterBar
			filters={filters}
			onFiltersChange={setFilters}
			size={size}
			actions={
				withActions ? (
					<Button variant="outline" size={size}>
						<DownloadIcon data-icon="inline-start" />
						Export
					</Button>
				) : undefined
			}
		/>
	);
}

// The same status colours as the TableCells and DataTable stories.
const statusVariant = {
	active: "success",
	draft: "secondary",
	archived: "outline",
} as const;

const column = createDataTableColumnHelper<Product>();

const columns = column.columns([
	column.accessor("id", {
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Product ID" />
		),
		cell: (info) => (
			<a href={`?product=${info.getValue()}`} className={cellLinkClassName}>
				<IdCell>{info.getValue()}</IdCell>
			</a>
		),
		sortFn: "text",
	}),
	column.accessor("name", {
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Name" />
		),
		sortFn: "text",
	}),
	column.accessor("brand", {
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Brand" />
		),
		sortFn: "text",
	}),
	column.accessor("status", {
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Status" />
		),
		cell: (info) => (
			<TagCell
				variant={statusVariant[info.getValue()]}
				className="fui:capitalize"
			>
				{info.getValue()}
			</TagCell>
		),
		sortFn: "text",
	}),
	column.accessor("discountable", {
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Discountable" />
		),
		cell: (info) => (
			<BooleanCell value={info.getValue()} label="Discountable" />
		),
	}),
	column.accessor("importedAt", {
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Imported" />
		),
		cell: (info) => (
			<span className="fui:whitespace-nowrap fui:text-muted-foreground">
				{formatDate(info.getValue())}
			</span>
		),
		sortFn: "datetime",
	}),
]);

function FilteredProductTable({ size = "default" }: { size?: FilterSize }) {
	const [filters, setFilters] = React.useState(initialFilters);
	const rows = React.useMemo(() => applyFilters(products, filters), [filters]);

	return (
		<DataTable
			columns={columns}
			data={rows}
			getRowId={(product) => product.id}
			searchable={false}
			hideableColumns
			toolbarSize={size}
			toolbar={
				<ProductFilterBar
					filters={filters}
					onFiltersChange={setFilters}
					size={size}
				/>
			}
			empty="No products match these filters."
		/>
	);
}

const meta = {
	title: "Forms/Filters",
	component: ProductFilters,
	parameters: {
		layout: "padded",
		docs: {
			description: {
				component:
					"Labelled filter controls laid out by `FilterBar`, whose `size` gives every control the same height.",
			},
		},
	},
	tags: ["autodocs"],
	argTypes: {
		size: {
			control: "select",
			options: ["default", "sm"],
		},
		withActions: { control: "boolean" },
		initial: { table: { disable: true } },
	},
	args: {
		size: "default",
		withActions: false,
	},
} satisfies Meta<typeof ProductFilters>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Small: Story = {
	args: { size: "sm" },
};

export const WithActions: Story = {
	args: { withActions: true },
};

export const Active: Story = {
	args: {
		initial: {
			search: "",
			brands: ["FancyBrand", "Hydra"],
			status: "all",
			period: {
				from: new Date("2026-09-01T00:00:00Z"),
				to: new Date("2026-09-30T00:00:00Z"),
			},
			discountableOnly: true,
		},
	},
};

export const InDataTable: Story = {
	name: "In Data Table",
	render: (args) => <FilteredProductTable size={args.size} />,
};

function ValidityFilter() {
	const [period, setPeriod] = React.useState<FilterPeriod | undefined>({
		from: new Date(2026, 9, 1, 8, 0),
		to: new Date(2026, 9, 31, 23, 59, 59, 999),
	});

	return (
		<FilterBar>
			<FilterDateRange
				label="Valid during"
				withTime
				value={period}
				onValueChange={setPeriod}
			/>
		</FilterBar>
	);
}

export const WithTimeOfDay: Story = {
	name: "With time of day",
	render: () => <ValidityFilter />,
};

/** Boolean filters as one-click pills, for a table card's toolbar. */
function QuickFilterPills() {
	const [activeOnly, setActiveOnly] = React.useState(true);
	const [webshopOnly, setWebshopOnly] = React.useState(false);

	return (
		<div className="fui:flex fui:items-center fui:gap-2">
			<FilterToggle
				variant="pill"
				label="Active only"
				checked={activeOnly}
				onCheckedChange={setActiveOnly}
			/>
			<FilterToggle
				variant="pill"
				label="Webshop only"
				checked={webshopOnly}
				onCheckedChange={setWebshopOnly}
			/>
		</div>
	);
}

export const QuickFilters: Story = {
	name: "Quick filter pills",
	render: () => <QuickFilterPills />,
};

/**
 * A table card's toolbar: search and a quick-filter pill in the row, the
 * other filters behind "More filters", and the ones in effect as chips below.
 */
function ToolbarFilteredProductTable() {
	const [filters, setFilters] = React.useState<FilterState>({
		...initialFilters,
		status: "active",
	});
	const rows = React.useMemo(() => applyFilters(products, filters), [filters]);
	const set = <K extends keyof FilterState>(key: K, value: FilterState[K]) =>
		setFilters((current) => ({ ...current, [key]: value }));
	const statusLabel = statusOptions.find(
		(option) => option.value === filters.status,
	)?.label;
	const hiddenActive = [
		filters.brands.length > 0,
		filters.status !== "all",
		!!filters.period?.from || !!filters.period?.to,
	].filter(Boolean).length;

	const [sort, setSort] = React.useState("imported:desc");
	const sortOptions = [
		{ value: "imported:desc", label: "Imported, newest first" },
		{ value: "imported:asc", label: "Imported, oldest first" },
		{ value: "name:asc", label: "Name, A–Z" },
		{ value: "name:desc", label: "Name, Z–A" },
	];

	return (
		<DataTable
			variant="card"
			columns={columns}
			data={rows}
			getRowId={(product) => product.id}
			searchable={false}
			hideableColumns
			// The sort order, an icon button kept beside the Columns button.
			toolbarEnd={
				<FilterSort
					value={sort}
					onValueChange={setSort}
					options={sortOptions}
				/>
			}
			empty="No products match these filters."
			toolbar={
				<FilterBar
					variant="toolbar"
					actions={
						<FilterPopover
							activeCount={hiddenActive}
							onReset={() =>
								setFilters((current) => ({
									...current,
									brands: [],
									status: "all",
									period: undefined,
								}))
							}
						>
							<FilterMultiSelect
								label="Brand"
								placeholder="All brands"
								value={filters.brands}
								onValueChange={(value) => set("brands", value)}
								options={brandOptions}
							/>
							<FilterSelect
								label="Status"
								value={filters.status}
								onValueChange={(value) => set("status", value)}
								options={statusOptions}
							/>
							<FilterDateRange
								label="Imported"
								value={filters.period}
								onValueChange={(period) => set("period", period)}
							/>
						</FilterPopover>
					}
					active={[
						filters.brands.length > 0 ? (
							<FilterChip
								key="brands"
								label="Brand"
								value={filters.brands.join(", ")}
								onRemove={() => set("brands", [])}
							/>
						) : null,
						filters.status !== "all" ? (
							<FilterChip
								key="status"
								label="Status"
								value={statusLabel}
								onRemove={() => set("status", "all")}
							/>
						) : null,
						filters.period?.from || filters.period?.to ? (
							<FilterChip
								key="period"
								label="Imported"
								value="custom range"
								onRemove={() => set("period", undefined)}
							/>
						) : null,
					]}
				>
					<FilterSearch
						placeholder="Name or product ID"
						value={filters.search}
						onValueChange={(value) => set("search", value)}
					/>
					<FilterToggle
						variant="pill"
						label="Discountable only"
						checked={filters.discountableOnly}
						onCheckedChange={(checked) => set("discountableOnly", checked)}
					/>
					<FilterReset
						active={isFiltered(filters)}
						onReset={() => setFilters(initialFilters)}
					/>
				</FilterBar>
			}
		/>
	);
}

/**
 * A single choice in a toolbar row: `FilterSegmented` with counts, beside a
 * search and a dropdown that names itself inside its button.
 */
function SegmentedToolbar() {
	const [origin, setOrigin] = React.useState<"all" | "system" | "pim">("all");
	const [query, setQuery] = React.useState("");
	const [language, setLanguage] = React.useState<"de" | "fr">("de");

	return (
		<FilterBar variant="toolbar">
			<FilterSearch
				value={query}
				onValueChange={setQuery}
				placeholder="Filter by ID or label…"
			/>
			<FilterSegmented
				label="Origin"
				value={origin}
				onValueChange={setOrigin}
				options={[
					{ value: "all", label: "All", count: 214 },
					{ value: "system", label: "System", count: 4 },
					{ value: "pim", label: "PIM", count: 210 },
				]}
			/>
			<FilterSelect
				label="Language"
				value={language}
				onValueChange={setLanguage}
				options={[
					{ value: "de", label: "German" },
					{ value: "fr", label: "French" },
				]}
			/>
		</FilterBar>
	);
}

export const Segmented: Story = {
	name: "Segmented choice",
	render: () => <SegmentedToolbar />,
};

export const InTableCardToolbar: Story = {
	name: "In a table card toolbar",
	render: () => <ToolbarFilteredProductTable />,
};
