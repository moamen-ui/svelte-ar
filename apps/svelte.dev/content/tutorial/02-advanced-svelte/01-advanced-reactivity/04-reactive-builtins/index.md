---
title: "الكائنات المدمجة التفاعلية"
---

يأتي Svelte مع عدة أصناف تفاعلية (reactive) يمكنك استخدامها بدلًا من كائنات (object) JavaScript المدمجة، وهي `Map` و`Set` و`Date` و`URL` و`URLSearchParams`.

في هذا التمرين، كان بإمكاننا التصريح عن `date` بـ `$state(new Date())` وإعادة إسناده داخل `setInterval`. لكن البديل الأجمل هو استخدام `SvelteDate` من [`svelte/reactivity`](/docs/svelte/svelte-reactivity):

```svelte
/// file: App.svelte
<script>
	+++import { SvelteDate } from 'svelte/reactivity';+++

	let date = new +++SvelteDate();+++

	// ...
</script>
```
