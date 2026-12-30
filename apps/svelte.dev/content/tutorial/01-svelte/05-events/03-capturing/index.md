---
title: "الـ capturing"
---

عادةً تعمل معالجات الأحداث (event handler) أثناء مرحلة الـ [_bubbling_](https://developer.mozilla.org/en-US/docs/Learn/JavaScript/Building_blocks/Event_bubbling). لاحظ ما يحدث إذا كتبت شيئًا في `<input>` في هذا المثال: يعمل المعالج الداخلي أولًا، إذ يصعد الحدث ('bubbles') من الهدف إلى الـ document، ثم يعمل المعالج الخارجي.

أحيانًا تريد أن تعمل المعالجات أثناء مرحلة الـ _capture_ بدلًا من ذلك. أضف `capture` إلى نهاية اسم الحدث:

```svelte
/// file: App.svelte
<div onkeydown+++capture+++={(e) => alert(`<div> ${e.key}`)} role="presentation">
	<input onkeydown+++capture+++={(e) => alert(`<input> ${e.key}`)} />
</div>
```

والآن انعكس الترتيب بينهما. وإذا وُجد لحدث معيّن معالجات capturing وأخرى غير capturing، فستعمل معالجات الـ capturing أولًا.
