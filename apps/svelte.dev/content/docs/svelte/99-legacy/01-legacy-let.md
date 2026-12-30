---
title: "تصريحات let وvar التفاعلية"
---

في الـ runes mode، تُصرَّح الحالة التفاعلية (reactive) صراحةً بالـ rune المسمّى [`$state`]($state).

أما في الـ legacy mode، فتُعدّ المتغيرات (variable) المصرَّح عنها في المستوى الأعلى من الـ component تفاعلية _تلقائيًا_. وإعادة إسناد (reassign) هذه المتغيرات أو تعديلها (`count += 1` أو `object.x = y`) تحدّث واجهة المستخدم.

```svelte
<script>
	let count = 0;
</script>

<button on:click={() => count += 1}>
	clicks: {count}
</button>
```

ولأن الـ reactivity في الـ legacy mode يقوم على _الإسنادات_، فإن دوال المصفوفات (array) مثل `.push()` و`.splice()` لا تطلق التحديثات تلقائيًا. ويلزم إسناد لاحق «يخبر» المصرّف (compiler) بتحديث واجهة المستخدم:

```svelte
<script>
	let numbers = [1, 2, 3, 4];

	function addNumber() {
		// this method call does not trigger an update
		numbers.push(numbers.length + 1);

		// this assignment will update anything
		// that depends on `numbers`
		numbers = numbers;
	}
</script>
```
