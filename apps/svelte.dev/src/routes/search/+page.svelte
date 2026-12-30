<script lang="ts">
	import { onMount } from 'svelte';
	import { SearchResults, type BlockGroup } from '@sveltejs/site-kit/search';
	import { init, search } from '@sveltejs/site-kit/search/engine';
	import { link } from '@sveltejs/site-kit/site';

	// the page is a file, so the query is read, and the search done, in the browser
	let query = $state('');
	let results = $state.raw<BlockGroup[]>();

	onMount(async () => {
		query = new URLSearchParams(location.search).get('q') ?? '';
		init((await (await fetch(link('/content.json'))).json()).blocks);
		results = query ? search(query, '') : [];
	});
</script>

<svelte:head>
	<title>البحث • Svelte بالعربية</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<main>
	<form>
		<input
			name="q"
			value={query}
			type="search"
			aria-label="ابحث"
			placeholder="ابحث"
			spellcheck="false"
		/>
	</form>

	{#if results}
		<SearchResults {results} {query} />
	{/if}
</main>

<style>
	main {
		--padding: 1rem;
		max-width: 64rem;
		margin: 0 auto;
		padding: 8rem 1rem;
	}

	form {
		--size: 2rem;
		position: relative;
		width: 100%;
		margin: 0 0 2rem 0;
	}

	input {
		display: block;
		width: 100%;
		height: 100%;
		font: var(--sk-font-ui-large);
		border: none;
		border-radius: var(--sk-border-radius);
		padding-block: 2rem;
		padding-inline: 5rem 2rem;
		background: no-repeat calc(100% - 1rem) 50% / 3rem 3rem url(icons/search);
		color: var(--sk-fg-1);
	}
</style>
