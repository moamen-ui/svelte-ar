---
title: "كتل each"
tags: template-each
---

عند بناء واجهات المستخدم ستجد نفسك كثيرًا تتعامل مع قوائم من البيانات. في هذا التمرين كررنا markup الزر `<button>` عدة مرات، مع تغيير اللون في كل مرة، لكن لا يزال هناك المزيد لإضافته.

وبدلًا من النسخ واللصق والتعديل بجهد شاق، يمكننا حذف كل الأزرار عدا الأول، ثم استخدام كتلة (block) `each`:

```svelte
/// file: App.svelte
<div>
	+++{#each colors as color}+++
		<button
			style="background: red"
			aria-label="red"
			aria-current={selected === 'red'}
			onclick={() => selected = 'red'}
		></button>
	+++{/each}+++
</div>
```

> [!NOTE] يمكن أن يكون التعبير (expression) (`colors` في هذه الحالة) أي iterable أو كائن (object) يشبه المصفوفة (array)، أي أي شيء يعمل مع [`Array.from`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/from).

والآن علينا أن نستخدم المتغير (variable) `color` بدلًا من `"red"`:

```svelte
/// file: App.svelte
<div>
	{#each colors as color}
		<button
			style="background: +++{color}+++"
			aria-label=+++{color}+++
			aria-current={selected === +++color+++}
			onclick={() => selected = +++color+++}
		></button>
	{/each}
</div>
```

يمكنك الحصول على _الفهرس_ الحالي بوصفه وسيطًا (argument) ثانيًا، هكذا:

```svelte
/// file: App.svelte
<div>
	{#each colors as color, +++i}+++
		<button
			style="background: {color}"
			aria-label={color}
			aria-current={selected === color}
			onclick={() => selected = color}
		>+++{i + 1}+++</button>
	{/each}
</div>
```
