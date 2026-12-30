---
title: "كتل else"
---

كما في JavaScript، يمكن أن تكون لكتلة (block) `if` كتلة `else`:

```svelte
/// file: App.svelte
{#if count > 10}
	<p>{count} is greater than 10</p>
+++{:else}
	<p>{count} is between 0 and 10</p>+++
{/if}
```

تفتح `{#...}` كتلة، وتغلق `{/...}` كتلة، وتُكمل `{:...}` كتلة. تهانينا، فقد تعلمت بالفعل تقريبًا كل الصياغة (syntax) التي يضيفها Svelte إلى HTML.
