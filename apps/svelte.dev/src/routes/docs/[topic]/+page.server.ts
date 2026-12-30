import { docs } from '#lib/server/content.ts';
import { link } from '@sveltejs/site-kit/site';
import { error, redirect } from '@sveltejs/kit';

export async function load({ params }) {
	const document = docs.topics[`docs/${params.topic}`] ?? error(404);

	redirect(307, link(`/${document.children[0].children[0].slug}`));
}
