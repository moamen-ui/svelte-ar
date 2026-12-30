---
title: {@render ...}
---

لعرض [snippet](snippet)، استخدم الوسم `{@render ...}`.

```svelte
{#snippet sum(a, b)}
	<p>{a} + {b} = {a + b}</p>
{/snippet}

{@render sum(1, 2)}
{@render sum(3, 4)}
{@render sum(5, 6)}
```

يمكن أن يكون التعبير (expression) معرِّفًا (identifier) مثل `sum`، أو أي تعبير JavaScript آخر:

```svelte
{@render (cool ? coolSnippet : lameSnippet)()}
```

## الـ snippets الاختيارية [#Optional-snippets]

إذا كان الـ snippet قد لا يكون معرَّفًا — مثلًا لأنه prop وارد — فيمكنك استخدام optional chaining حتى لا يُعرض إلا عندما يكون معرَّفًا:

```svelte
{@render children?.()}
```

وبدلًا من ذلك، استخدم كتلة (block) [`{#if ...}`](if) مع جملة `:else` لعرض محتوى بديل احتياطي (fallback):

```svelte
{#if children}
	{@render children()}
{:else}
	<p>fallback content</p>
{/if}
```
