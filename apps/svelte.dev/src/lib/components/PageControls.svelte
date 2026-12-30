<script lang="ts">
	import { link, dir, site } from '@sveltejs/site-kit/site';
	import { Icon } from '@sveltejs/site-kit/components';

	interface Props {
		repo: string;
		prev: null | {
			path: string;
			title: string;
		};
		next: null | {
			path: string;
			title: string;
		};
	}

	let { repo, prev, next }: Props = $props();
</script>

<p class="edit">
	<a href="{site.repo}/edit/main/{repo}">
		<Icon name="edit" /> اقترح تعديلًا على ترجمة هذه الصفحة
	</a>
</p>

<div class="controls">
	<div class="flex">
		<span class:faded={!prev}>السابق</span>
		<span class="next" class:faded={!next}>التالي</span>
	</div>

	<div class="flex">
		{#if prev}
			<a href={link(prev.path)}><bdi dir={dir(prev.title)}>{prev.title}</bdi></a>
		{/if}

		{#if next}
			<a class="next" href={link(next.path)}><bdi dir={dir(next.title)}>{next.title}</bdi></a>
		{/if}
	</div>
</div>

<style>
	.edit {
		position: relative;
		margin: 6rem 0 2rem 0;
		font: var(--sk-font-ui-small);
		display: flex;

		a {
			text-decoration: none;
			&:first-of-type {
				margin-inline-end: 5rem;
			}
		}

		:global(svg) {
			position: relative;
			top: -0.1rem;
			inset-inline-start: 0.3rem;
			width: 1.4rem;
			height: 1.4rem;
			margin-inline-end: 0.5rem;
		}
	}

	.controls {
		max-width: calc(var(--sk-page-content-width) + 1rem);
		border-top: 1px solid var(--sk-border);
		padding: 1rem 0 0 0;
		margin: 1rem 0 0 0;
		text-wrap: balance;

		.flex {
			display: flex;
			justify-content: space-between;
			gap: 2rem;

			> * {
				min-width: 0;
				overflow-wrap: anywhere;
			}

			.next {
				text-align: end;
			}

			.next:first-child {
				flex: 1;
			}
		}

		span {
			font: var(--sk-font-ui-medium);
			text-transform: uppercase;
			color: var(--sk-fg-3);

			&.faded {
				opacity: 0.4;
			}
		}

		a {
			font: var(--sk-font-body-small);
			text-decoration: none;

			&:hover {
				text-decoration: underline;
			}
		}
	}
</style>
