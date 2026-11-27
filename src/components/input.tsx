import { Input as InputPrimitive } from "@base-ui/react/input";
import { cn } from "cn";
import type * as React from "react";

// A native file input's button looks like an extra-small outline button.
// Its text is the browser's own, in the browser's language; `FileInput`
// puts the app's words there. Was the bare button text, borderless.
function Input({ className, type, ...props }: React.ComponentProps<"input">) {
	return (
		<InputPrimitive
			type={type}
			data-slot="input"
			className={cn(
				"fui:h-9 fui:w-full fui:min-w-0 fui:rounded-4xl fui:border fui:border-input fui:bg-background fui:dark:bg-input/30 fui:px-3 fui:py-1 fui:text-base fui:transition-[color,background-color,border-color,box-shadow] fui:duration-(--m-field) fui:ease-(--m-ease) fui:outline-none fui:file:mr-2 fui:file:inline-flex fui:file:h-6 fui:file:items-center fui:file:rounded-4xl fui:file:border fui:file:border-input fui:file:bg-background fui:file:px-2.5 fui:file:text-xs fui:file:font-medium fui:file:text-foreground fui:hover:file:bg-tertiary fui:[&[type=file]]:pl-1.5 fui:[&[type=file]]:text-muted-foreground fui:placeholder:text-muted-foreground fui:focus-visible:border-foreground fui:disabled:pointer-events-none fui:disabled:cursor-not-allowed fui:disabled:opacity-50 fui:aria-invalid:border-destructive fui:aria-invalid:ring-[3px] fui:aria-invalid:ring-destructive/20 fui:md:text-sm fui:dark:aria-invalid:border-destructive/50 fui:dark:aria-invalid:ring-destructive/40",
				className,
			)}
			{...props}
		/>
	);
}

export { Input };
