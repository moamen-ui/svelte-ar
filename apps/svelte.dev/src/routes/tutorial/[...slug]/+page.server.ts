import { redirect } from '@sveltejs/kit';
import { link, local } from '@sveltejs/site-kit/site';
import { load_exercise, parts } from './content.server';
import { get_related_links } from '#lib/server/content.ts';

const first = parts[0].chapters[0].exercises[0].slug;

export async function load({ url, params }) {
	if (!params.slug || params.slug === 'svelte') redirect(307, link(`/tutorial/${first}`));

	return {
		exercise: await load_exercise(params.slug),
		related: get_related_links(local(url.pathname))
	};
}

export function entries() {
	return [
		// So that /tutorial and /tutorial/svelte redirect to the first exercise
		{ slug: '' },
		{ slug: 'svelte' }
	];
}
