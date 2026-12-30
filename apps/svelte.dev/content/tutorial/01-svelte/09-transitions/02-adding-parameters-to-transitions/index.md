---
title: "إضافة معاملات"
---

يمكن لدوال (function) الـ transition أن تقبل معاملات (parameter). استبدل الـ transition المسمّى `fade` بـ `fly`...

```svelte
/// file: App.svelte
<script>
	import { +++fly+++ } from 'svelte/transition';

	let visible = $state(true);
</script>
```

...وطبّقه على `<p>` مع بعض الخيارات:

```svelte
/// file: App.svelte
<p transition:+++fly={{ y: 200, duration: 2000 }}+++>
	+++Flies+++ in and out
</p>
```

لاحظ أن الـ transition _قابل للعكس_: إن بدّلت مربع الاختيار أثناء سريان الـ transition فسينتقل من النقطة الحالية، لا من البداية ولا من النهاية.
