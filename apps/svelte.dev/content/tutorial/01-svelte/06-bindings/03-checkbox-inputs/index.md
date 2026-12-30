---
title: "مربعات الاختيار"
---

تُستخدم مربعات الاختيار للتبديل بين حالتين. وبدلًا من عمل bind لـ `input.value` نعمل bind لـ `input.checked`:

```svelte
/// file: App.svelte
<input type="checkbox" +++bind:+++checked={yes}>
```
