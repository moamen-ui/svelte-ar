---
title: {@const ...}
---

> [!NOTE] الصياغة `{@const x = y}` قديمة (legacy) — استخدم بدلًا منها [`{const x = $derived(y)}`](declaration-tags)

يعرّف الوسم (tag) `{@const ...}` ثابتًا (constant) محليًا (local).

```svelte
{#each boxes as box}
	{@const area = box.width * box.height}
	{box.width} * {box.height} = {area}
{/each}
```

لا يُسمح بالوسم `{@const}` إلا ابنًا مباشرًا (child) لإحدى الكتل (block) مثل `{#if ...}` و`{#each ...}` و`{#snippet ...}` وما شابهها، أو لـ `<Component />` أو `<svelte:boundary>`.
