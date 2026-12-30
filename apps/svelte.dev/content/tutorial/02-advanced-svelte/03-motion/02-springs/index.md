---
title: "الـ springs"
---

الصنف `Spring` بديل عن `Tween` غالبًا ما يعمل بصورة أفضل مع القيم التي تتغير باستمرار.

في هذا المثال لدينا دائرة تتبع الفأرة، وقيمتان — إحداثيات الدائرة وحجمها. فلنحوّلهما إلى springs:

```svelte
/// file: App.svelte
<script>
	+++import { Spring } from 'svelte/motion+++';

	let coords = +++new Spring+++({ x: 50, y: 50 });
	let size = +++new Spring+++(10);
</script>
```

كما هو الحال مع `Tween`، للـ springs خاصية (property) `target` قابلة للكتابة وخاصية `current` للقراءة فقط. حدّث معالجات الأحداث (event)...

```svelte
<svg
	onmousemove={(e) => {
		coords.+++target+++ = { x: e.clientX, y: e.clientY };
	}}
	onmousedown={() => (size.+++target+++ = 30)}
	onmouseup={() => (size.+++target+++ = 10)}
	role="presentation"
>
```

...وسمات (attribute) `<circle>`:

```svelte
<circle
	cx={coords.+++current+++.x}
	cy={coords.+++current+++.y}
	r={size.+++current+++}
></circle>
```

لكلا الـ springs قيمتان افتراضيتان هما `stiffness` و`damping`، وهما تتحكمان في مرونة الـ spring... أو لنقل «نطّاطيته». ويمكننا تحديد قيمنا الأولية:

```js
/// file: App.svelte
let coords = new Spring({ x: 50, y: 50 }, +++{
	stiffness: 0.1,
	damping: 0.25
}+++);
```

حرّك الفأرة يمينًا ويسارًا، وجرّب سحب المنزلقات لتتعرف على أثرها في سلوك الـ spring. ولاحظ أنه يمكنك تعديل القيم والـ spring ما زال يتحرك.
