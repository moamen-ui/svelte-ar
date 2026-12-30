---
title: <svelte:window>
---

كما يمكنك إضافة مستمعي أحداث (event listener) إلى أي عنصر (element) في الـ DOM، يمكنك إضافتها إلى الكائن (object) `window` باستخدام `<svelte:window>`.

لدينا بالفعل دالة (function) `onkeydown` مصرَّح عنها، ولم يبقَ إلا أن نربطها:

```svelte
/// file: App.svelte
<svelte:window +++{onkeydown}+++ />
```
