---
title: "الحالة"
tags: rune-state
---

في قلب Svelte نظام قوي من الـ _reactivity_ يُبقي الـ DOM متزامنًا مع حالة (state) تطبيقك، مثلًا استجابةً لحدث (event).

اجعل التصريح `count` تفاعليًا (reactive) بلفّ القيمة بـ `$state(...)`:

```js
/// file: App.svelte
let count = +++$state(0)+++;
```

يُسمّى هذا _rune_، وهو الطريقة التي تخبر بها Svelte أن `count` ليس متغيرًا (variable) عاديًا. تبدو الـ runes مثل الدوال (function) لكنها ليست كذلك، فهي جزء من اللغة نفسها عند استخدام Svelte.

لم يبقَ إلا تنفيذ `increment`:

```js
/// file: App.svelte
function increment() {
	+++count += 1;+++
}
```
