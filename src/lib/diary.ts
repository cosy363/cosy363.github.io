/** Shared helpers for the private diary pages (src/pages/diary). Browser-only. */

export const TABLE = "diary_entries";
export const COLUMNS = "id, entry_date, title, content, created_at, updated_at";

export const DIARY_HOME = "/diary/";
export const editUrl = (id: string) => `/diary/edit/?id=${encodeURIComponent(id)}`;

export const newUrl = (date?: string) => (date ? `/diary/new/?date=${date}` : "/diary/new/");

const pad = (n: number) => String(n).padStart(2, "0");

export function todayLocal(): string {
	const now = new Date();
	return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** True for a real calendar date written as YYYY-MM-DD. */
export function isIsoDate(value: string): boolean {
	const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
	if (!match) return false;
	const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
	return date.getMonth() === Number(match[2]) - 1 && date.getDate() === Number(match[3]);
}

/* Calendar helpers. A month is written as YYYY-MM. */

export const isMonth = (value: string) => /^\d{4}-(0[1-9]|1[0-2])$/.test(value);

export function shiftMonth(month: string, delta: number): string {
	const [year = 0, monthNumber = 1] = month.split("-").map(Number);
	const date = new Date(year, monthNumber - 1 + delta, 1);
	return `${date.getFullYear()}-${pad(date.getMonth() + 1)}`;
}

/** First day of the month (inclusive) and first day of the next month (exclusive). */
export function monthRange(month: string): { from: string; to: string } {
	return { from: `${month}-01`, to: `${shiftMonth(month, 1)}-01` };
}

/** Cells of a month grid whose weeks start on Monday; null marks the blanks before day 1. */
export function calendarCells(month: string): (string | null)[] {
	const [year = 0, monthNumber = 1] = month.split("-").map(Number);
	const blanks = (new Date(year, monthNumber - 1, 1).getDay() + 6) % 7; // Monday = 0
	const dayCount = new Date(year, monthNumber, 0).getDate();
	return [
		...Array.from({ length: blanks }, () => null),
		...Array.from({ length: dayCount }, (_, i) => `${month}-${pad(i + 1)}`),
	];
}

/** Short weekday names in the browser's locale, Monday first. */
export function weekdayLabels(): string[] {
	// 2024-01-01 was a Monday.
	return Array.from({ length: 7 }, (_, i) =>
		new Date(2024, 0, 1 + i).toLocaleDateString(undefined, { weekday: "short" }),
	);
}

export function formatDate(isoDate: string): string {
	const [year, month, day] = isoDate.split("-").map(Number);
	if (!year || !month || !day) return isoDate;
	const weekday = new Date(year, month - 1, day).toLocaleDateString(undefined, {
		weekday: "short",
	});
	return `${isoDate} (${weekday})`;
}

/** querySelector that throws on a missing element, so markup/script drift fails loudly. */
export function createQuery(root: ParentNode) {
	return <T extends HTMLElement = HTMLElement>(selector: string): T => {
		const el = root.querySelector<T>(selector);
		if (!el) throw new Error(`diary: missing element ${selector}`);
		return el;
	};
}

/** Shows the [data-view] element with the given name and hides the others. */
export function showView(root: ParentNode, view: string) {
	for (const el of root.querySelectorAll<HTMLElement>("[data-view]")) {
		el.hidden = el.dataset.view !== view;
	}
}

export function setMessage(el: HTMLElement, message: string) {
	el.textContent = message;
	el.hidden = message === "";
}

/**
 * Runs start() once the page is actually shown. Base.astro enables speculative
 * prerendering, and a page prerendered before a save would otherwise show stale data
 * (or redirect in the background).
 */
export function whenActivated(start: () => void) {
	const doc = document as Document & { prerendering?: boolean };
	if (doc.prerendering) document.addEventListener("prerenderingchange", start, { once: true });
	else start();
}
