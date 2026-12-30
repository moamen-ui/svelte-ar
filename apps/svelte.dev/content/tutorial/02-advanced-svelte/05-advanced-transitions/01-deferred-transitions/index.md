---
title: "الـ transitions المؤجلة"
---

من أقوى ميزات محرك الـ transitions في Svelte القدرة على _تأجيل_ الـ transitions، بحيث يمكن تنسيقها بين عدة عناصر (element).

لدينا قائمتان للمهام (todo)، وتبديل حالة مهمة فيهما ينقلها إلى القائمة الأخرى. في العالم الحقيقي لا تتصرف الأشياء هكذا؛ فبدل أن تختفي ثم تظهر في مكان آخر، تنتقل عبر سلسلة من المواضع الوسيطة. واستخدام الحركة يساعد كثيرًا المستخدمين على فهم ما يجري في تطبيقك.

يمكننا تحقيق هذا التأثير باستخدام الدالة (function) المسمّاة `crossfade`، كما في `transition.js`، وهي تنشئ زوجًا من الـ transitions اسمهما `send` و`receive`. عندما «يُرسَل» عنصر، يبحث عن عنصر مقابل «يُستقبَل»، ثم يولّد transition ينقل العنصر إلى موضع نظيره ويُخفيه تدريجيًا. وعندما «يُستقبَل» عنصر يحدث العكس. وإن لم يوجد نظير، يُستخدم الـ transition الاحتياطي `fallback`.

افتح `TodoList.svelte`. استورد أولًا الـ transitions المسمّاة `send` و`receive` من transition.js:

```svelte
/// file: TodoList.svelte
<script>
	+++import { send, receive } from './transition.js';+++

	let { todos, remove } = $props();
</script>
```

ثم أضفهما إلى العنصر `<li>`، مستخدمًا الخاصية (property) المسمّاة `todo.id` مفتاحًا (key) لمطابقة العناصر:

```svelte
/// file: TodoList.svelte
<li
	class={{ done: todo.done }}
	+++in:receive={{ key: todo.id }}+++
	+++out:send={{ key: todo.id }}+++
>
```

الآن، عندما تبدّل حالة العناصر، تنتقل بسلاسة إلى مكانها الجديد. أما العناصر التي لا يطبَّق عليها transition فما زالت تقفز بشكل غير سلس، وسنصلح ذلك في التمرين التالي.
