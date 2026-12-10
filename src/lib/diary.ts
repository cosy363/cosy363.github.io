/** Shared helpers for the private diary pages (src/pages/diary). Browser-only. */

export const TABLE = "diary_entries";
export const COLUMNS = "id, entry_date, title, content, created_at, updated_at";

export const DIARY_HOME = "/diary/";
export const editUrl = (id: string) => `/diary/edit/?id=${encodeURIComponent(id)}`;

export function todayLocal(): string {
	const now = new Date();
	const pad = (n: number) => String(n).padStart(2, "0");
	return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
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
