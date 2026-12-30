<script lang="ts">
	import { afterNavigate } from '$app/navigation';
	import { link, dir } from '@sveltejs/site-kit/site';
	import type { Document } from '@sveltejs/site-kit';

	let { content, document }: { content: HTMLElement; document: Document } = $props();

	let headings: NodeListOf<HTMLHeadingElement>;
	let current = $state('');

	afterNavigate(() => {
		current = location.hash.slice(1);
		headings = content.querySelectorAll('h2, h3');
		update(); // Ensure active link is set correctly on navigation
	});

	// Update function to activate the correct section link
	function update() {
		const threshold = (innerHeight * 1) / 3;
		let found = false;

		for (let i = 0; i < headings.length; i++) {
			const heading = headings[i];
			const next = headings[i + 1];

			// If the current heading is above the threshold and the next heading is below it
			if (
				heading.getBoundingClientRect().top < threshold &&
				(!next || next.getBoundingClientRect().top > threshold)
			) {
				current = heading.id;
				found = true;
				break;
			}
		}

		// Handle case when scrolled to the top of the page
		if (!found && scrollY === 0) {
			current = '';
		}
	}
</script>

<svelte:window onscroll={update} onhashchange={() => (current = location.hash.slice(1))} />

<aside class="on-this-page">
	<label>
		<input type="checkbox" aria-label="إظهار «في هذه الصفحة» أو إخفاؤه" />
		<h3>في هذه الصفحة</h3>
	</label>

	<nav>
		<ul>
			<li>
				<a href={link(`/${document.slug}`)} class:active={current === ''}>
					<bdi dir={dir(document.metadata.title)}>{document.metadata.title}</bdi>
				</a>
			</li>

			{#each document.sections as section}
				<li>
					<a href="#{section.slug}" class:active={current === section.slug}>
						<bdi dir={dir(section.title)}>{@html section.title}</bdi>
					</a>

					{#if section.subsections.length > 0}
						<ul
							data-active={current === section.slug ||
								section.subsections.some((subsection) => subsection.slug === current)}
						>
							{#each section.subsections as subsection}
								<li>
									<a href="#{subsection.slug}" class:active={current === subsection.slug}>
										<bdi dir={dir(subsection.title)}>{@html subsection.title}</bdi>
									</a>
								</li>
							{/each}
						</ul>
					{/if}
				</li>
			{/each}
		</ul>
	</nav>
</aside>

<style>
	.on-this-page {
		nav {
			padding-top: 0.8rem;

			ul {
				list-style: none;
				font: var(--sk-font-body-small);
			}

			li ul {
				margin-block: 0;
				margin-inline: 1.6rem 0;
			}

			/* Only show the title link if it's in the sidebar */
			& > ul > li:first-child {
				display: none;
			}

			a {
				color: var(--sk-fg-2);
				text-decoration: none;

				&:hover {
					text-decoration: underline;
				}
			}
		}

		@media (max-width: 74.9375em) {
			margin: 4rem 0;

			/* TODO remove :global once https://github.com/sveltejs/svelte/issues/13779 is fixed */
			:global(&:not(:has(li:nth-child(2)))) {
				/* hide widget if there are no subheadings */
				display: none;
			}

			label {
				position: relative;
				display: flex;
				align-items: center;
				background: url(icons/contents) 100% 50% no-repeat;
				background-size: 2rem 2rem;
				padding-block: 0.2rem 0;
				padding-inline: 3rem 0;
				height: 3rem;
				text-transform: uppercase;
				user-select: none;

				&::before,
				&::after {
					content: '';
					position: absolute;
					inset-inline-end: 0;
					top: 0.3rem;
					width: 2.4rem;
					height: 2.4rem;
				}

				&::before {
					border-radius: var(--sk-border-radius);
					border-style: solid;
					border-color: var(--sk-raised-color);
					border-width: var(--sk-raised-width);
				}

				&:hover::before {
					border-color: var(--sk-raised-hover-color);
				}

				&:active::before {
					border-color: var(--sk-raised-active-color);
					border-width: var(--sk-raised-active-width);
				}

				&::after {
					background: currentColor;
					mask: url(icons/chevron) 50% 50% no-repeat;
					mask-size: 2rem;
					top: 0.4rem;
					inset-inline-end: 0.2rem;
					rotate: -90deg;
					transition: rotate 0.2s;
					transition: rotate 0.2s;
				}

				&:active::after {
					top: 0.5rem;
					inset-inline-end: 0.1rem;
				}

				h3 {
					font: var(--sk-font-ui-small);
					color: var(--sk-fg-4);
					margin: 0;
					display: block;

					&:hover {
						color: var(--sk-fg-3);
					}
				}
			}

			label:has(:checked) {
				&::after {
					rotate: 90deg;
				}

				/* TODO remove :global once https://github.com/sveltejs/svelte/issues/13779 is fixed */
				:global(& + nav) {
					display: block;
				}
			}

			input {
				appearance: none;
				position: absolute;
				width: 100%;
				height: 100%;
				inset-inline-start: 0;
				top: 0;
			}

			nav {
				display: none;
				padding-block: 0;
				padding-inline: 3rem 0;
			}
		}

		@media (min-width: 75em) {
			position: fixed;
			display: flex;
			flex-direction: column;
			top: calc(14rem + var(--sk-strip-height));
			height: calc(100vh - 14rem - var(--sk-strip-height));
			inset-inline-start: calc(100dvw - var(--sidebar-width));
			width: var(--sidebar-width);
			box-sizing: border-box;

			input {
				display: none;
			}

			& label {
				font: var(--sk-font-h3);
				display: block;

				&::before {
					content: none !important;
				}

				h3 {
					margin: 0 0 0.3rem 0;
				}
			}

			nav {
				display: block;
				overflow-y: auto;
				scrollbar-width: none;
				margin-inline-start: -1rem; /* negative margin avoids focus rings being cut off */
				padding-block: 0 var(--sk-page-padding-top);
				padding-inline: 1rem var(--sk-page-padding-side);

				li {
					text-indent: 1ch hanging;
				}

				& > ul > li:first-child {
					display: list-item;
				}

				li ul {
					display: none;
				}

				li ul[data-active='true'] {
					display: block;
				}

				a.active {
					color: var(--sk-fg-1);
					text-decoration: underline;
				}
			}
		}
	}
</style>
