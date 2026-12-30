---
title: <svelte:element>
---

```svelte
<svelte:element this={expression} />
```

يتيح لك العنصر (element) `<svelte:element>` أن تعرض عنصرًا لا يُعرف وقت كتابة الشيفرة، كأن يأتي من CMS مثلًا. وتُطبَّق على العنصر كل الخصائص (property) ومستمعي الأحداث (event listener) الموجودة.

الـ binding الوحيد المدعوم هو `bind:this`، لأن الـ bindings المدمجة في Svelte لا تعمل مع العناصر العامة.

إذا كانت قيمة `this` فارغة (nullish) فلن يُعرض العنصر ولا أبناؤه (child).

وإذا كانت `this` اسم [عنصر void](https://developer.mozilla.org/en-US/docs/Glossary/Void_element) (مثل `br`) وكان `<svelte:element>` يحتوي على عناصر داخله، فسيُرمى خطأ وقت التشغيل (runtime) في وضع التطوير:

```svelte
<script>
	let tag = $state('hr');
</script>

<svelte:element this={tag}>
	This text cannot appear inside an hr element
</svelte:element>
```

يستنتج Svelte فضاء الأسماء (namespace) من العناصر المحيطة بالعنصر، لا من قيمة `this` (باستثناء `'svg'` نفسها). فإذا لم يكن عنصر SVG داخل عنصر `<svg>` عادي أو داخل عنصر آخر ذي فضاء أسماء معروف لـ SVG، فعليك تحديد فضاء الأسماء بالسمة (attribute) `xmlns`:

```svelte
<svelte:element this={tag} xmlns="http://www.w3.org/2000/svg" />
```

وينطبق ذلك أيضًا على أبناء SVG داخل `<svelte:element>` تكون قيمة `this` فيه `'svg'`. اضبط `xmlns` على العنصر الأب (parent) ليرث أبناؤه فضاء الأسماء الخاص بـ SVG:

```svelte
<svelte:element this={tag} xmlns="http://www.w3.org/2000/svg">
	<svelte:element this={childTag} />
</svelte:element>
```

وإذا لم يكن فضاء الأسماء صحيحًا، فقد تظهر عناصر SVG بعد الـ server rendering ثم تختفي عند إعادة إنشائها على العميل (client).

يجب أن تكون `this` وسم (tag) عنصر DOM صالحًا؛ أما أشياء مثل `#text` أو `svelte:head` فلن تعمل.
