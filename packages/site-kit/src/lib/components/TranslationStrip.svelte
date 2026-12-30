<!--@component
Always visible: this is an unofficial translation, and which English version it follows.
Change translation-base.json, in the root of the repository, at every sync.
-->
<script lang="ts">
	import { page } from '$app/state';
	import { local } from '../site';
	import { arabic_date } from '../dates';
	import translation from '../../../../../translation-base.json';

	/** Pages that only this translation has */
	const ours = new Set(['/docs/svelte/arabic-terms', '/404']);

	// the same page in English, and the commit its text comes from
	const path = $derived(local(page.url.pathname));
	const original = $derived(
		'https://svelte.dev' + (page.status !== 200 || ours.has(path) ? '/' : path)
	);
	const source = $derived(
		Object.entries(translation.sources).find(([topic]) => path.startsWith(`/${topic}/`))?.[1] ??
			translation
	);
</script>

<div class="translation-strip" role="note">
	<p>
		ترجمة <span class="large">عربية</span> غير رسمية <span class="large">من المجتمع</span> لنسخة
		{arabic_date(source.date)} (<a href="{source.repo}/tree/{source.commit}">
			<bdi dir="ltr">{source.commit.slice(0, 8)}</bdi>
		</a>) من <a href={original}><bdi dir="ltr">svelte.dev</bdi></a>
	</p>
</div>

<style>
	:global(:root:has(.translation-strip)) {
		--sk-strip-height: 3rem;
	}

	.translation-strip {
		position: relative;
		z-index: 1;
		display: flex;
		align-items: center;
		justify-content: center;
		height: var(--sk-strip-height);
		padding: 0 1rem;
		border-bottom: 1px solid var(--sk-border);
		background: var(--sk-bg-2);
		color: var(--sk-fg-3);
		text-align: center;
		white-space: nowrap;
	}

	p {
		margin: 0;
		font: var(--sk-font-ui-small);
		font-size: 1.2rem;
	}

	a {
		color: var(--sk-fg-1);
	}

	@media (max-width: 40em) {
		.large {
			display: none;
		}
	}

	/* the navigation is at the bottom of small screens */
	@media (min-width: 52em) {
		.translation-strip {
			position: fixed;
			inset: 0 0 auto;
			z-index: 102;
		}

		p {
			font-size: 1.3rem;
		}
	}
</style>
