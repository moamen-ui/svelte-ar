---
title: "الـ reactivity في كل مكان"
---

في التمارين السابقة استخدمنا الـ runes لإضافة الـ reactivity داخل الـ components. لكن يمكننا أيضًا استخدامها _خارج_ الـ components، مثلًا لمشاركة حالة (state) عامة (global).

جميع الـ components من نوع `<Counter>` في هذا التمرين تستورد الكائن (object) `counter` من `shared.js`. لكنه كائن عادي، ولذلك لا يحدث شيء عند الضغط على الأزرار. لُفّ الكائن بـ `$state(...)`:

```js
/// file: shared.js
export const counter = +++$state({+++
	count: 0
+++})+++;
```

يتسبب هذا في خطأ، لأنه لا يمكنك استخدام الـ runes في ملفات `.js` العادية، بل في ملفات `.svelte.js` فقط. لنصلح ذلك بإعادة تسمية الملف إلى `shared.svelte.js`.

ثم حدّث تصريح (declaration) الـ import في `Counter.svelte`:

```svelte
/// file: Counter.svelte
<script>
	import { counter } from './shared+++.svelte+++.js';
</script>
```

والآن، عند الضغط على أي زر، تتحدّث الـ components الثلاثة في الوقت نفسه.

> [!NOTE] لا يمكنك أن تصدّر تصريح `$state` من module إذا كان يُعاد إسناد قيمته (بدلًا من مجرد تعديلها)، لأن الجهات التي تستورده لن تكون لديها وسيلة لمعرفة ذلك.
