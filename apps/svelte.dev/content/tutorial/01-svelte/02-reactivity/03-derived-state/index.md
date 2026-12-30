---
title: "الـ derived state"
tags: rune-derived
---

كثيرًا ما ستحتاج إلى _اشتقاق_ حالة (state) من حالة أخرى. ولهذا لدينا الـ rune المسمّى `$derived`:

```js
/// file: App.svelte
let numbers = $state([1, 2, 3, 4]);
+++let total = $derived(numbers.reduce((t, n) => t + n, 0));+++
```

يمكننا الآن استخدامه في الـ markup:

```svelte
/// file: App.svelte
<p>{numbers.join(' + ')} = +++{total}+++</p>
```

يُعاد تقييم التعبير (expression) داخل التصريح `$derived` كلما تحدّثت الـ dependencies الخاصة به (في هذه الحالة `numbers` فقط).
