import settings from '../../../../site.json';

/** Everything that depends on where the site is published: see site.json in the root of the repository. */
export const site = settings;

/** The path the site is served from, without a slash at the end: '/svelte-ar', or '' for the root of a domain */
export const base = new URL(settings.url).pathname.replace(/\/$/, '');

const ORIGINAL = 'https://svelte.dev';

/** Parts of svelte.dev that this site does not have */
const elsewhere =
	/^\/(?:playground|packages|chat|apps|roadmap|e|llms[\w-]*\.txt|docs\/llms|docs\/.+\.(?:md|txt)|tutorial\/kit)(?:[/?#]|$)/;

/** The posts that are translated; the others are on svelte.dev */
const posts = new Set([
	'announcing-sveltekit-1.0',
	'streaming-snapshots-sveltekit',
	'zero-config-type-safety',
	'svelte-4',
	'view-transitions',
	'runes',
	'sveltekit-2',
	'the-omnisite',
	'svelte-5-is-alive',
	'sv-the-svelte-cli',
	'sveltekit-3-is-here',
	'ten-years-of-svelte'
]);

/** Old addresses that the texts still use, as svelte.dev redirects them */
function current(pathname: string) {
	if (pathname === '/docs/kit/configuration') return '/docs/kit/@sveltejs-kit-vite';
	if (pathname === '/docs/svelte-components') return '/docs/svelte/svelte-files';
	if (/^\/tutorial\/(?:svelte\/)?introducing-stores$/.test(pathname))
		return '/tutorial/svelte/stores';
	if (/^\/docs\/(svelte-|v4-)[\w-]+$/.test(pathname))
		return pathname.replace('/docs/', '/docs/svelte/');
	if (/^\/tutorial\/(?!svelte$|kit$)[\w-]+$/.test(pathname))
		return pathname.replace('/tutorial/', '/tutorial/svelte/');
	return pathname
		.replace(/^\/repl(?=\/|$)/, '/playground')
		.replace(/^\/docs\/mcp(?=\/|$)/, '/docs/ai');
}

/** Turns a path of svelte.dev ('/docs/svelte/$state') into an address that works from this site */
export function link(path: string) {
	if (path[0] !== '/' || path[1] === '/') return path;
	if (base && (path === base || path.startsWith(base + '/'))) return path;

	const [pathname] = path.split(/[?#]/, 1);
	path = current(pathname) + path.slice(pathname.length);

	const post = /^\/blog\/([^/?#]+)/.exec(path)?.[1];

	if (elsewhere.test(path) || (post && !posts.has(post))) return ORIGINAL + path;

	return base + path;
}

/** The opposite: the path of the current page as svelte.dev knows it */
export function local(pathname: string) {
	const path = base && pathname.startsWith(base) ? pathname.slice(base.length) : pathname;
	return path.replace(/\/$/, '') || '/';
}

/** `link` for the addresses in rendered HTML. `from` is the path of the page, for relative addresses */
export function localize(html: string, from: string) {
	return html.replace(
		/(<(?:a|img|source|video|audio|iframe|link)\b[^>]*?\s(?:href|src|poster)=")([^"#][^"]*)"/g,
		(match, start, address) => {
			if (/^([a-z][a-z\d+.-]*:|\/\/)/i.test(address)) return match;

			const { pathname, search, hash } = new URL(address, ORIGINAL + from);
			return `${start}${link(pathname + search + hash)}"`;
		}
	);
}

/** Titles such as `{#if ...}` or `$state` stay left to right between Arabic ones */
export function dir(text: string) {
	return /[\u0600-\u06ff]/.test(text) ? 'rtl' : 'ltr';
}
