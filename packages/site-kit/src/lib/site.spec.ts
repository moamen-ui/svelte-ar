import { describe, expect, it } from 'vitest';
import { base, link, local, localize } from './site';
import { slugify, without_id } from './markdown/utils';
import { find, plain, terms } from './search/arabic';
import { init, search } from './search/search';

describe('addresses', () => {
	it('puts the pages of this site under its base, once', () => {
		expect(link('/docs/svelte/$state#x')).toBe(`${base}/docs/svelte/$state#x`);
		expect(link(link('/docs'))).toBe(`${base}/docs`);
		expect(local(link('/docs/kit/load'))).toBe('/docs/kit/load');
		expect(local(link('/'))).toBe('/');
	});

	it('leads to svelte.dev for what this site does not have', () => {
		for (const path of [
			'/playground/hello?a=b',
			'/tutorial/kit/pages',
			'/docs/llms',
			'/blog/whats-new-in-svelte-may-2021'
		]) {
			expect(link(path)).toBe(`https://svelte.dev${path}`);
		}

		expect(link('/blog/runes')).toBe(`${base}/blog/runes`);
	});

	it('follows old addresses', () => {
		expect(link('/docs/kit/configuration#alias')).toBe(`${base}/docs/kit/@sveltejs-kit-vite#alias`);
		expect(link('/tutorial/introducing-stores')).toBe(`${base}/tutorial/svelte/stores`);
		expect(link('/tutorial/state')).toBe(`${base}/tutorial/svelte/state`);
	});

	it('resolves relative addresses in rendered HTML, and leaves code alone', () => {
		const html =
			'<a href="load#x">a</a><a href="#y">b</a><a href="https://a.b/">c</a> &lt;a href="/about"';
		expect(localize(html, '/docs/kit/routing')).toBe(
			`<a href="${base}/docs/kit/load#x">a</a><a href="#y">b</a><a href="https://a.b/">c</a> &lt;a href="/about"`
		);
	});
});

it('takes the id of a translated heading from its mark', () => {
	expect(slugify('### الـ deep state [#Deep-state]'.slice(4))).toBe('Deep-state');
	expect(without_id('الـ deep state [#Deep-state]')).toBe('الـ deep state');
	expect(slugify('`arr[#x]` in lists')).toBe('arr-x-in-lists');
});

describe('Arabic search', () => {
	it('ignores the article, diacritics, hamza, ة/ه and ى/ي', () => {
		expect(terms('والحالة')).toEqual(terms('حاله'));
		expect(terms('إنشاءً')).toEqual(terms('انشاء'));
		expect(terms('بالدوال')).toEqual(['دوال']);
	});

	it('keeps names from code', () => {
		expect(terms('$state.raw')).toEqual(['$state', 'raw']);
	});

	it('finds the place to mark', () => {
		expect(find('تمرير الحالة', 'حاله')).toEqual([8, 4]);
		expect(find(plain('نحدّث تحديدًا'), 'تحديدا')).toEqual([5, 6]);
		expect(find('نحدث تحديدا', 'تحديدًا')).toEqual([5, 6]);
	});
});

it('finds a section by its Arabic or its English title', () => {
	const block = (href: string, title: string) => ({
		href,
		breadcrumbs: ['التوثيق', 'Svelte', title],
		content: 'نص',
		rank: 0
	});
	init([
		block('/docs/svelte/each#Keyed-each-blocks', 'كتل each ذات المفتاح'),
		block('/docs/svelte/if', '{#if ...}')
	]);

	for (const query of ['keyed each', 'المفتاح', 'مفتاح']) {
		expect(search(query, '')[0]?.blocks[0].href).toBe('/docs/svelte/each#Keyed-each-blocks');
	}
});
