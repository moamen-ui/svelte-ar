---
title: "الـ effects"
tags: rune-effect
---

حتى الآن تحدثنا عن الـ reactivity من ناحية الحالة (state). لكن هذا نصف المعادلة فقط، فالحالة لا تكون تفاعلية (reactive) إلا إذا كان هناك شيء _يتفاعل_ معها، وإلا فهي مجرد متغير (variable) متلألئ.

الشيء الذي يتفاعل يُسمّى _effect_. وقد صادفت effects من قبل، وهي التي ينشئها Svelte نيابةً عنك لتحديث الـ DOM استجابةً لتغيّرات الحالة، لكن يمكنك أيضًا إنشاء effects خاصة بك بالـ rune المسمّى `$effect`.

> [!NOTE] في معظم الأحيان لا ينبغي لك ذلك. فالأفضل أن تنظر إلى `$effect` بوصفه مخرج طوارئ (escape hatch) لا شيئًا يُستخدم كثيرًا. وإذا استطعت وضع الـ side effects في [معالج الحدث](dom-events) (event handler)، مثلًا، فهذا أفضل في الغالب الأعم.

لنفترض أننا نريد استخدام `setInterval` لتتبّع المدة التي مضت منذ عمل Svelte mount للـ component. أنشئ الـ effect:

```svelte
/// file: App.svelte
<script>
	let elapsed = $state(0);
	let interval = $state(1000);

+++	$effect(() => {
		setInterval(() => {
			elapsed += 1;
		}, interval);
	});+++
</script>
```

اضغط الزر 'speed up' بضع مرات ولاحظ أن `elapsed` يزداد أسرع، لأننا نستدعي `setInterval` في كل مرة يصغر فيها `interval`.

فإذا ضغطنا بعد ذلك الزر 'slow down'... حسنًا، لا يعمل. ذلك لأننا لا نمسح الفواصل الزمنية القديمة حين يعمل الـ effect من جديد. ويمكننا إصلاح ذلك بإرجاع دالة تنظيف (cleanup function):

```js
/// file: App.svelte
$effect(() => {
	+++const id =+++ setInterval(() => {
		elapsed += 1;
	}, interval);

+++	return () => {
		clearInterval(id);
	};+++
});
```

تُستدعى دالة التنظيف قبيل أن تعمل دالة الـ effect من جديد عندما يتغير `interval`، وكذلك عندما يعمل Svelte destroy للـ component.

وإذا لم تقرأ دالة الـ effect أي حالة عند تشغيلها، فلن تعمل إلا مرة واحدة، عندما يعمل Svelte mount للـ component.

> [!NOTE] لا تعمل الـ effects أثناء الـ server-side rendering.
