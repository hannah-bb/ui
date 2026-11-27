import { cn } from "cn";
import * as React from "react";

import {
	Card,
	CardAction,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/card";

/**
 * A titled card for one aspect of a record. In a `SectionCardGrid` it takes
 * one column; a card holding a table spans the whole row by itself, and
 * `span="full"` does the same for other wide content (a chart). `span="half"`
 * takes half the row on wide screens, for a pair that needs more room than a
 * third (raw JSON views).
 */
function SectionCard({
	title,
	description,
	action,
	span,
	className,
	children,
}: {
	title?: React.ReactNode;
	description?: React.ReactNode;
	action?: React.ReactNode;
	span?: "full" | "half";
	className?: string;
	children: React.ReactNode;
}) {
	return (
		<Card data-slot="section-card" data-span={span} className={className}>
			{title || description || action ? (
				<CardHeader>
					{title ? <CardTitle>{title}</CardTitle> : null}
					{description ? (
						<CardDescription>{description}</CardDescription>
					) : null}
					{action ? <CardAction>{action}</CardAction> : null}
				</CardHeader>
			) : null}
			<CardContent>{children}</CardContent>
		</Card>
	);
}

/** A card that takes one column: no `span`, no table inside. */
function isRegularCard(element: Element) {
	return (
		element.matches('[data-slot="section-card"]:not([data-span])') &&
		!element.querySelector("table")
	);
}

/**
 * A record's sections: one column on small screens, two from `lg`, three
 * from `xl`. A card with a table (or `span="full"`) takes the whole row, so
 * tables keep their width and the short cards share the rows between them.
 * Cards in a row share its height.
 *
 * From `xl` the column count follows the number of regular cards, so no row
 * keeps an empty slot: two or four share two columns, any other count three.
 * The grid counts them itself (`data-columns`) and again when a section's
 * content changes, since a table can appear once its data has loaded. On
 * `xl` the grid has six tracks: a regular card spans two (three per row) or
 * three (two per row), `span="half"` three, a full one all six.
 *
 * Was one column, two from `lg`, with full-width cards set by hand
 * (`col-span-2`).
 */
// A viewport breakpoint, not a container query: a container takes no width
// from its content, so the grid would collapse in a fit-content parent.
function SectionCardGrid({
	className,
	children,
}: {
	className?: string;
	children: React.ReactNode;
}) {
	const ref = React.useRef<HTMLDivElement>(null);
	const [columns, setColumns] = React.useState<2 | 3>(3);

	React.useLayoutEffect(() => {
		const grid = ref.current;
		if (!grid) return;
		const count = () => {
			const regular = Array.from(grid.children).filter(isRegularCard).length;
			setColumns(regular === 2 || regular === 4 ? 2 : 3);
		};
		count();
		const observer = new MutationObserver(count);
		observer.observe(grid, { childList: true, subtree: true });
		return () => observer.disconnect();
	}, []);

	return (
		<div
			ref={ref}
			data-slot="section-card-grid"
			data-columns={columns}
			className={cn(
				// `w-full`: the grid spans its container even when a parent flex
				// column aligns it to the start (`self-start`), which used to
				// shrink it to its content.
				"fui:grid fui:w-full fui:gap-6 fui:lg:grid-cols-2 fui:xl:grid-cols-6",
				"fui:xl:*:col-span-2 fui:xl:data-[columns=2]:*:not-data-[span]:not-has-[table]:col-span-3 fui:xl:*:data-[span=half]:col-span-3",
				"fui:*:data-[span=full]:col-span-full fui:*:has-[table]:col-span-full",
				className,
			)}
		>
			{children}
		</div>
	);
}

export { SectionCard, SectionCardGrid };
