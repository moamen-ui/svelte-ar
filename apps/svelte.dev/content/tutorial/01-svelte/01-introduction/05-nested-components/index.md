---
title: "الـ components المتداخلة"
---

لن يكون عمليًا أن تضع تطبيقك كله في component واحد. بدلًا من ذلك، يمكننا استيراد components من ملفات أخرى وتضمينها في الـ markup.

أضف وسم `<script>` في أعلى `App.svelte` يستورد `Nested.svelte`...

```svelte
/// file: App.svelte
+++<script>
	import Nested from './Nested.svelte';
</script>+++
```

...وضمّن الـ component `<Nested />`:

```svelte
/// file: App.svelte
<p>This is a paragraph.</p>
+++<Nested />+++
```

لاحظ أنه رغم وجود عنصر (element) `<p>` في `Nested.svelte`، فإن الأنماط الموجودة في `App.svelte` لا تتسرب إليه.

> [!NOTE] تبدأ أسماء الـ components بحرف كبير (capital) لتمييزها عن عناصر HTML.
