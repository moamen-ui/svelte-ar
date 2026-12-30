---
title: "عبارات ‎$:‎ التفاعلية"
---

في الـ runes mode، يُتعامل مع الاستجابة لتحديثات الحالة (state) بالـ runes [`$derived`]($derived) و[`$effect`]($effect).

أما في الـ legacy mode، فيمكن جعل أي عبارة (statement) في المستوى الأعلى — أي ليست داخل كتلة (block) ولا دالة (function) — تفاعلية بوضع [التسمية (label)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/label) `$:` قبلها. تعمل هذه العبارات بعد بقية الشيفرة في `<script>` وقبل عرض الـ markup الخاص بالـ component، ثم تعمل من جديد كلما تغيرت القيم التي تعتمد عليها.

```svelte
<script>
	let a = 1;
	let b = 2;

	// this is a 'reactive statement', and it will re-run
	// when `a`, `b` or `sum` change
	$: console.log(`${a} + ${b} = ${sum}`);

	// this is a 'reactive assignment' — `sum` will be
	// recalculated when `a` or `b` change. It is
	// not necessary to declare `sum` separately
	$: sum = a + b;
</script>
```

تُرتَّب العبارات _ترتيبًا طوبولوجيًا (topologically)_ بحسب الـ dependencies والإسنادات فيها: فبما أن عبارة `console.log` تعتمد على `sum`، يُحسب `sum` أولًا مع أنه يظهر لاحقًا في الشيفرة المصدرية.

ويمكن دمج عدة عبارات بوضعها في كتلة:

```js
// @noErrors
$: {
	// recalculate `total` when `items` changes
	total = 0;

	for (const item of items) {
		total += item.value;
	}
}
```

ويمكن أن يكون الطرف الأيسر من الإسناد التفاعلي معرِّفًا (identifier)، أو إسنادًا بالتفكيك (destructuring):

```js
// @noErrors
$: ({ larry, moe, curly } = stooges);
```

## فهم الـ dependencies [#Understanding-dependencies]

تُحدَّد الـ dependencies الخاصة بعبارة `$:` وقت التصريف (compile time)، وهي المتغيرات (variable) التي يشار إليها داخل العبارة دون أن يُسنَد إليها شيء.

أي أن عبارة كهذه _لن_ تعمل من جديد عندما يتغير `count`، لأن المصرّف لا «يرى» الـ dependency:

```js
// @noErrors
let count = 0;
let double = () => count * 2;

$: doubled = double();
```

وبالمثل، يفشل الترتيب الطوبولوجي إذا أُشير إلى الـ dependencies بشكل غير مباشر: لن يتحدث `z` أبدًا، لأن `y` لا يُعدّ «مُعلَّمًا بالتغيّر» (dirty) عند حدوث التحديث. ويحل المشكلة نقل `$: z = y` إلى ما بعد `$: setY(x)`:

```svelte
<script>
	let x = 0;
	let y = 0;

	$: z = y;
	$: setY(x);

	function setY(value) {
		y = value;
	}
</script>
```

## شيفرة خاصة بالمتصفح [#Browser-only-code]

تعمل العبارات التفاعلية أثناء الـ server-side rendering كما تعمل في المتصفح. وهذا يعني أن أي شيفرة يجب ألا تعمل إلا في المتصفح ينبغي لفّها في كتلة `if`:

```js
// @noErrors
$: if (browser) {
	document.title = title;
}
```
