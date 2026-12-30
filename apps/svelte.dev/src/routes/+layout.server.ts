import { docs, index } from '#lib/server/content.ts';
import { get_slug } from './tutorial/[...slug]/content.server.ts';
import type { NavigationLink } from '@sveltejs/site-kit';

// every page is a file: there is no server
export const prerender = true;

const nav_links: NavigationLink[] = [
	{
		title: 'التوثيق',
		slug: 'docs',
		sections: [
			docs.topics['docs/svelte'],
			docs.topics['docs/kit'],
			docs.topics['docs/cli'],
			docs.topics['docs/ai']
		].map((topic) => ({
			title: topic.metadata.title,
			path: '/' + topic.slug, // this will make the UI show a flyout menu for the docs nav entry
			sections: topic.children.map((section) => ({
				title: section.metadata.title,
				sections: section.children.map((page) => ({
					title: page.metadata.title,
					path: '/' + page.slug
				}))
			}))
		}))
	},
	{
		title: 'الدليل التفاعلي',
		slug: 'tutorial',
		sections: index.tutorial.children.map((topic) => ({
			title: topic.metadata.title,
			sections: topic.children.map((section) => ({
				title: section.metadata.title,
				sections: section.children.map((page) => ({
					title: page.metadata.title,
					path: '/' + get_slug(topic, page)
				}))
			}))
		}))
	},
	{
		title: 'المدونة',
		slug: 'blog'
	},
	// these two are on svelte.dev
	{
		title: 'Playground',
		slug: 'playground'
	},
	{
		title: 'الحزم',
		slug: 'packages'
	}
];

export const load = async () => {
	return {
		nav_links
	};
};
