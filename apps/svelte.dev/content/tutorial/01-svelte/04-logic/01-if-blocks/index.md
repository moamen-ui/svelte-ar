---
title: "كتل if"
tags: template-if
---

ليس في HTML طريقة للتعبير عن _المنطق_، كالشروط والحلقات التكرارية. أما في Svelte فهناك.

لعرض markup بشرط معيّن، نلفّه في كتلة (block) `if`. فلنضف نصًا يظهر عندما تكون قيمة `count` أكبر من `10`:

```svelte
/// file: App.svelte
<button onclick={increment}>
	Clicked {count}
	{count === 1 ? 'time' : 'times'}
</button>

+++{#if count > 10}
	<p>{count} is greater than 10</p>
{/if}+++
```

جرّبه: حدّث الـ component، واضغط الزر بضع مرات.
