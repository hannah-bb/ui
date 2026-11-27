import { MagnifyingGlassIcon, SpinnerIcon } from "@phosphor-icons/react";
import { cn } from "cn";
import type * as React from "react";

import { Alert, AlertAction, AlertDescription } from "@/components/alert";
import { Button } from "@/components/button";
import {
	Empty,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
} from "@/components/empty";

/** Checks `loading`, then `error`, then missing `data` (`notFound`), before rendering `children(data)`. */
function AsyncContent<T>({
	loading = false,
	error,
	data,
	notFound = "Not found.",
	loadingLabel = "Loading…",
	onRetry,
	retryLabel = "Try again",
	className,
	children,
}: {
	loading?: boolean;
	error?: React.ReactNode;
	data: T | null | undefined;
	notFound?: React.ReactNode;
	loadingLabel?: React.ReactNode;
	/** Shows a button beside the error that runs it, typically a refetch. */
	onRetry?: () => void;
	retryLabel?: React.ReactNode;
	/** Applies to the loading, error and not-found states, not to `children`. */
	className?: string;
	children: (data: NonNullable<T>) => React.ReactNode;
}) {
	if (loading) {
		return (
			// Not `Spinner`: it is a status region itself and would announce twice.
			<output
				data-slot="async-content"
				data-state="loading"
				className={cn(
					"fui:flex fui:items-center fui:gap-2 fui:text-sm fui:text-muted-foreground",
					className,
				)}
			>
				<SpinnerIcon aria-hidden className="fui:size-4 fui:animate-spin" />
				{loadingLabel}
			</output>
		);
	}

	if (error !== undefined && error !== null && error !== false) {
		return (
			<Alert
				data-slot="async-content"
				data-state="error"
				variant="destructive"
				className={className}
			>
				<AlertDescription>{error}</AlertDescription>
				{onRetry ? (
					<AlertAction>
						<Button variant="outline" size="sm" onClick={onRetry}>
							{retryLabel}
						</Button>
					</AlertAction>
				) : null}
			</Alert>
		);
	}

	if (data === null || data === undefined) {
		// The shared Empty state, so a missing record reads as an outcome
		// rather than a stray line. Was a muted `<p>`.
		return (
			<Empty
				data-slot="async-content"
				data-state="not-found"
				className={cn("fui:border fui:p-8", className)}
			>
				<EmptyHeader>
					<EmptyMedia variant="icon">
						<MagnifyingGlassIcon />
					</EmptyMedia>
					<EmptyDescription>{notFound}</EmptyDescription>
				</EmptyHeader>
			</Empty>
		);
	}

	return children(data);
}

export { AsyncContent };
