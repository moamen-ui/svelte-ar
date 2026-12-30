---
title: <svelte:element>
---

أحيانًا لا تعرف مسبقًا أي عنصر (element) ينبغي عرضه. فبدلًا من كتابة قائمة طويلة من كتل (block) `{#if ...}`...

```svelte
/// file: App.svelte
{#if selected === 'h1'}
	<h1>I'm a <code>&amp;lt;h1&amp;gt;</code> element</h1>
{:else}
	<p>TODO others</p>
{/if}
```

...يمكننا استخدام `<svelte:element>`:

```svelte
/// file: App.svelte
+++<svelte:element this={selected}>
	I'm a <code>&amp;lt;{selected}&amp;gt;</code> element
</svelte:element>+++
```

يمكن أن تكون قيمة `this` أي سلسلة نصية (string)، أو قيمة falsy، وفي هذه الحالة الأخيرة لا يُعرض أي عنصر.
