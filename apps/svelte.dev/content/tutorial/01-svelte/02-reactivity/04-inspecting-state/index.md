---
title: "فحص الحالة"
tags: rune-inspect
---

كثيرًا ما يفيد أن تتتبّع قيمة جزء من الحالة (state) وهي تتغير بمرور الوقت.

داخل الدالة (function) `addNumber` أضفنا عبارة (statement) `console.log`. لكن إذا ضغطت الزر وفتحت درج الـ console (بالزر الموجود على يمين شريط الـ URL)، فسترى تحذيرًا ورسالة تفيد بأنه تعذّر نسخ الرسالة.

ذلك لأن `numbers` هو [proxy](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Proxy) تفاعلي (reactive). وهناك أمران يمكننا فعلهما. أولًا، يمكننا إنشاء _snapshot_ غير تفاعلي للحالة بـ `$state.snapshot(...)`:

```js
/// file: App.svelte
function addNumber() {
	numbers.push(numbers.length + 1);
	console.log(+++$state.snapshot(numbers)+++);
}
```

أو يمكننا استخدام الـ rune المسمّى `$inspect` ليسجّل تلقائيًا snapshot للحالة كلما تغيّرت. وتُحذف هذه الشيفرة تلقائيًا من البناء الخاص بالإنتاج:

```js
/// file: App.svelte
function addNumber() {
	numbers.push(numbers.length + 1);
	---console.log($state.snapshot(numbers));---
}

+++$inspect(numbers);+++
```

يمكنك تخصيص طريقة عرض المعلومات باستخدام `$inspect(...).with(fn)`، فمثلًا يمكنك استخدام `console.trace` لمعرفة المكان الذي نشأ منه تغيّر الحالة:

```js
/// file: App.svelte
$inspect(numbers)+++.with(console.trace)+++;
```
