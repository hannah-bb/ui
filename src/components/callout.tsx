import { cn } from "cn";
import type * as React from "react";

/**
 * One tinted line that states the outcome of the current settings, right
 * above the action it leads to: "412 of 12.438 products will be deleted ·
 * 12.026 stay". Quieter than an `Alert` and, unlike a `Banner`, about what
 * will happen rather than something running.
 *
 * Wrap the key figures in `<strong>`: they turn semibold with tabular digits.
 * `tone="destructive"` is for when the outcome is total or cannot be undone
 * ("All 12.438 products will be deleted. None stay."). `tone="accent"` is
 * the dashboard's bright blue gradient with white type, for the one summary a
 * page leads with.
 *
 * The line does not announce itself; put it in an `aria-live` region when it
 * updates as the settings change. From the `xl` breakpoint it is at most a
 * third of the window wide.
 */
function Callout({
	tone = "default",
	className,
	...props
}: React.ComponentProps<"p"> & {
	tone?: "default" | "accent" | "destructive";
}) {
	return (
		<p
			data-slot="callout"
			data-tone={tone}
			className={cn(
				// On large screens at most a third of the window wide, so the line
				// stays a short summary rather than a full-width band. The shell of
				// Alert and Banner: 12/16px padding (was 8/12px), the tone at 8%.
				"fui:rounded-lg fui:px-4 fui:py-3 fui:text-sm fui:xl:max-w-[33.333vw] fui:[&_strong]:font-semibold fui:[&_strong]:tabular-nums",
				tone === "destructive" &&
					"fui:bg-destructive/8 fui:text-destructive fui:dark:bg-destructive/20",
				tone === "accent" &&
					"fui:bg-linear-135 fui:from-chart-3 fui:to-chart-5 fui:to-60% fui:text-white",
				tone === "default" && "fui:bg-muted fui:text-foreground",
				className,
			)}
			{...props}
		/>
	);
}

export { Callout };
