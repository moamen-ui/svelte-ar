---
title: "حقول النص"
tags: template-bind
---

القاعدة العامة أن تدفّق البيانات في Svelte _من الأعلى إلى الأسفل_: يستطيع الـ component الأب تعيين props على الـ component الابن، ويستطيع الـ component تعيين سمات (attribute) على العنصر (element)، أما العكس فلا.

لكن من المفيد أحيانًا كسر هذه القاعدة. خذ العنصر `<input>` في هذا الـ component: يمكننا _فعلًا_ إضافة معالج حدث (event handler) `oninput` يسند إلى `name` القيمة `event.target.value`، لكن ذلك فيه قدر من الشيفرة المتكررة (boilerplate). ويزداد الأمر سوءًا مع عناصر النماذج (form) الأخرى كما سنرى.

بدلًا من ذلك، يمكننا استخدام التوجيه (directive) `bind:value`:

```svelte
/// file: App.svelte
<input +++bind:+++value={name}>
```

ومعنى ذلك أن تغيّر `name` يحدّث الـ `<input>`، وأن تغيّر الـ `<input>` يحدّث `name` أيضًا.
