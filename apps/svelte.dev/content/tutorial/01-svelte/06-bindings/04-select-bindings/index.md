---
title: "الـ bindings مع select"
---

يمكننا أيضًا استخدام `bind:value` مع العناصر (element) `<select>`:

```svelte
/// file: App.svelte
<select
    +++bind:+++value={selected}
    onchange={() => answer = ''}
>
```

لاحظ أن قيم `<option>` هنا كائنات (object) وليست سلاسل نصية (string). ولا يمانع Svelte في ذلك.

> [!NOTE] لأننا لم نضبط قيمة أولية للمتغير `selected`، سيسند الـ binding إليه القيمة الافتراضية (أول عنصر في القائمة) تلقائيًا. لكن احذر: إلى أن تتم تهيئة الـ binding يبقى `selected` غير معرَّف (undefined)، فلا يصحّ أن نشير دون تحقق إلى `selected.id` مثلًا في الـ template.
