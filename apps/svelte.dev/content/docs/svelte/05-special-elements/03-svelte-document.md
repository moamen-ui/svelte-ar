---
title: <svelte:document>
---

```svelte
<svelte:document onevent={handler} />
```

```svelte
<svelte:document bind:prop={value} />
```

على غرار `<svelte:window>`، يتيح لك هذا العنصر (element) إضافة مستمعين (listener) لأحداث (event) `document` مثل `visibilitychange`، وهي أحداث لا تُطلَق على `window`. كما يتيح لك استخدام [الـ attachments](@attach) على `document`.

وكما في `<svelte:window>`، لا يجوز أن يظهر هذا العنصر إلا على المستوى الأعلى من الـ component، ولا يجوز وضعه داخل كتلة (block) أو عنصر آخر.

```svelte
<svelte:document onvisibilitychange={handleVisibilityChange} {@attach someAttachment} />
```

يمكنك أيضًا عمل bind للخصائص (property) التالية:

- `activeElement`
- `fullscreenElement`
- `pointerLockElement`
- `visibilityState`

كلها للقراءة فقط.
