import { cn } from "cn";
import * as React from "react";

/**
 * A file picker that looks like the other fields: a small outline button and
 * the chosen file's name, both in the app's own words (`buttonLabel`,
 * `placeholder`). The native `<input type="file">` writes its own text in the
 * browser's language ("Datei auswählen", "Keine ausgewählt") and cannot be
 * restyled beyond its button.
 *
 * The native input stays in the page, visually hidden, so labels, forms,
 * `required`, `accept`, `multiple` and keyboard focus behave as usual. Pass
 * `id` and point a `FieldLabel` at it.
 */
function FileInput({
	buttonLabel = "Choose file",
	placeholder = "No file chosen",
	filesLabel = (count) => `${count} files`,
	className,
	onChange,
	disabled,
	...props
}: Omit<React.ComponentProps<"input">, "type" | "value"> & {
	buttonLabel?: React.ReactNode;
	placeholder?: React.ReactNode;
	/** With `multiple`, what stands for more than one file. */
	filesLabel?: (count: number) => React.ReactNode;
}) {
	const [names, setNames] = React.useState<string[]>([]);

	return (
		<label
			data-slot="file-input"
			data-disabled={disabled || undefined}
			className={cn(
				"fui:flex fui:h-9 fui:w-full fui:min-w-0 fui:cursor-pointer fui:items-center fui:gap-2 fui:rounded-4xl fui:border fui:border-input fui:bg-background fui:py-1 fui:pr-3 fui:pl-1.5 fui:text-sm fui:transition-[color,background-color,border-color,box-shadow] fui:duration-(--m-field) fui:ease-(--m-ease) fui:dark:bg-input/30",
				"fui:has-[input:focus-visible]:border-foreground",
				"fui:has-[input[aria-invalid=true]]:border-destructive fui:has-[input[aria-invalid=true]]:ring-[3px] fui:has-[input[aria-invalid=true]]:ring-destructive/20 fui:dark:has-[input[aria-invalid=true]]:border-destructive/50 fui:dark:has-[input[aria-invalid=true]]:ring-destructive/40",
				"fui:data-disabled:cursor-not-allowed fui:data-disabled:opacity-50",
				className,
			)}
		>
			<input
				type="file"
				className="fui:sr-only"
				disabled={disabled}
				onChange={(event) => {
					setNames(
						Array.from(event.currentTarget.files ?? [], (file) => file.name),
					);
					onChange?.(event);
				}}
				{...props}
			/>
			{/* Looks like an extra-small outline button; the label is what is
			    clicked, so this is not a second interactive element. */}
			<span
				aria-hidden
				className="fui:inline-flex fui:h-6 fui:shrink-0 fui:items-center fui:rounded-4xl fui:border fui:border-input fui:bg-background fui:px-2.5 fui:text-xs fui:font-medium fui:text-foreground fui:transition-colors fui:duration-(--m-out) fui:hover:bg-tertiary"
			>
				{buttonLabel}
			</span>
			<span
				className={cn(
					"fui:min-w-0 fui:truncate",
					names.length === 0 && "fui:text-muted-foreground",
				)}
			>
				{names.length === 0
					? placeholder
					: names.length === 1
						? names[0]
						: filesLabel(names.length)}
			</span>
		</label>
	);
}

export { FileInput };
