---
title: $inspect
tags: rune-inspect
---

> [!NOTE] يعمل `$inspect` أثناء التطوير فقط. وفي نسخة الإنتاج يتحول إلى noop.

الـ rune المسمّى `$inspect` يعادل تقريبًا `console.log`، باستثناء أنه يعمل من جديد كلما تغيّر الوسيط (argument) الممرَّر إليه. ويتتبّع `$inspect` الحالة (state) التفاعلية بعمق، أي أن تحديث أي شيء داخل كائن (object) أو مصفوفة (array) بالـ reactivity الدقيق النطاق سيجعله يعمل مرة أخرى:

<!-- codeblock:start {"title":"$inspect(...)"} -->
```svelte
<!--- file: App.svelte --->
<script>
	let count = $state(0);
	let message = $state('hello');

	$inspect(count, message); // will console.log when `count` or `message` change
</script>

<button onclick={() => count++}>Increment</button>
<input bind:value={message} />
```
<!-- codeblock:end -->

عند التحديثات يُطبع تتبّع المكدّس (stack trace)، فيسهل العثور على مصدر تغيّر الحالة (إلا في الـ playground، بسبب قيود تقنية).

## $inspect(...).with

يُرجع `$inspect(...)` كائنًا (object) له دالة `with`، يمكنك استدعاؤها مع callback يُستدعى بدلًا من `console.log`. الوسيط (argument) الأول للـ callback هو إما `"init"` أو `"update"`، والوسائط التالية هي القيم الممرَّرة إلى `$inspect`:

<!-- codeblock:start {"title":"$inspect(...).with(...)"} -->
```svelte
<!--- file: App.svelte --->
<script>
	let count = $state(0);

	$inspect(count).with((type, count) => {
		if (type === 'update') {
			debugger; // or `console.trace`, or whatever you want
		}
	});
</script>

<button onclick={() => count++}>Increment</button>
```
<!-- codeblock:end -->

## $inspect.trace(...)

يجعل هذا الـ rune، الذي أُضيف في 5.14، الدالة (function) المحيطة به _تُتتبَّع_ أثناء التطوير. وفي كل مرة تعمل فيها الدالة من جديد ضمن [effect]($effect) أو [derived]($derived)، تُطبع في الـ console معلومات عن أجزاء الحالة (state) التفاعلية التي تسببت في عمل الـ effect.

```svelte
<script>
	import { doSomeWork } from './elsewhere';

	$effect(() => {
		+++// $inspect.trace must be the first statement of a function body+++
		+++$inspect.trace();+++
		doSomeWork();
	});
</script>
```

يقبل `$inspect.trace` وسيطًا (argument) أول اختياريًا يُستخدم بوصفه تسمية (label).

## في الـ templates [#In-templates]

يمكنك أيضًا استخدام `$inspect(...)` في تعبير (expression) مستقل داخل الـ template. وهذا مفيد لفحص قيم لا تتوفر إلا داخل كتلة (block):

<!-- codeblock:start {"title":"$inspect in templates"} -->
```svelte
<!--- file: App.svelte --->
<script>
	let users = $state([{ firstname: 'Ada', lastname: 'Lovelace' }]);
</script>

{#each users as user}
	{$inspect(user)}
	<h1>Hello {user.firstname}!</h1>
{/each}
```
<!-- codeblock:end -->
