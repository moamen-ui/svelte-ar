---
title: "السمة class"
tags: template-class
---

مثل أي سمة (attribute) أخرى، يمكنك تحديد الأصناف (class) بتعبير JavaScript. وهنا يمكننا إضافة الصنف `flipped` إلى البطاقة:

```svelte
/// file: App.svelte
<button
	class="card {+++flipped ? 'flipped' : ''+++}"
	onclick={() => flipped = !flipped}
>
```

وهذا يعمل كما هو متوقع: إن ضغطت على البطاقة الآن فستنقلب.

لكن يمكننا تحسينه. فإضافة صنف أو إزالته بناءً على شرط ما نمط (pattern) شائع جدًا في تطوير واجهات المستخدم، ولذلك يتيح لك Svelte تمرير كائن (object) أو مصفوفة (array) تحوّلها [clsx](https://github.com/lukeed/clsx) إلى سلسلة نصية (string).

```svelte
/// file: App.svelte
<button
	+++class={["card", { flipped }]}+++
	onclick={() => flipped = !flipped}
>
```

ومعنى ذلك: «أضف الصنف `card` دائمًا، وأضف الصنف `flipped` كلما كانت قيمة `flipped` truthy».

لمزيد من الأمثلة على الجمع بين الأصناف الشرطية، [انظر توثيق `class`](/docs/svelte/class).
