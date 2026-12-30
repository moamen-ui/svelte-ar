---
title: $$slots
---

في الـ runes mode، نعرف أي [snippets](snippet) مُرِّرت إلى الـ component، لأنها مجرد props عادية.

أما في الـ legacy mode، فالطريقة لمعرفة ما إذا مُرِّر محتوى إلى slot معيّن هي الكائن (object) `$$slots`، ومفاتيحه (key) هي أسماء الـ slots التي مرّرها الـ component الأب.

```svelte
<!--- file: Card.svelte --->
<div>
	<slot name="title" />
	{#if $$slots.description}
		<!-- This <hr> and slot will render only if `slot="description"` is provided. -->
		<hr />
		<slot name="description" />
	{/if}
</div>
```

```svelte
<!--- file: App.svelte --->
<Card>
	<h1 slot="title">Blog Post Title</h1>
	<!-- No slot named "description" was provided so the optional slot will not be rendered. -->
</Card>
```
