<script lang="ts">
	import '@sveltejs/site-kit/styles/index.css';
	import { browser } from '$app/env';
	import { page } from '$app/state';
	import { Shell } from '@sveltejs/site-kit/components';
	import { Nav } from '@sveltejs/site-kit/nav';
	import { SearchBox } from '@sveltejs/site-kit/search';
	import { base, local, site } from '@sveltejs/site-kit/site';
	import SiteFooter from '#lib/components/SiteFooter.svelte';

	let { data, children: layout_children } = $props();

	const sections: Record<string, string> = {
		docs: 'التوثيق',
		blog: 'المدونة',
		tutorial: 'الدليل التفاعلي',
		search: 'البحث'
	};

	const section = $derived(local(page.url.pathname).split('/')[1]!);
</script>

<svelte:head>
	<meta property="og:site_name" content="Svelte بالعربية" />
	<meta property="og:locale" content="ar" />
	{#if site.counter || site.pinsay}
		<script
			defer
			src="{base}/stats.js"
			data-counter={site.counter ? 'on' : 'off'}
			data-pinsay={site.pinsay ? 'on' : 'off'}
		></script>
	{/if}
</svelte:head>

<Shell>
	{#snippet top_nav()}
		<Nav title={sections[section] ?? ''} links={data.nav_links} />
	{/snippet}

	{#snippet children()}
		{@render layout_children()}

		{#if site.footer && section !== 'tutorial'}
			<SiteFooter docs={section === 'docs' && page.params.topic !== undefined} />
		{/if}
	{/snippet}
</Shell>

{#if browser}
	<SearchBox />
{/if}
