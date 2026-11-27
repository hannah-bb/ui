import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";

function Tabs({
	className,
	orientation = "horizontal",
	...props
}: TabsPrimitive.Root.Props) {
	return (
		<TabsPrimitive.Root
			data-slot="tabs"
			data-orientation={orientation}
			className={cn(
				"fui:group/tabs fui:flex fui:gap-2 fui:data-horizontal:flex-col",
				className,
			)}
			{...props}
		/>
	);
}

const tabsListVariants = cva(
	"fui:group/tabs-list fui:relative fui:inline-flex fui:w-fit fui:items-center fui:justify-center fui:rounded-4xl fui:p-0.5 fui:text-muted-foreground fui:group-data-horizontal/tabs:h-9 fui:group-data-vertical/tabs:h-fit fui:group-data-vertical/tabs:flex-col fui:group-data-vertical/tabs:rounded-2xl fui:data-[variant=line]:rounded-none",
	{
		variants: {
			variant: {
				// One track with `FilterSegmented`: 36px, 8px outside, a 2px inset
				// (was 3px) and 6px triggers (was `rounded-xl`, 8px).
				// The light grey outline of the other outlined controls (outline
				// buttons, toggles). Was `border-foreground`, a black border.
				default: "fui:border fui:border-input fui:bg-background",
				line: "fui:gap-1 fui:bg-transparent",
			},
		},
		// The pill track is the default: every tab row uses it. Was "line".
		defaultVariants: {
			variant: "default",
		},
	},
);

function TabsList({
	className,
	variant = "default",
	children,
	...props
}: TabsPrimitive.List.Props & VariantProps<typeof tabsListVariants>) {
	return (
		<TabsPrimitive.List
			data-slot="tabs-list"
			data-variant={variant}
			className={cn(tabsListVariants({ variant }), className)}
			{...props}
		>
			{children}
			{variant === "line" ? (
				// One line for the whole list that travels to the picked tab by
				// transform alone; it takes the new tab's width at once.
				<TabsPrimitive.Indicator
					data-slot="tabs-indicator"
					renderBeforeHydration
					className="fui:absolute fui:bg-foreground fui:transition-[translate] fui:duration-(--m-slide) fui:ease-(--m-ease-io) fui:group-data-horizontal/tabs:bottom-[-2px] fui:group-data-horizontal/tabs:left-0 fui:group-data-horizontal/tabs:h-0.5 fui:group-data-horizontal/tabs:w-(--active-tab-width) fui:group-data-horizontal/tabs:translate-x-(--active-tab-left) fui:group-data-vertical/tabs:top-0 fui:group-data-vertical/tabs:right-[-1px] fui:group-data-vertical/tabs:w-0.5 fui:group-data-vertical/tabs:h-(--active-tab-height) fui:group-data-vertical/tabs:translate-y-(--active-tab-top)"
				/>
			) : null}
		</TabsPrimitive.List>
	);
}

function TabsTrigger({ className, ...props }: TabsPrimitive.Tab.Props) {
	return (
		<TabsPrimitive.Tab
			data-slot="tabs-trigger"
			className={cn(
				"fui:relative fui:inline-flex fui:h-[calc(100%-1px)] fui:flex-1 fui:items-center fui:justify-center fui:gap-1.5 fui:rounded-md fui:border fui:border-transparent fui:px-2 fui:py-1 fui:text-sm fui:font-medium fui:whitespace-nowrap fui:text-foreground/60 fui:transition-colors fui:duration-(--m-out) fui:ease-(--m-ease) fui:hover:duration-(--m-in) fui:group-data-vertical/tabs:w-full fui:group-data-vertical/tabs:justify-start fui:group-data-vertical/tabs:px-2.5 fui:group-data-vertical/tabs:py-1.5 fui:hover:text-foreground fui:focus-visible:border-ring fui:focus-visible:ring-[3px] fui:focus-visible:ring-ring/50 fui:focus-visible:outline-1 fui:focus-visible:outline-ring fui:disabled:pointer-events-none fui:disabled:opacity-50 fui:has-data-[icon=inline-end]:pr-1.5 fui:has-data-[icon=inline-start]:pl-1.5 fui:aria-disabled:pointer-events-none fui:aria-disabled:opacity-50 fui:dark:text-muted-foreground fui:dark:hover:text-foreground fui:[&_svg]:pointer-events-none fui:[&_svg]:shrink-0 fui:[&_svg:not([class*=size-])]:size-4",
				"fui:group-data-[variant=line]/tabs-list:bg-transparent fui:group-data-[variant=line]/tabs-list:data-active:bg-transparent fui:dark:group-data-[variant=line]/tabs-list:data-active:border-transparent fui:dark:group-data-[variant=line]/tabs-list:data-active:bg-transparent",
				// The active pill is filled with `--accent-highlight` (brand blue,
				// like picked filter pills and checked controls). Was `bg-tertiary`
				// with dark text. The dark pair repeats the colour, as
				// `dark:text-muted-foreground` above would otherwise win; the line
				// variant keeps plain text under its indicator.
				"fui:data-active:bg-accent-highlight fui:data-active:text-accent-highlight-foreground fui:dark:data-active:text-accent-highlight-foreground fui:data-active:hover:text-accent-highlight-foreground",
				"fui:group-data-[variant=line]/tabs-list:data-active:text-foreground fui:dark:group-data-[variant=line]/tabs-list:data-active:text-foreground",
				className,
			)}
			{...props}
		/>
	);
}

function TabsContent({ className, ...props }: TabsPrimitive.Panel.Props) {
	return (
		<TabsPrimitive.Panel
			data-slot="tabs-content"
			className={cn("fui:flex-1 fui:text-sm fui:outline-none", className)}
			{...props}
		/>
	);
}

export { Tabs, TabsList, TabsTrigger, TabsContent, tabsListVariants };
