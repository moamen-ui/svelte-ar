---
title: "التوجيه transition"
tags: transitions
---

يمكننا بناء واجهات مستخدم أجمل بإدخال العناصر (element) إلى الـ DOM وإخراجها منه بانتقال سلس. ويجعل Svelte ذلك سهلًا جدًا بالتوجيه (directive) `transition`.

أولًا، استورد الدالة (function) `fade` من `svelte/transition`...

```svelte
/// file: App.svelte
<script>
	+++import { fade } from 'svelte/transition';+++

	let visible = $state(true);
</script>
```

...ثم أضفها إلى العنصر `<p>`:

```svelte
/// file: App.svelte
<p +++transition:fade+++>
	Fades in and out
</p>
```
