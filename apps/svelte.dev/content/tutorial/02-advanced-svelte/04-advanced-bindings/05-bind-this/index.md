---
title: "this"
---

يمكنك استخدام التوجيه (directive) الخاص `bind:this` للحصول على binding للقراءة فقط إلى عنصر (element) في الـ component.

يحاول الـ `$effect` في هذا التمرين إنشاء canvas context، لكن `canvas` قيمته `undefined`. ابدأ بالتصريح عنه (declare) في المستوى الأعلى من الـ component...

```svelte
/// file: App.svelte
<script>
	import { paint } from './gradient.js';

	+++let canvas;+++

	$effect(() => {
		// ...
	});
</script>
```

...ثم أضف التوجيه إلى العنصر `<canvas>`:

```svelte
/// file: App.svelte
<canvas +++bind:this={canvas}+++></canvas>
```

لاحظ أن قيمة `canvas` ستبقى `undefined` إلى أن يكتمل الـ mount للـ component، أي أنه لا يمكنك الوصول إليه قبل أن يعمل الـ `$effect`.
