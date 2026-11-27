type DateValue = Date | string | number | null | undefined;

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Parses a date, or returns `null` for "not set": `null`, `undefined`, `""`,
 * `0`, an unparseable string, or the zero time (`0001-01-01`, Go's `time.Time{}`).
 */
function parseDate(value: DateValue): Date | null {
	if (value === null || value === undefined || value === "" || value === 0) {
		return null;
	}
	const date =
		value instanceof Date
			? value
			: typeof value === "string" && DATE_ONLY.test(value)
				? parseLocalDay(value)
				: new Date(value);
	if (!date || Number.isNaN(date.getTime()) || date.getUTCFullYear() <= 1) {
		return null;
	}
	return date;
}

// `new Date("2026-03-03")` is UTC midnight, which is the previous day west of UTC.
function parseLocalDay(value: string): Date | null {
	const [year, month, day] = value.split("-").map(Number) as [
		number,
		number,
		number,
	];
	const date = new Date(year, month - 1, day);
	// The constructor maps years 0–99 to 1900–1999.
	date.setFullYear(year);
	return date.getMonth() === month - 1 && date.getDate() === day ? date : null;
}

/**
 * The default date convention, shared with `DateTimeCell`: a two-digit day and
 * month, so a column of dates lines up ("05.05.2026", not "5.5.2026").
 */
const DEFAULT_DATE_FORMAT: Intl.DateTimeFormatOptions = {
	day: "2-digit",
	month: "2-digit",
	year: "numeric",
};

/**
 * The default time convention, shared with `DateTimeCell`: hours and minutes,
 * and the seconds only when they are not zero. Most times fall on the minute,
 * where ":00" is noise; one set to the second keeps it, so two times that
 * differ only in seconds still read differently.
 */
function defaultTimeFormat(date: Date): Intl.DateTimeFormatOptions {
	return date.getSeconds() === 0
		? { hour: "2-digit", minute: "2-digit" }
		: { hour: "2-digit", minute: "2-digit", second: "2-digit" };
}

/**
 * A date with its time, in the reader's locale by default: "20.05.2026, 10:00"
 * (the seconds only when they are not zero), the same as `DateTimeCell`. Pass
 * `locale` for a fixed convention, or `format` (`Intl.DateTimeFormat`
 * options) for a different one. An unset value (see `parseDate`) gives `""`.
 */
function formatDateTime(
	value: DateValue,
	{
		locale,
		format,
	}: { locale?: string; format?: Intl.DateTimeFormatOptions } = {},
): string {
	const date = parseDate(value);
	if (!date) return "";
	if (format) return date.toLocaleString(locale, format);
	// A comma between the date and the time, as `toLocaleString` writes it.
	return `${date.toLocaleDateString(locale, DEFAULT_DATE_FORMAT)}, ${date.toLocaleTimeString(locale, defaultTimeFormat(date))}`;
}

/**
 * A date without its time, in the reader's locale by default: "20.05.2026",
 * the same convention as `formatDateTime` and `DateTimeCell`. Pass `format`
 * for a different one. Was the short month name ("May 20, 2026").
 */
function formatDate(
	value: DateValue,
	{
		locale,
		format = DEFAULT_DATE_FORMAT,
	}: { locale?: string; format?: Intl.DateTimeFormatOptions } = {},
): string {
	const date = parseDate(value);
	return date ? date.toLocaleDateString(locale, format) : "";
}

/** Bytes in B, KB, MB or GB, in steps of 1024. */
function formatBytes(bytes: number): string {
	if (bytes < 1024) return `${bytes} B`;
	let value = bytes;
	let unit = "B";
	for (const next of ["KB", "MB", "GB"]) {
		if (value < 1024) break;
		value /= 1024;
		unit = next;
	}
	return `${value.toFixed(1)} ${unit}`;
}

/** `undefined` for an unknown flag, so `DescriptionListDetails` shows the empty dash. */
function formatYesNo(
	value: boolean | null | undefined,
	{ yes = "Yes", no = "No" }: { yes?: string; no?: string } = {},
): string | undefined {
	if (value === null || value === undefined) return undefined;
	return value ? yes : no;
}

/**
 * An amount with two decimals in the reader's locale, the currency in front:
 * "CHF 1234.50" with the locale’s grouping. Without `currency`, the figure alone, for a column
 * whose header names it. A missing amount gives `""`.
 */
function formatMoney(
	amount: number | null | undefined,
	currency?: string,
	{ locale }: { locale?: string } = {},
): string {
	if (amount === null || amount === undefined || Number.isNaN(amount)) {
		return "";
	}
	const figure = amount.toLocaleString(locale, {
		minimumFractionDigits: 2,
		maximumFractionDigits: 2,
	});
	return currency ? `${currency} ${figure}` : figure;
}

export {
	DEFAULT_DATE_FORMAT,
	type DateValue,
	defaultTimeFormat,
	formatBytes,
	formatDate,
	formatDateTime,
	formatMoney,
	formatYesNo,
	parseDate,
};
