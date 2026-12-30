---
title: "الـ stores"
---

قبل ظهور الـ runes في Svelte 5، كانت الـ stores الطريقة المعتادة للتعامل مع الحالة (state) التفاعلية خارج الـ components. لم يعد الأمر كذلك الآن، لكنك ستظل تصادف الـ stores في قواعد الشيفرة والمكتبات القائمة، فمن المفيد أن تعرف كيف تستخدمها.

> [!NOTE] لن نتناول كيفية إنشاء stores مخصصة بنفسك — وللاطلاع على ذلك [راجع التوثيق](/docs/svelte/stores).

لنعد إلى المثال من تمرين [الـ reactivity في كل مكان](universal-reactivity)، لكن سننفّذ الحالة المشتركة هذه المرة باستخدام store.

في `shared.js` نصدّر حاليًا `count`، وهو رقم. حوّله إلى writable store:

```js
/// file: shared.js
+++import { writable } from 'svelte/store';+++

export const count = +++writable(0)+++;
```

للإشارة إلى قيمة الـ store نضع قبله الرمز `$`. في `Counter.svelte`، حدّث النص داخل `<button>` بحيث لا يظهر فيه `[object Object]` بعد الآن:

```svelte
/// file: Counter.svelte
<button onclick={() => {}}>
	clicks: {+++$count+++}
</button>
```

وأخيرًا، أضف معالج الحدث (event handler). ولأن هذا writable store، يمكننا تحديث قيمته برمجيًا باستخدام الدالة `set` أو `update`...

```js
count.update((n) => n + 1);
```

...لكن بما أننا داخل component فيمكننا مواصلة استخدام البادئة `$`:

```svelte
/// file: Counter.svelte
<button onclick={() => +++$count += 1+++}>
	clicks: {$count}
</button>
```
