<script lang="ts">
	import { link } from '@sveltejs/site-kit/site';
	import Byline from './Byline.svelte';

	let { data } = $props();

	// svelte-ignore state_referenced_locally
	const top = data.posts[0];
</script>

<svelte:head>
	<title>المدونة • Svelte بالعربية</title>
	<meta name="description" content="مقالات عن Svelte وتطوير واجهات المستخدم" />
</svelte:head>

<h1 class="visually-hidden">المدونة</h1>

<div class="container">
	<article class="top" data-pubdate={top.date}>
		<a href={link(`/${top.slug}`)} title="اقرأ المقال">
			<h2>{top.metadata.title}</h2>
			<p>{@html top.metadata.description}</p>
		</a>

		<Byline post={top} />
	</article>

	<div class="featured posts">
		{#each data.posts.slice(1) as post}
			<article data-pubdate={post.date}>
				<a href={link(`/${post.slug}`)} title="اقرأ المقال">
					<h2>{post.metadata.title}</h2>
					<p>{@html post.metadata.description}</p>
				</a>

				<Byline {post} />
			</article>
		{/each}
	</div>

	<p>
		ترجمنا إعلانات الإصدارات الكبرى وأهم المقالات. بقية المقالات في <a
			href="https://svelte.dev/blog"
		>
			مدونة Svelte
		</a> بالإنجليزية.
	</p>
</div>

<style>
	.container {
		max-width: var(--sk-page-content-width);
		box-sizing: content-box;
		margin: 0 auto;
		text-wrap: balance;
		padding: var(--sk-page-padding-top) var(--sk-page-padding-side);
	}

	h2 {
		display: inline-block;
		color: var(--sk-fg-1);
		font: var(--sk-font-h3);
	}

	article {
		margin: 0 0 4rem 0;

		&.top {
			margin: 0 0 2rem 0;
			padding: 0 0 4rem 0;

			h2 {
				font: var(--sk-font-h1);
				color: var(--sk-fg-1);
			}
		}

		a {
			display: block;
			text-decoration: none;
			color: inherit;

			&:hover h2 {
				text-decoration: underline;
			}
		}

		p {
			font: var(--sk-font-body-small);
			color: var(--sk-fg-3);
			margin: 0 0 0.5em 0;
		}
	}

	@media (min-width: 50em) {
		.featured {
			padding: 4rem 0;
			position: relative;

			&::before {
				position: absolute;
				top: 0;
				font: var(--sk-font-ui-medium);
				text-transform: uppercase;
				color: var(--sk-fg-3);
			}
		}

		.featured {
			display: block;

			&::before {
				content: 'مقالات مختارة';
			}

			article {
				h2 {
					font: var(--sk-font-h2);
				}
			}
		}
	}
</style>
