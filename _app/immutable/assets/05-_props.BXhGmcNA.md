---
title: $props
tags: rune-props
---

تُسمّى المدخلات التي يستقبلها الـ component بالـ _props_، وهي اختصار لـ _properties_. تمرّر الـ props إلى الـ components كما تمرّر السمات (attribute) إلى العناصر (element):

```svelte
<!--- file: App.svelte --->
<script>
	import MyComponent from './MyComponent.svelte';
</script>

<MyComponent adjective="cool" />
```

وعلى الجانب الآخر، داخل `MyComponent.svelte`، يمكننا استقبال الـ props بالـ rune المسمّى `$props`...

```svelte
<!--- file: MyComponent.svelte --->
<script>
	let props = $props();
</script>

<p>this component is {props.adjective}</p>
```

...لكن الأكثر شيوعًا أن [تفكّك (destructure)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Destructuring_assignment) الـ props:

```svelte
<!--- file: MyComponent.svelte --->
<script>
	let +++{ adjective }+++ = $props();
</script>

<p>this component is {+++adjective+++}</p>
```

## القيم الاحتياطية [#Fallback-values]

يتيح لنا التفكيك (destructuring) التصريح عن قيم احتياطية (fallback)، تُستخدم إذا لم يضبط الـ component الأب (parent) prop معيّنًا (أو كانت قيمتها `undefined`):

```js
let { adjective = 'happy' } = $props();
```

> [!NOTE] القيم الاحتياطية لا تتحول إلى state proxies تفاعلية (انظر [تحديث الـ props](#Updating-props) للمزيد)

## إعادة تسمية الـ props [#Renaming-props]

يمكننا أيضًا استخدام إسناد التفكيك (destructuring assignment) لإعادة تسمية الـ props، وهذا ضروري إذا كانت أسماؤها معرّفات (identifier) غير صالحة، أو كلمة مفتاحية (keyword) في JavaScript مثل `super`:

```js
let { super: trouper = 'lights are gonna find me' } = $props();
```

## الـ rest props [#Rest-props]

وأخيرًا، يمكننا استخدام _خاصية rest (rest property)_ للحصول على، حسنًا، بقية الـ props:

```js
let { a, b, c, ...others } = $props();
```

## تحديث الـ props [#Updating-props]

المراجع إلى الـ prop داخل الـ component تتحدّث عندما يتحدّث الـ prop نفسه — فحين يتغير `count` في `App.svelte`، سيتغير أيضًا داخل `Child.svelte`. لكن الـ component الابن (child) يستطيع أن يتجاوز قيمة الـ prop مؤقتًا، وهذا مفيد للحالة (state) المؤقتة غير المحفوظة:

<!-- codeblock:start {"title":"Temporarily updating props","selected":"Child.svelte"} -->
```svelte
<!--- file: App.svelte --->
<script>
	import Child from './Child.svelte';

	let count = $state(0);
</script>

<button onclick={() => (count += 1)}>
	clicks (parent): {count}
</button>

<Child {count} />
```

```svelte
<!--- file: Child.svelte --->
<script>
	let { count } = $props();
</script>

<button onclick={() => (count += 1)}>
	clicks (child): {count}
</button>
```
<!-- codeblock:end -->

يمكنك _إعادة إسناد_ الـ props مؤقتًا، لكن لا ينبغي أن _تعدّلها_ (mutate) إلا إذا كانت [bindable]($bindable).

إذا كان الـ prop كائنًا (object) عاديًا، فلن يكون للتعديل أي أثر:

<!-- codeblock:start {"title":"Non-reactive props","selected":"Child.svelte"} -->
```svelte
<!--- file: App.svelte --->
<script>
	import Child from './Child.svelte';
</script>

<Child object={{ count: 0 }} />
```

```svelte
<!--- file: Child.svelte --->
<script>
	let { object } = $props();
</script>

<button onclick={() => {
	// has no effect
	object.count += 1
}}>
	clicks: {object.count}
</button>
```
<!-- codeblock:end -->

أما إذا كان الـ prop هو state proxy تفاعلي، فسيكون للتعديل أثر، لكنك سترى تحذير [`ownership_invalid_mutation`](runtime-warnings#Client-warnings-ownership_invalid_mutation)، لأن الـ component يعدّل حالة لا «تنتمي» إليه:

<!-- codeblock:start {"title":"Invalid mutation","selected":"Child.svelte"} -->
```svelte
<!--- file: App.svelte --->
<script>
	import Child from './Child.svelte';

	let object = $state({count: 0});
</script>

<Child {object} />
```

```svelte
<!--- file: Child.svelte --->
<script>
	let { object } = $props();
</script>

<button onclick={() => {
	// will cause the count below to update,
	// but with a warning. Don't mutate
	// objects you don't own!
	object.count += 1
}}>
	clicks: {object.count}
</button>
```
<!-- codeblock:end -->

والقيمة الاحتياطية للـ prop غير المصرَّح عنه بـ `$bindable` تُترك كما هي — فلا تتحول إلى state proxy تفاعلي — ما يعني أن التعديلات لن تسبّب أي تحديثات:

<!-- codeblock:start {"title":"Non-reactive fallback props","selected":"Child.svelte"} -->
```svelte
<!--- file: App.svelte --->
<script>
	import Child from './Child.svelte';
</script>

<Child />
```

```svelte
<!--- file: Child.svelte --->
<script>
	let { object = { count: 0 } } = $props();
</script>

<button onclick={() => {
	// has no effect if the fallback value is used
	object.count += 1
}}>
	clicks: {object.count}
</button>
```
<!-- codeblock:end -->

خلاصة القول: لا تعدّل الـ props. استخدم callback props لتوصيل التغييرات، أو — إذا كان الأب (parent) والابن يشتركان في الكائن نفسه — استخدم الـ rune المسمّى [`$bindable`]($bindable).

## أمان الأنواع [#Type-safety]

يمكنك إضافة أمان الأنواع (type safety) إلى الـ components بتوصيف الـ props بأنواعها، كما تفعل مع أي تصريح عن متغير (variable) آخر. في TypeScript قد يبدو ذلك هكذا...

```svelte
<script lang="ts">
	let { adjective }: { adjective: string } = $props();
</script>
```

...أما في JSDoc فيمكنك فعل ما يلي:

```svelte
<script>
	/** @type {{ adjective: string }} */
	let { adjective } = $props();
</script>
```

ويمكنك بالطبع فصل تصريح النوع عن التوصيف:

```svelte
<script lang="ts">
	interface Props {
		adjective: string;
	}

	let { adjective }: Props = $props();
</script>
```

> [!NOTE] تتوفر واجهات (interface) عناصر (element) الـ DOM الأصلية في الـ module المسمّى `svelte/elements` (انظر [كتابة الأنواع لـ wrapper components](typescript#Typing-wrapper-components))

إذا كان الـ component يعرض [snippet](snippet) props مثل `children`، فيجب كتابة أنواعها بالواجهة `Snippet` المستوردة من `'svelte'` — انظر [كتابة أنواع الـ snippets](snippet#Typing-snippets) للأمثلة.

يُنصح بإضافة الأنواع، لأنها تضمن أن يعرف من يستخدم الـ component بسهولة أي props ينبغي أن يوفّرها.


## `$props.id()`

يولّد هذا الـ rune، الذي أُضيف في الإصدار 5.20.0، معرّفًا (ID) فريدًا لنسخة الـ component الحالية (instance). وعند عمل hydrate لـ component عُرض على الخادم، تتطابق القيمة بين الخادم والعميل.

وهذا مفيد لربط العناصر (element) عبر سمات (attribute) مثل `for` و`aria-labelledby`.

```svelte
<script>
	const uid = $props.id();
</script>

<form>
	<label for="{uid}-firstname">First Name: </label>
	<input id="{uid}-firstname" type="text" />

	<label for="{uid}-lastname">Last Name: </label>
	<input id="{uid}-lastname" type="text" />
</form>
```
