---
title: "setContext وgetContext"
---

يوفّر الـ context API آلية تتيح للـ components «التحدث» إلى بعضها دون تمرير البيانات والدوال (function) على شكل props، أو عمل dispatch لعدد كبير من الأحداث (event). إنه من الميزات المتقدمة، لكنه مفيد. في هذا التمرين سنعيد إنشاء العمل الفني [Schotter](https://collections.vam.ac.uk/item/O221321/schotter-print-nees-georg/) لجورج نيس (George Nees)، من رواد الفن التوليدي، باستخدام الـ context API.

داخل `Canvas.svelte` توجد دالة باسم `addItem` تضيف عنصرًا إلى الـ canvas. يمكننا إتاحتها للـ components الموجودة داخل `<Canvas>`، مثل `<Square>`، باستخدام `setContext`:

```js
/// file: Canvas.svelte
+++import { setContext } from 'svelte';+++
import { SvelteSet } from 'svelte/reactivity';

let { width = 100, height = 100, children } = $props();

let canvas;
let items = new SvelteSet();

+++setContext('canvas', { addItem });+++

function addItem(fn) {
	$effect(() => {
		items.add(fn);
		return () => items.delete(fn);
	});
}
```

وداخل الـ components الأبناء (child) يمكننا الآن الحصول على الـ context باستخدام، كما تتوقع، `getContext`:

```js
/// file: Square.svelte
+++import { getContext } from 'svelte';+++

let { x, y, size, rotate } = $props();

+++getContext('canvas').addItem(draw);+++
```

حتى الآن، لا جديد... وهذا مملّ بعض الشيء. فلنضف شيئًا من العشوائية إلى الشبكة:

```svelte
/// file: App.svelte
<div class="container">
	<Canvas width={800} height={1200}>
		{#each Array(12) as _, c}
			{#each Array(22) as _, r}
				<Square
					x={180 + c * 40+++ + jitter(r * 2)+++}
					y={180 + r * 40+++ + jitter(r * 2)+++}
					size={40}
					+++rotate={jitter(r * 0.05)}+++
				/>
			{/each}
		{/each}
	</Canvas>
</div>
```

يجب استدعاء `setContext` و`getContext` أثناء تهيئة الـ component، حتى يرتبط الـ context ارتباطًا صحيحًا. أما المفتاح (key)، وهو `'canvas'` هنا، فيمكن أن يكون أي شيء تريده، بما في ذلك قيم ليست سلاسل نصية (string)، وهذا مفيد للتحكم في من يستطيع الوصول إلى الـ context.

> [!NOTE] يمكن أن يحتوي كائن (object) الـ context على أي شيء، بما في ذلك حالة (state) تفاعلية. وهذا يتيح لك تمرير قيم تتغير مع الوقت إلى الـ components الأبناء:
>
> ```js
> // in a parent component
> import { setContext } from 'svelte';
>
> let context = $state({...});
> setContext('my-context', context);
> ```
>
> ```js
> // in a child component
> import { getContext } from 'svelte';
>
> const context = getContext('my-context');
> ```
