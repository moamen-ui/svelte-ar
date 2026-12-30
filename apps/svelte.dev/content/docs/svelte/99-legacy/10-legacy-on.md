---
title: on:
---

في الـ runes mode، تكون معالجات الأحداث (event handler) مثل أي سمة (attribute) أو prop آخر.

أما في الـ legacy mode، فنستخدم التوجيه (directive) `on:`:

```svelte
<!--- file: App.svelte --->
<script>
	let count = 0;

	/** @param {MouseEvent} event */
	function handleClick(event) {
		count += 1;
	}
</script>

<button on:click={handleClick}>
	count: {count}
</button>
```

ويمكن التصريح عن المعالجات مضمّنةً (inline) دون أي عبء على الأداء:

```svelte
<button on:click={() => (count += 1)}>
	count: {count}
</button>
```

أضف _معدِّلات (modifier)_ إلى معالجات أحداث العناصر (element) بالرمز `|`.

```svelte
<form on:submit|preventDefault={handleSubmit}>
	<!-- the `submit` event's default is prevented,
	     so the page won't reload -->
</form>
```

المعدِّلات المتاحة هي:

- `preventDefault` — يستدعي `event.preventDefault()` قبل تشغيل المعالج
- `stopPropagation` — يستدعي `event.stopPropagation()` فيمنع وصول الحدث إلى العنصر التالي
- `stopImmediatePropagation` — يستدعي `event.stopImmediatePropagation()` فيمنع تشغيل المستمعين (listener) الآخرين للحدث نفسه.
- `passive` — يحسّن أداء التمرير في أحداث اللمس والعجلة (touch/wheel)، وسيضيفه Svelte تلقائيًا حيث يكون ذلك آمنًا
- `nonpassive` — يضبط `passive: false` صراحةً
- `capture` — يشغّل المعالج أثناء مرحلة الالتقاط (_capture_) بدلًا من مرحلة الفقاعة (_bubbling_)
- `once` — يزيل المعالج بعد أول مرة يعمل فيها
- `self` — لا يشغّل المعالج إلا إذا كان `event.target` هو العنصر نفسه
- `trusted` — لا يشغّل المعالج إلا إذا كانت قيمة `event.isTrusted` هي `true`، أي إذا أطلق إجراءٌ من المستخدم الحدث.

ويمكن ربط المعدِّلات بعضها ببعض، مثل `on:click|once|capture={...}`.

وإذا استُخدم التوجيه `on:` دون قيمة، فسيعيد الـ component _تمرير_ الحدث (forward)، أي يمكن لمن يستخدم الـ component أن يستمع إليه.

```svelte
<button on:click>
	The component itself will emit the click event
</button>
```

ويمكن إضافة عدة مستمعين للحدث نفسه:

```svelte
<!--- file: App.svelte --->
<script>
	let count = 0;

	function increment() {
		count += 1;
	}

	/** @param {MouseEvent} event */
	function log(event) {
		console.log(event);
	}
</script>

<button on:click={increment} on:click={log}>
	clicks: {count}
</button>
```

## أحداث الـ component [#Component-events]

يمكن للـ components أن تعمل dispatch للأحداث (event) بإنشاء _dispatcher_ عند تهيئتها:

```svelte
<!--- file: Stepper.svelte -->
<script>
	import { createEventDispatcher } from 'svelte';
	const dispatch = createEventDispatcher();
</script>

<button on:click={() => dispatch('decrement')}>decrement</button>
<button on:click={() => dispatch('increment')}>increment</button>
```

تنشئ `dispatch` كائنًا (object) من النوع [`CustomEvent`](https://developer.mozilla.org/en-US/docs/Web/API/CustomEvent). وإذا مُرِّر وسيط (argument) ثانٍ، فإنه يصبح الخاصية (property) `detail` في كائن الحدث.

ويمكن لمن يستخدم هذا الـ component الاستماع إلى الأحداث التي عُمل لها dispatch:

```svelte
<script>
	import Stepper from './Stepper.svelte';

	let n = 0;
</script>

<Stepper
	on:decrement={() => n -= 1}
	on:increment={() => n += 1}
/>

<p>n: {n}</p>
```

لا يحدث bubble لأحداث الـ component، فلا يستطيع الـ component الأب الاستماع إلا إلى أحداث أبنائه المباشرين.

وما عدا `once`، فالمعدِّلات غير صالحة في معالجات أحداث الـ component.

> [!NOTE]
> إذا كنت تخطط للانتقال إلى Svelte 5 لاحقًا، فاستخدم callback props بدلًا من ذلك. سيسهّل هذا الترقية لأن `createEventDispatcher` مهمل:
>
> ```svelte
> <!--- file: Stepper.svelte --->
> <script>
> 	export let decrement;
> 	export let increment;
> </script>
>
> <button on:click={decrement}>decrement</button>
> <button on:click={increment}>increment</button>
> ```
