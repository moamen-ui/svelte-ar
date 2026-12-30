---
title: "الـ animations"
---

في [الفصل السابق](/tutorial/svelte/deferred-transitions)، استخدمنا الـ transitions المؤجلة لخلق وهم الحركة أثناء انتقال العناصر (element) من قائمة المهام إلى الأخرى.

ولإتمام الوهم، نحتاج أيضًا إلى تطبيق الحركة على العناصر التي _لا_ تخضع لـ transition. ولهذا نستخدم التوجيه (directive) المسمّى `animate`.

استورد أولًا الدالة (function) المسمّاة `flip` إلى `TodoList.svelte` من `svelte/animate`، وهي اختصار لعبارة ['First, Last, Invert, Play'](https://aerotwist.com/blog/flip-your-animations/):

```svelte
/// file: TodoList.svelte
<script>
	+++import { flip } from 'svelte/animate';+++
	import { send, receive } from './transition.js';

	let { todos, remove } = $props();
</script>
```

ثم أضفها إلى عناصر `<li>`:

```svelte
/// file: TodoList.svelte
<li
	class={{ done: todo.done }}
	in:receive={{ key: todo.id }}
	out:send={{ key: todo.id }}
	+++animate:flip+++
>
```

الحركة بطيئة قليلًا هنا، لذا يمكننا إضافة المعامل (parameter) المسمّى `duration`:

```svelte
/// file: TodoList.svelte
<li
	class={{ done: todo.done }}
	in:receive={{ key: todo.id }}
	out:send={{ key: todo.id }}
	animate:flip+++={{ duration: 200 }}+++
>
```

> [!NOTE] يمكن أيضًا أن تكون `duration` دالة على الشكل `d => milliseconds`، حيث `d` هو عدد البكسلات التي على العنصر أن يقطعها

لاحظ أن جميع الـ transitions والـ animations تُطبَّق بالـ CSS لا بـ JavaScript، أي أنها لا تعطّل الخيط الرئيسي (main thread) ولا يعطّلها.
