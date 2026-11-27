import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";
import type * as React from "react";

const alertVariants = cva(
	"fui:group/alert fui:relative fui:grid fui:w-full fui:gap-0.5 fui:rounded-lg fui:border fui:px-4 fui:py-3 fui:text-left fui:text-sm fui:has-data-[slot=alert-action]:relative fui:has-data-[slot=alert-action]:pr-18 fui:has-[>svg]:grid-cols-[auto_1fr] fui:has-[>svg]:gap-x-2.5 fui:*:[svg]:row-span-2 fui:*:[svg]:translate-y-0.5 fui:*:[svg]:text-current fui:*:[svg:not([class*=size-])]:size-4",
	{
		// In the status variants the icon and title carry the colour; the
		// description is the text colour at 80% on the tint, so a longer
		// message stays readable. Was the description in the status colour too.
		// One shell with Banner and Callout: 8px radius, 12/16px padding, the
		// tone at 8% behind and 25% for the border. Was a 10% tint. Yellow
		// keeps its stronger 15%/40%: at 8% it disappears on white.
		variants: {
			variant: {
				default: "fui:bg-card fui:text-card-foreground",
				destructive:
					"fui:border-destructive/25 fui:bg-destructive/8 fui:text-destructive fui:*:data-[slot=alert-description]:text-foreground/80 fui:dark:bg-destructive/20",
				success:
					"fui:border-success/25 fui:bg-success/8 fui:text-success fui:*:data-[slot=alert-description]:text-foreground/80 fui:dark:bg-success/20",
				// Yellow is too light for text on white, so light mode uses `--alert-foreground`.
				alert:
					"fui:border-alert/40 fui:bg-alert/15 fui:text-alert-foreground fui:*:data-[slot=alert-description]:text-foreground/80 fui:dark:bg-alert/20 fui:dark:text-alert",
				info: "fui:border-link/25 fui:bg-link/8 fui:text-link fui:*:data-[slot=alert-description]:text-foreground/80 fui:dark:bg-link/20",
			},
		},
		defaultVariants: {
			variant: "default",
		},
	},
);

function Alert({
	className,
	variant,
	...props
}: React.ComponentProps<"div"> & VariantProps<typeof alertVariants>) {
	return (
		<div
			data-slot="alert"
			role="alert"
			className={cn(alertVariants({ variant }), className)}
			{...props}
		/>
	);
}

function AlertTitle({ className, ...props }: React.ComponentProps<"div">) {
	return (
		<div
			data-slot="alert-title"
			className={cn(
				"fui:font-medium fui:group-has-[>svg]/alert:col-start-2 fui:[&_a]:underline fui:[&_a]:underline-offset-3 fui:[&_a]:hover:text-foreground",
				className,
			)}
			{...props}
		/>
	);
}

function AlertDescription({
	className,
	...props
}: React.ComponentProps<"div">) {
	return (
		<div
			data-slot="alert-description"
			className={cn(
				"fui:text-sm fui:text-balance fui:text-muted-foreground fui:md:text-pretty fui:[&_a]:underline fui:[&_a]:underline-offset-3 fui:[&_a]:hover:text-foreground fui:[&_p:not(:last-child)]:mb-4",
				className,
			)}
			{...props}
		/>
	);
}

function AlertAction({ className, ...props }: React.ComponentProps<"div">) {
	return (
		<div
			data-slot="alert-action"
			className={cn("fui:absolute fui:top-2.5 fui:right-3", className)}
			{...props}
		/>
	);
}

export { Alert, AlertTitle, AlertDescription, AlertAction };
