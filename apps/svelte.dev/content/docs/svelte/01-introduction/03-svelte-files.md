---
title: "ملفات ‎.svelte"
---

الـ components هي اللبنات الأساسية لتطبيقات Svelte. تُكتب في ملفات `.svelte` باستخدام مجموعة شاملة من HTML (superset).

الأقسام الثلاثة — السكربت والأنماط والـ markup — اختيارية كلها.

<!-- prettier-ignore -->
```svelte
/// file: MyComponent.svelte
<script module>
	// module-level logic goes here
	// (you will rarely use this)
</script>

<script>
	// instance-level logic goes here
</script>

<!-- markup (zero or more items) goes here -->

<style>
	/* styles go here */
</style>
```

## `<script>`

تحتوي الكتلة (block) `<script>` على شيفرة JavaScript (أو TypeScript عند إضافة السمة (attribute) `lang="ts"`) تعمل عند إنشاء نسخة الـ component (instance). ويمكن الإشارة في الـ markup الخاص بالـ component إلى المتغيرات (variable) المصرَّح عنها أو المستوردة في المستوى الأعلى.

إلى جانب JavaScript العادية، يمكنك استخدام الـ _runes_ للتصريح عن [الـ props الخاصة بالـ component]($props) وإضافة الـ reactivity إلى الـ component. نتناول الـ runes في القسم التالي.

<!-- TODO describe behaviour of `export` -->

## `<script module>`

يعمل الوسم `<script>` الذي يحمل السمة `module` مرة واحدة فقط عند أول تقييم للـ module، لا مع كل نسخة من الـ component. يمكن الإشارة إلى المتغيرات (variable) المصرَّح عنها في هذه الكتلة (block) من أي مكان آخر في الـ component، لكن العكس غير ممكن.

```svelte
<script module>
	let total = 0;
</script>

<script>
	total += 1;
	console.log(`instantiated ${total} times`);
</script>
```

يمكنك تصدير الـ bindings من هذه الكتلة باستخدام `export`، وستصبح exports للـ module المصرَّف. أما `export default` فلا يمكن استخدامه، لأن التصدير الافتراضي هو الـ component نفسه.

> [!NOTE] إن كنت تستخدم TypeScript وتستورد هذه الـ exports من كتلة `module` إلى ملف `.ts`، فتأكد من إعداد محررك بحيث يتعرف TypeScript عليها. هذا هو الحال مع إضافة VS Code الخاصة بنا وإضافة IntelliJ، لكنك قد تحتاج في حالات أخرى إلى إعداد [إضافة TypeScript للمحرر](https://www.npmjs.com/package/typescript-svelte-plugin) الخاصة بنا.

> [!LEGACY]
> في Svelte 4 كان هذا الوسم يُنشأ باستخدام `<script context="module">`

## `<style>`

تكون أنماط CSS داخل الكتلة `<style>` محصورة في نطاق (scope) ذلك الـ component.

```svelte
<style>
	p {
		/* this will only affect <p> elements in this component */
		color: burlywood;
	}
</style>
```

لمزيد من المعلومات، انتقل إلى قسم [التنسيق](scoped-styles).
