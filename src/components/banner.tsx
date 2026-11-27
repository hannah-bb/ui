import { cn } from "cn";
import type * as React from "react";

/**
 * An inline notice about something ongoing, above the content it concerns —
 * an upload being staged, a sync running. Quieter than an `Alert`: a light
 * tint with the text in the usual colours, so it reads as context rather than
 * as a warning.
 *
 * One line: `icon` in a white circle on the left, then `title`, an optional
 * `meta` beside it (an ID, a count) in small muted type, and `children`, the
 * detail, muted after them; `aside` (a time, a link) sits on the right. The
 * line wraps when it runs out of room.
 *
 * `tone="destructive"` is for when the process is stuck and needs someone:
 * the tint and the icon turn to the destructive colour. It announces itself as
 * a `status`, not an `alert`: it updates in place while the page is open.
 */
function Banner({
	icon: Icon,
	title,
	meta,
	aside,
	tone = "info",
	className,
	children,
	...props
}: Omit<React.ComponentProps<"div">, "title"> & {
	icon?: React.ComponentType<{ className?: string }>;
	title: React.ReactNode;
	meta?: React.ReactNode;
	aside?: React.ReactNode;
	tone?: "info" | "destructive";
}) {
	const destructive = tone === "destructive";

	return (
		// biome-ignore lint/a11y/useSemanticElements: `<output>` is for the result of a calculation; this is a live notice laid out as a block.
		<div
			data-slot="banner"
			data-tone={tone}
			role="status"
			className={cn(
				// One line: was two (the detail under the title), 68px with a
				// 32px icon circle. The shell of Alert and Callout: 8px radius,
				// 12/16px padding, the tone at 8%. Was `rounded-2xl`, 8px
				// padding and a 10% destructive tint.
				"fui:flex fui:flex-wrap fui:items-center fui:gap-x-3 fui:gap-y-1 fui:rounded-lg fui:py-3 fui:pr-4 fui:pl-3 fui:text-sm",
				destructive
					? "fui:bg-destructive/8 fui:dark:bg-destructive/20"
					: "fui:bg-chart-2/8 fui:dark:bg-chart-2/14",
				className,
			)}
			{...props}
		>
			{Icon ? (
				<span
					data-slot="banner-icon"
					className={cn(
						"fui:flex fui:size-6 fui:shrink-0 fui:items-center fui:justify-center fui:rounded-full fui:bg-card",
						destructive
							? "fui:text-destructive"
							: "fui:text-chart-3 fui:dark:text-chart-2",
					)}
				>
					<Icon className="fui:size-3.5" />
				</span>
			) : null}
			<div className="fui:flex fui:min-w-0 fui:flex-1 fui:flex-wrap fui:items-baseline fui:gap-x-2 fui:gap-y-0.5">
				<span className="fui:font-medium fui:text-foreground">{title}</span>
				{meta ? (
					<span className="fui:text-xs fui:text-muted-foreground">{meta}</span>
				) : null}
				{children ? (
					<span className="fui:text-muted-foreground">{children}</span>
				) : null}
			</div>
			{aside ? (
				<div className="fui:ml-auto fui:shrink-0 fui:text-xs fui:text-muted-foreground">
					{aside}
				</div>
			) : null}
		</div>
	);
}

export { Banner };
