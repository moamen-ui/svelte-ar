---
title: "الوسم attach"
tags: attachments
---

الـ attachments هي في جوهرها دوال (function) من نوع lifecycle تعمل على مستوى العنصر (element). وهي مفيدة في أمور مثل:

- التعامل مع مكتبات الجهات الخارجية
- الصور المحمّلة تحميلًا كسولًا (lazy)
- تلميحات الأدوات (tooltip)
- إضافة معالجات أحداث (event handler) مخصصة

في هذا التطبيق يمكنك الرسم على `<canvas>`، وتغيير الألوان وحجم الفرشاة من القائمة. لكن إن فتحت القائمة وتنقلت بين خياراتها بمفتاح Tab فسترى سريعًا أن التركيز (focus) لا يبقى _محصورًا_ داخل النافذة.

> [!NOTE] لا يركّز Safari افتراضيًا بمفتاح Tab إلا على حقول النص والقوائم المنبثقة. ولمتابعة هذا التمرين في Safari استخدم Option + Tab، أو فعّل «Tab to highlight» في الإعدادات المتقدمة لـ Safari.

يمكننا إصلاح ذلك بـ attachment. استورد `trapFocus` من `attachments.svelte.js`...

```svelte
/// file: App.svelte
<script>
	import Canvas from './Canvas.svelte';
	+++import { trapFocus } from './attachments.svelte.js';+++

	const colors = ['red', 'orange', 'yellow', 'green', 'blue', 'indigo', 'violet', 'white', 'black'];

	let selected = $state(colors[0]);
	let size = $state(10);
	let showMenu = $state(true);
</script>
```

...ثم أضفه إلى القائمة بالوسم `{@attach}`:

```svelte
/// file: App.svelte
<div class="menu" +++{@attach trapFocus}+++>
```

لنلقِ نظرة على الدالة `trapFocus` في `attachments.svelte.js`. تُستدعى دالة الـ attachment مع `node` — وهو `<div class="menu">` في حالتنا — عند الـ mount للـ node في الـ DOM. وتعمل الـ attachments داخل [effect](effects)، فتعمل من جديد كلما تغيّرت أي حالة (state) تُقرأ داخل الدالة.

أولًا، نحتاج إلى إضافة مستمع حدث (event listener) يعترض ضغطات مفتاح Tab:

```js
/// file: attachments.svelte.js
focusable()[0]?.focus();
+++const off = on(node, 'keydown', handleKeydown);+++
```

> [!NOTE] الدالة [`on`](/docs/svelte/svelte-events#on) هي wrapper حول `addEventListener` تستخدم <a href="/docs/svelte/basic-markup#Events-Event-delegation">تفويض الأحداث (event delegation)</a>. وهي تُرجع دالة تزيل المعالج.

ثانيًا، نحتاج إلى بعض التنظيف عند إزالة الـ node — بإزالة مستمع الحدث وإعادة التركيز إلى حيث كان قبل ظهور العنصر. وكما هو الحال مع الـ effects، يمكن للـ attachment أن يُرجع دالة teardown تعمل مباشرةً قبل أن يعمل الـ attachment من جديد أو بعد إزالة العنصر من الـ DOM:

```js
/// file: attachments.svelte.js
focusable()[0]?.focus();
const off = on(node, 'keydown', handleKeydown);

+++return () => {
	off();
	previous?.focus();
};+++
```

الآن، عندما تفتح القائمة يمكنك التنقل بين خياراتها بمفتاح Tab.
