---
title: <svelte:body>
---

```svelte
<svelte:body onevent={handler} />
```

على غرار `<svelte:window>`، يتيح لك هذا العنصر (element) إضافة مستمعين (listener) لأحداث (event) `document.body` مثل `mouseenter` و`mouseleave`، وهي أحداث لا تُطلَق على `window`. كما يتيح لك استخدام [الـ attachments](@attach) على العنصر `<body>`.

وكما في `<svelte:window>` و`<svelte:document>`، لا يجوز أن يظهر هذا العنصر إلا على المستوى الأعلى من الـ component، ولا يجوز وضعه داخل كتلة (block) أو عنصر آخر.

```svelte
<svelte:body onmouseenter={handleMouseenter} onmouseleave={handleMouseleave} {@attach someAttachment} />
```
