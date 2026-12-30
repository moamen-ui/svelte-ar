---
title: "حقول الأرقام"
---

في الـ DOM تكون قيمة كل حقل إدخال سلسلة نصية (string). وهذا غير مفيد حين تتعامل مع حقول الأرقام — `type="number"` و`type="range"` — إذ عليك أن تتذكر تحويل `input.value` قبل استخدامها.

أما مع `bind:value` فيتولى Svelte ذلك عنك:

```svelte
/// file: App.svelte
<label>
	<input type="number" +++bind:+++value={a} min="0" max="10" />
	<input type="range" +++bind:+++value={a} min="0" max="10" />
</label>

<label>
	<input type="number" +++bind:+++value={b} min="0" max="10" />
	<input type="range" +++bind:+++value={b} min="0" max="10" />
</label>
```
