import { cn } from "cn";
import type * as React from "react";

function PageHeader({
	title,
	description,
	meta,
	actions,
	className,
}: {
	title: React.ReactNode;
	description?: React.ReactNode;
	/**
	 * A record's key facts on one line under the title, for a detail page:
	 * its ID, a status badge, the date that matters. Pass them as separate
	 * children (a fragment); they sit side by side and wrap.
	 */
	meta?: React.ReactNode;
	actions?: React.ReactNode;
	className?: string;
}) {
	return (
		<div
			data-slot="page-header"
			className={cn(
				"fui:flex fui:flex-wrap fui:items-center fui:justify-between fui:gap-3",
				className,
			)}
		>
			<div className="fui:flex fui:flex-col fui:gap-1">
				{/* 28/36 bold in the heading face. Was `text-xl font-medium`. */}
				<h1 className="fui:font-heading fui:text-[28px]/9 fui:font-bold fui:tracking-tight">
					{title}
				</h1>
				{description ? (
					<p className="fui:text-sm fui:text-muted-foreground">{description}</p>
				) : null}
				{meta ? (
					<div
						data-slot="page-header-meta"
						className="fui:flex fui:flex-wrap fui:items-center fui:gap-x-3 fui:gap-y-1 fui:text-sm fui:text-muted-foreground fui:tabular-nums"
					>
						{meta}
					</div>
				) : null}
			</div>
			{actions ? (
				<div className="fui:flex fui:items-center fui:gap-2">{actions}</div>
			) : null}
		</div>
	);
}

export { PageHeader };
