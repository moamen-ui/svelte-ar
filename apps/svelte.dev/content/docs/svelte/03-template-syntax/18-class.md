---
title: class
tags: template-class
---

استخدم السمة (attribute) `class` لتحديد الأصناف (class) في CSS على العناصر (element).

## السمات [#Attributes]

تُعامل القيم البسيطة (primitive) مثل أي سمة (attribute) أخرى:

```svelte
<div class={large ? 'large' : 'small'}>...</div>
```

> [!NOTE]
> لأسباب تاريخية، تُحوَّل قيم falsy مثل `false` و`NaN` إلى نص (`class="false"`)، بينما تؤدي `class={undefined}` (أو `null`) إلى حذف السمة بالكامل. وفي إصدار مستقبلي من Svelte ستؤدي كل قيم falsy إلى حذف `class`.

### الكائنات والمصفوفات [#Objects-and-arrays]

منذ Svelte 5.16، يمكن أن تكون قيمة `class` كائنًا (object) أو مصفوفة (array)، وتُحوَّل إلى سلسلة نصية (string) بطريقة مشابهة لـ [clsx](https://github.com/lukeed/clsx).

إذا كانت القيمة كائنًا، تُضاف المفاتيح (key) التي قيمتها truthy:

```svelte
<script>
	let { cool } = $props();
</script>

<!-- results in `class="cool"` if `cool` is truthy,
     `class="lame"` otherwise -->
<div class={{ cool, lame: !cool }}>...</div>
```

وإذا كانت القيمة مصفوفة، تُدمج قيم truthy:

```svelte
<!-- if `faded` and `large` are both truthy, results in
     `class="saturate-0 opacity-50 scale-200"` -->
<div class={[faded && 'saturate-0 opacity-50', large && 'scale-200']}>...</div>
```

لاحظ أنه سواء استخدمنا صيغة المصفوفة أو صيغة الكائن، يمكننا ضبط عدة أصناف (class) في الوقت نفسه بشرط واحد، وهذا مفيد خصوصًا عند استخدام أدوات مثل Tailwind.

وعلى خلاف clsx، يتيح لك Svelte إزالة صنف أُضيف سابقًا في المصفوفة بإسناد `false` إليه، أما إسناد `undefined` فيتركه كما هو:

```svelte
<div class={['foo bar', { bar: false }]}>...</div> <!-- class="foo" -->
<div class={['foo bar', { bar: undefined }]}>...</div> <!-- class="foo bar" -->
```

يمكن أن تحتوي المصفوفات على مصفوفات وكائنات، وسيسطّحها Svelte. وهذا مفيد، مثلًا، لدمج الأصناف المحلية مع الـ props:

```svelte
<!--- file: Button.svelte --->
<script>
	let props = $props();
</script>

<button {...props} class={['cool-button', props.class]}>
	{@render props.children?.()}
</button>
```

ويمكن لمستخدم هذا الـ component أن يمزج بالمرونة نفسها بين الكائنات والمصفوفات والنصوص:

```svelte
<!--- file: App.svelte --->
<script>
	import Button from './Button.svelte';
	let useTailwind = $state(false);
</script>

<Button
	onclick={() => useTailwind = true}
	class={{ 'bg-blue-700 sm:w-1/2': useTailwind }}
>
	Accept the inevitability of Tailwind
</Button>
```

ومنذ Svelte 5.19، يوفّر Svelte أيضًا النوع (type) `ClassValue`، وهو نوع القيمة التي تقبلها السمة `class` على العناصر (element). وهذا مفيد إن أردت اسم صنف آمن الأنواع في الـ props الخاصة بالـ component:

```svelte
<script lang="ts">
	import type { ClassValue } from 'svelte/elements';

	const props: { class: ClassValue } = $props();
</script>

<div class={['original', props.class]}>...</div>
```

## التوجيه `class:` [#The-class:-directive]

> [!LEGACY] التوجيه (directive) `class:` مهمل. استخدم بدلًا منه السمة `class` مع [الكائنات (object) والمصفوفات (array)](#Attributes-Objects-and-arrays).

```svelte
<!-- These are equivalent -->
<div class={{ cool, lame: !cool }}>...</div>
<div class:cool={cool} class:lame={!cool}>...</div>
```

وكما هي الحال مع التوجيهات الأخرى، يمكننا استخدام صيغة مختصرة (shorthand) عندما يتطابق اسم الصنف (class) مع القيمة:

```svelte
<div class:cool class:lame={!cool}>...</div>
```
