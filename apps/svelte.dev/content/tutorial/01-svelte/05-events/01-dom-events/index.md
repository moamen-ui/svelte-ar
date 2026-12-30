---
title: "أحداث الـ DOM"
---

كما رأينا باختصار من قبل، يمكنك الاستماع إلى أي حدث (event) من أحداث الـ DOM على عنصر (element) ما (مثل click أو [pointermove](https://developer.mozilla.org/en-US/docs/Web/API/Element/pointermove_event)) باستخدام دالة (function) على الصورة `on<name>`:

```svelte
/// file: App.svelte
<div +++onpointermove={onpointermove}+++ role="presentation">
	The pointer is at {Math.round(m.x)} x {Math.round(m.y)}
</div>
```

كما هو الحال مع أي خاصية (property) يتطابق اسمها مع قيمتها، يمكننا استخدام الصيغة المختصرة (shorthand):

```svelte
/// file: App.svelte
<div +++{onpointermove}+++ role="presentation">
	The pointer is at {Math.round(m.x)} x {Math.round(m.y)}
</div>
```
