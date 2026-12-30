---
title: "الخصائص المخصصة"
tags: styles-custom-properties
---

يمكنك تمرير خصائص CSS المخصصة (custom property) إلى الـ components، سواء كانت ثابتة (static) أو ديناميكية (dynamic):

```svelte
<Slider
	bind:value
	min={0}
	max={100}
	--track-color="black"
	--thumb-color="rgb({r} {g} {b})"
/>
```

> [!NOTE] يجب تحديد الخصائص المخصصة واحدة واحدة، فلا يمكنك تمريرها عبر [الـ spread للسمات (attribute)](basic-markup#Spread-attributes).

داخل الـ component يمكننا قراءة هذه الخصائص المخصصة (وتحديد قيم احتياطية (fallback) لها) باستخدام [`var(...)`](https://developer.mozilla.org/en-US/docs/Web/CSS/Using_CSS_custom_properties):

```svelte
<style>
	.track {
		background: var(--track-color, #aaa);
	}

	.thumb {
		background: var(--thumb-color, blue);
	}
</style>
```

لا يلزمك تحديد القيم على الـ component مباشرةً؛ فما دامت الخصائص المخصصة معرَّفة على عنصر (element) أب، يستطيع الـ component استخدامها. ومن الشائع تعريف الخصائص المخصصة على العنصر `:root` في ملف أنماط (stylesheet) عام لتنطبق على تطبيقك كله.

## كيف يعمل [#How-it-works]

الشيفرة أعلاه تُحوَّل داخليًا إلى ما يلي:

```svelte
<svelte-css-wrapper style="display: contents; --track-color: black; --thumb-color: rgb({r} {g} {b})">
	<Slider
		bind:value
		min={0}
		max={100}
	/>
</svelte-css-wrapper>
```

وفي حالة عنصر (element) SVG يستخدم Svelte العنصر `<g>` بدلًا منه:

```svelte
<g style="--track-color: black; --thumb-color: rgb({r} {g} {b})">
	<Slider
		bind:value
		min={0}
		max={100}
	/>
</g>
```

> [!NOTE] العنصر الإضافي لا يؤثر في التخطيط، لكنه _يؤثر_ في أي محدِّدات (selector) CSS تستخدم مثلًا الرمز `>` (combinator) لاستهداف عنصر داخل حاوية الـ component مباشرةً.
