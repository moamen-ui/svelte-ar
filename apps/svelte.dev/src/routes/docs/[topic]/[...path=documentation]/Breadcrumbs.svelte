<script lang="ts">
	import { dir } from '@sveltejs/site-kit/site';

	let { breadcrumbs }: { breadcrumbs: Array<{ title: string }> } = $props();
</script>

<div class="breadcrumbs">
	{#each breadcrumbs as { title }}
		<span><bdi dir={dir(title)}>{title}</bdi></span>
	{/each}
</div>

<style>
	.breadcrumbs {
		font: var(--sk-font-ui-small);
		color: var(--sk-fg-4);
		text-transform: uppercase;

		span:not(:last-child)::after {
			content: ' • ';
		}
	}
</style>
