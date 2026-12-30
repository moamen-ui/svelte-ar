---
title: "أنماط الـ component"
tags: styles-global, styles-custom-properties
---

كثيرًا ما تحتاج إلى التأثير في الأنماط داخل component ابن. فلنفترض أننا نريد جعل هذه الصناديق حمراء وخضراء وزرقاء.

إحدى الطرق لذلك استخدام المعدِّل `:global` في CSS، وهو يتيح لك استهداف العناصر (element) داخل components أخرى دون تمييز:

```svelte
/// file: App.svelte
<style>
	.boxes :global(.box:nth-child(1)) {
		background-color: red;
	}

	.boxes :global(.box:nth-child(2)) {
		background-color: green;
	}

	.boxes :global(.box:nth-child(3)) {
		background-color: blue;
	}
</style>
```

لكن هناك أسبابًا كثيرة تدعو إلى _عدم_ فعل ذلك. فأولًا، هو مطوّل جدًا. وثانيًا، هو هشّ: أي تغيير في تفاصيل تنفيذ `Box.svelte` قد يعطّل المحدِّد (selector).

والأهم من ذلك كله أنه تدخّل غير مهذّب. فالأَولى أن يقرر الـ component بنفسه أي الأنماط يمكن التحكم بها من «الخارج»، كما يقرر أي المتغيرات (variable) يعرضها بوصفها props. وينبغي استخدام `:global` بوصفه مخرج طوارئ (escape hatch) وملاذًا أخيرًا.

داخل `Box.svelte`، غيّر `background-color` ليتحدد بواسطة [خاصية CSS مخصصة (custom property)](https://developer.mozilla.org/en-US/docs/Web/CSS/--*):

```svelte
/// file: Box.svelte
<style>
	.box {
		width: 5em;
		height: 5em;
		border-radius: 0.5em;
		margin: 0 0 1em 0;
		background-color: +++var(--color, #ddd)+++;
	}
</style>
```

يمكن لأي عنصر أب (مثل `<div class="boxes">`) أن يعيّن قيمة `--color`، كما يمكننا تعيينها على components بعينها:

```svelte
/// file: App.svelte
<div class="boxes">
	<Box +++--color="red"+++ />
	<Box +++--color="green"+++ />
	<Box +++--color="blue"+++ />
</div>
```

ويمكن أن تكون القيم ديناميكية (dynamic) مثل أي سمة (attribute) أخرى.

> [!NOTE] تعمل هذه الميزة بلفّ كل component في عنصر له `display: contents` عند الحاجة، وتطبيق الخصائص المخصصة عليه. وإن فحصت العناصر فسترى markup كهذا:
>
> ```svelte
> <svelte-css-wrapper style="display: contents; --color: red;">
> 	<!-- contents -->
> </svelte-css-wrapper>
> ```
>
> بسبب `display: contents` لن يؤثر ذلك في التخطيط، لكن العنصر الإضافي _قد_ يؤثر في محدِّدات مثل `.parent > .child`.
