---
title: <svelte:document>
---

يتيح لك العنصر (element) `<svelte:document>` الاستماع إلى الأحداث (event) التي تُطلَق على `document`. ويفيد هذا مع أحداث مثل `selectionchange` التي لا تُطلَق على `window`.

أضف معالج `onselectionchange` إلى الوسم (tag) `<svelte:document>`:

```svelte
/// file: App.svelte
<svelte:document +++{onselectionchange}+++ />
```

> [!NOTE] تجنّب معالجات `mouseenter` و`mouseleave` على هذا العنصر، لأن هذين الحدثين لا يُطلَقان على `document` في جميع المتصفحات. استخدم `<svelte:body>` بدلًا منه.
