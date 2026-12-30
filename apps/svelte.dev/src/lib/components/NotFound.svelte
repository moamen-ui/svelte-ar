<script lang="ts">
	import type { Snippet } from 'svelte';
	import { browser } from '$app/env';
	import { page } from '$app/state';
	import { link, local, site } from '@sveltejs/site-kit/site';

	let { title = 'الصفحة غير موجودة!', children }: { title?: string; children?: Snippet } = $props();

	// 404.html is one file for every address, so the address is known only in the browser
	const original = $derived(
		'https://svelte.dev' + (browser ? local(page.url.pathname).replace(/^\/404$/, '/') : '/')
	);
</script>

<div class="outer">
	<h1>{title}</h1>

	<p>
		{#if children}
			{@render children()}
		{:else}
			ربما لم تُترجم هذه الصفحة: جرّب <a href={original}>العنوان نفسه في الموقع الأصلي</a>.
		{/if}
	</p>
	<p>
		عُد إلى <a href={link('/')}>الصفحة الرئيسية</a>، أو
		<a href="{site.repo}/issues">أبلغنا</a> إن كنت تتوقع أن تجد شيئًا هنا.
	</p>
</div>

<style>
	.outer {
		max-width: 60rem;
		margin: 0 auto;
		padding: var(--sk-page-padding-top) var(--sk-page-padding-side);
		text-align: center;
		text-wrap: balance;
	}

	p {
		margin: 1em auto;
	}
</style>
