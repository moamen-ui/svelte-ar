<script>
	import Hero from './_home/Hero.svelte';
	import Definition from './_home/Definition.svelte';
	import Community from './_home/Community.svelte';
</script>

<svelte:head>
	<title>Svelte بالعربية • تطوير الويب لنا جميعًا</title>
	<meta name="description" content="توثيق Svelte وSvelteKit بالعربية: ترجمة غير رسمية من المجتمع" />
	<meta property="og:title" content="Svelte بالعربية" />
</svelte:head>

<div class="home">
	<Hero />

	<Definition />

	<Community />
</div>

<style>
	.home :global {
		@media (min-width: 50em) {
			h2 {
				font: var(--sk-font-h1);
			}
		}
	}
</style>
