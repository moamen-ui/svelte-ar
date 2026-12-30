---
title: "الـ binding مع نسخة الـ component"
---

كما يمكنك عمل bind لعناصر (element) الـ DOM، يمكنك عمل bind لنسخ (instance) الـ components نفسها باستخدام `bind:this`.

يفيد هذا في الحالات النادرة التي تحتاج فيها إلى التعامل مع الـ component برمجيًا (بدلًا من تزويده بـ props محدَّثة). فإذا عدنا إلى تطبيق الـ canvas الذي صنعناه [قبل بضعة تمارين](attach)، فسيكون من الجيد إضافة زر لمسح الشاشة.

لنصدّر أولًا دالة (function) من `Canvas.svelte`:

```svelte
/// file: Canvas.svelte
let canvas = $state();
let context = $state();
let coords = $state();

+++export function clear() {
	context.clearRect(0, 0, canvas.width, canvas.height);
}+++
```

ثم أنشئ مرجعًا إلى نسخة الـ component:

```js
/// file: App.svelte
let selected = $state(colors[0]);
let size = $state(10);
let showMenu = $state(true);

+++let canvas;+++
```

```svelte
/// file: App.svelte
<Canvas +++bind:this={canvas}+++ color={selected} size={size} />
```

وأخيرًا، أضف زرًا يستدعي الدالة `clear`:

```svelte
/// file: App.svelte
<div class="controls">
	<button class="show-menu" onclick={() => showMenu = !showMenu}>
		{showMenu ? 'close' : 'menu'}
	</button>

+++	<button onclick={() => canvas.clear()}>
		clear
	</button>+++
</div>
```
