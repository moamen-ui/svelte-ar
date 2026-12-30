<script lang="ts">
	import { link } from '@sveltejs/site-kit/site';

	interface PostStub {
		authors: Array<{ name: string; url: string }>;
		date: string;
		date_formatted: string;
	}

	let { post }: { post: PostStub } = $props();
</script>

<p class="byline">
	{#each post.authors as author, i}
		{@const show_comma = post.authors.length > 2 && i < post.authors.length - 1}
		{@const show_and = i === post.authors.length - 2}
		<svelte:element this={author.url ? 'a' : 'span'} href={author.url && link(author.url)}>
			<bdi>{author.name}</bdi>
		</svelte:element>{#if show_comma}،&nbsp;{/if}
		{#if show_and}و{/if}
	{/each}
	<time datetime={post.date}><bdi dir="rtl">{post.date_formatted}</bdi></time>
</p>

<style>
	.byline {
		padding: 1rem 0 0 0;
		font: var(--sk-font-ui-small);
		text-transform: uppercase;
	}
</style>
