---
title: "الـ bindings في <svelte:window>"
---

يمكننا أيضًا عمل bind لبعض خصائص (property) `window`، مثل `scrollY`:

```svelte
/// file: App.svelte
<svelte:window +++bind:scrollY={y}+++ />
```

وهذه هي قائمة الخصائص التي يمكنك عمل bind لها:

- `innerWidth`
- `innerHeight`
- `outerWidth`
- `outerHeight`
- `scrollX`
- `scrollY`
- `online` — اسم بديل (alias) لـ `window.navigator.onLine`

وكلها للقراءة فقط ما عدا `scrollX` و`scrollY`.
