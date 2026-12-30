---
title: <svelte:body>
---

على غرار `<svelte:window>` و`<svelte:document>`، يتيح لك العنصر (element) `<svelte:body>` الاستماع إلى الأحداث (event) التي تُطلَق على `document.body`. ويفيد هذا مع الحدثين `mouseenter` و`mouseleave` اللذين لا يُطلَقان على `window`.

أضف معالجي `onmouseenter` و`onmouseleave` إلى الوسم (tag) `<svelte:body>`...

```svelte
/// file: App.svelte
<svelte:body
	+++onmouseenter={() => hereKitty = true}+++
	+++onmouseleave={() => hereKitty = false}+++
/>
```

...ثم مرّر المؤشر فوق `<body>`.
