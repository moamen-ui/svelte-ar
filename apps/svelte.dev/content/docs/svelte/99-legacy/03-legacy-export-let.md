---
title: export let
---

في الـ runes mode، تُصرَّح [الـ props الخاصة بالـ component](basic-markup#Component-props) بالـ rune المسمّى [`$props`]($props)، فيمرّر الـ component الأب (parent) بياناته.

أما في الـ legacy mode، فتُعلَّم الـ props بالكلمة المفتاحية (keyword) `export`، ويمكن أن تكون لها قيمة افتراضية:

```svelte
<script>
	export let foo;
	export let bar = 'default value';

	// Values that are passed in as props
	// are immediately available
	console.log({ foo });
</script>
```

تُستخدم القيمة الافتراضية إذا كانت القيمة ستكون `undefined` عند إنشاء الـ component.

> [!NOTE] على خلاف الـ runes mode، إذا غيّر الـ component الأب قيمة prop من قيمة معرَّفة إلى `undefined`، فلن تعود إلى قيمتها الأولية.

تُعدّ الـ props التي ليس لها قيمة افتراضية _مطلوبة_، ويطبع Svelte تحذيرًا أثناء التطوير إذا لم تُمرَّر لها قيمة. ويمكنك إسكات هذا التحذير بتحديد `undefined` قيمةً افتراضية:

```js
export let foo +++= undefined;+++
```

## الـ exports الخاصة بالـ component [#Component-exports]

لا يُعدّ تصريح `const` أو `class` أو `function` المُصدَّر prop، بل يصبح جزءًا من الـ API الخاص بالـ component:

```svelte
<!--- file: Greeter.svelte--->
<script>
	export function greet(name) {
		alert(`hello ${name}!`);
	}
</script>
```

```svelte
<!--- file: App.svelte --->
<script>
	import Greeter from './Greeter.svelte';

	let greeter;
</script>

<Greeter bind:this={greeter} />

<button on:click={() => greeter.greet('world')}>
	greet
</button>
```

## إعادة تسمية الـ props [#Renaming-props]

يمكن أن تظهر الكلمة المفتاحية `export` منفصلة عن التصريح (declaration). وهذا مفيد لإعادة تسمية الـ props، كما في حالة الكلمات المحجوزة:

```svelte
<!--- file: App.svelte --->
<script>
	/** @type {string} */
	let className;

	// creates a `class` property, even
	// though it is a reserved word
	export { className as class };
</script>
```
