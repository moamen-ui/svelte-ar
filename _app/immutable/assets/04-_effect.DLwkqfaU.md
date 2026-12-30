---
title: $effect
tags: rune-effect
---

الـ effects دوال (function) تعمل عند تحديث الحالة (state)، ويمكن استخدامها في أمور مثل استدعاء مكتبات خارجية، أو الرسم على عناصر (element) `<canvas>`، أو إرسال طلبات عبر الشبكة. وهي تعمل في المتصفح فقط، ولا تعمل أثناء الـ server-side rendering.

بوجه عام، لا ينبغي أن تحدّث الحالة داخل الـ effects، لأن ذلك يجعل الشيفرة أكثر تعقيدًا، وكثيرًا ما يقود إلى حلقات تحديث لا تنتهي. وإن وجدت نفسك تفعل ذلك، فانظر [متى لا تستخدم `$effect`](#When-not-to-use-$effect) لتتعرف على بدائل.

يمكنك إنشاء effect بالـ rune المسمّى `$effect` ([مثال](/playground/untitled#H4sIAAAAAAAAE31S246bMBD9lZF3pSRSAqTVvrCAVPUP2sdSKY4ZwJJjkD0hSVH-vbINuWxXfQH5zMyZc2ZmZLVUaFn6a2R06ZGlHmBrpvnBvb71fWQHVOSwPbf4GS46TajJspRlVhjZU1HqkhQSWPkHIYdXS5xw-Zas3ueI6FRn7qHFS11_xSRZhIxbFtcDtw7SJb1iXaOg5XIFeQGjzyPRaevYNOGZIJ8qogbpe8CWiy_VzEpTXiQUcvPDkSVrSNZz1UlW1N5eLcqmpdXUvaQ4BmqlhZNUCgxuzFHDqUWNAxrYeUM76AzsnOsdiJbrBp_71lKpn3RRbii-4P3f-IMsRxS-wcDV_bL4PmSdBa2wl7pKnbp8DMgVvJm8ZNskKRkEM_OzyOKQFkgqOYBQ3Nq89Ns0nbIl81vMFN-jKoLMTOr-SOBOJS-Z8f5Y6D1wdcR8dFqvEBdetK-PHwj-z-cH8oHPY54wRJ8Ys7iSQ3Bg3VA9azQbmC9k35kKzYa6PoVtfwbbKVnBixBiGn7Pq0rqJoUtHiCZwAM3jdTPWCVtr_glhVrhecIa3vuksJ_b7TqFs4DPyriSjd5IwoNNQaAmNI-ESfR2p8zimzvN1swdCkvJHPH6-_oX8o1SgcIDAAA=)):

```svelte
<script>
	let size = $state(50);
	let color = $state('#ff3e00');

	let canvas;

	$effect(() => {
		const context = canvas.getContext('2d');
		context.clearRect(0, 0, canvas.width, canvas.height);

		// this will re-run whenever `color` or `size` change
		context.fillStyle = color;
		context.fillRect(0, 0, size, size);
	});
</script>

<canvas bind:this={canvas} width="100" height="100"></canvas>
```

عندما ينفّذ Svelte دالة الـ effect، فإنه يتتبّع أجزاء الحالة (والـ derived state) التي يُوصَل إليها (إلا ما كان داخل [`untrack`](svelte#untrack))، ثم يعيد تشغيل الدالة كلما تغيّرت تلك الحالة لاحقًا.

> [!NOTE] إن واجهت صعوبة في فهم سبب إعادة تشغيل `$effect` أو سبب عدم تشغيله، فانظر [فهم الـ dependencies](#Understanding-dependencies). كما أن الـ effects تعمل بطريقة تختلف عن كتل `$:` التي ربما اعتدت عليها إن كنت قادمًا من Svelte 4.

### فهم الـ lifecycle [#Understanding-lifecycle]

تعمل الـ effects بعد عمل mount للـ component على الـ DOM، وفي [microtask](https://developer.mozilla.org/en-US/docs/Web/API/HTML_DOM_API/Microtask_guide) بعد تغيّر الحالة (state). وتُجمَّع عمليات إعادة التشغيل في batch واحد (أي أن تغيير `color` و`size` في اللحظة نفسها لن يسبّب تشغيلين منفصلين)، وتحدث بعد تطبيق أي تحديثات على الـ DOM.

يمكنك استخدام `$effect` في أي موضع، لا في المستوى الأعلى للـ component فقط، ما دام يُستدعى أثناء تشغيل effect أب (parent).

> [!NOTE] يستخدم Svelte الـ effects داخليًا لتمثيل المنطق والتعبيرات (expression) في الـ template، وبهذه الطريقة يتحدّث `<h1>hello {name}!</h1>` عندما يتغير `name`.

يمكن للـ effect أن يُرجع _دالة teardown (function)_ تعمل مباشرةً قبل إعادة تشغيل الـ effect:

<!-- codeblock:start {"title":"Effect teardown"} -->
```svelte
<!--- file: App.svelte --->
<script>
	let count = $state(0);
	let milliseconds = $state(1000);

	$effect(() => {
		// This will be recreated whenever `milliseconds` changes
		const interval = setInterval(() => {
			count += 1;
		}, milliseconds);

		return () => {
			// if a teardown function is provided, it will run
			// a) immediately before the effect re-runs
			// b) when the component is destroyed
			clearInterval(interval);
		};
	});
</script>

<h1>{count}</h1>

<button onclick={() => (milliseconds *= 2)}>slower</button>
<button onclick={() => (milliseconds /= 2)}>faster</button>
```
<!-- codeblock:end -->

حين تعمل دالة الـ teardown، يُرجَع مؤقتًا تغيّر الحالة الذي _تسبّب_ في إعادة تشغيل الـ effect إلى ما كان عليه، فتكون القيمة متسقة بين الـ effect ودالة الـ teardown. ولرؤية أحدث قيمة في كل الأحوال، استخدم `$state.eager`:

<!-- codeblock:start {"title":"Reverted state changes in teardown functions"} -->
```svelte
<!--- file: App.svelte --->
<script>
	let count = $state(1);

	$effect(() => {
		console.log('value in effect:', count);

		return () => {
			// changing `count` from 1 to 2 causes the effect
			// to re-run, but inside here `count` is still `1`
			console.log('value in teardown:', count);
			// to see the latest value, wrap it in $state.eager
			console.log('latest value:', $state.eager(count));
		};
	});
</script>

<button onclick={() => count += 1}>{count}</button>
```
<!-- codeblock:end -->

وتعمل دوال الـ teardown أيضًا عند destroy للـ effect، وهذا يحدث عندما يُعمل destroy لأبيه (مثلًا عند عمل unmount لـ component)، أو عندما يُعاد تشغيل الـ effect الأب.

### فهم الـ dependencies [#Understanding-dependencies]

يلتقط `$effect` تلقائيًا أي قيم تفاعلية (`$state` و`$derived` و`$props`) تُقرأ بصورة _متزامنة_ داخل جسم دالته (function)، بما في ذلك القراءة غير المباشرة عبر استدعاء دوال أخرى، ويسجّلها بوصفها dependencies. وحين تتغير هذه الـ dependencies، يجدول `$effect` إعادة تشغيله.

أما إذا استُخدم `$state` و`$derived` مباشرةً داخل `$effect` (مثلًا أثناء إنشاء [صنف (class) تفاعلي](https://svelte.dev/docs/svelte/$state#Classes))، فلن تُعامَل تلك القيم بوصفها dependencies.

والقيم التي تُقرأ بصورة _غير متزامنة_ — بعد `await` أو داخل `setTimeout` مثلًا — لا تُتتبَّع. في المثال التالي، سيُعاد رسم الـ canvas عندما يتغير `color`، لكن ليس عندما يتغير `size` ([مثال](/playground/untitled#H4sIAAAAAAAAE31T246bMBD9lZF3pWSlBEirfaEQqdo_2PatVIpjBrDkGGQPJGnEv1e2IZfVal-wfHzmzJyZ4cIqqdCy9M-F0blDlnqArZjmB3f72XWRHVCRw_bc4me4aDWhJstSlllhZEfbQhekkMDKfwg5PFvihMvX5OXH_CJa1Zrb0-Kpqr5jkiwC48rieuDWQbqgZ6wqFLRcvkC-hYvnkWi1dWqa8ESQTxFRjfQWsOXiWzmr0sSLhEJu3p1YsoJkNUcdZUnN9dagrBu6FVRQHAM10sJRKgUG16bXcGxQ44AGdt7SDkTDdY02iqLHnJVU6hedlWuIp94JW6Tf8oBt_8GdTxlF0b4n0C35ZLBzXb3mmYn3ae6cOW74zj0YVzDNYXRHFt9mprNgHfZSl6mzml8CMoLvTV6wTZIUDEJv5us2iwMtiJRyAKG4tXnhl8O0yhbML0Wm-B7VNlSSSd31BG7z8oIZZ6dgIffAVY_5xdU9Qrz1Bnx8fCfwtZ7v8Qc9j3nB8PqgmMWlHIID6-bkVaPZwDySfWtKNGtquxQ23Qlsq2QJT0KIqb8dL0up6xQ2eIBkAg_c1FI_YqW0neLnFCqFpwmreedJYT7XX8FVOBfwWRhXstZrSXiwKQjUhOZeMIleb5JZfHWn2Yq5pWEpmR7Hv-N_wEqT8hEEAAA=)):

```ts
// @filename: index.ts
declare let canvas: {
	width: number;
	height: number;
	getContext(type: '2d', options?: CanvasRenderingContext2DSettings): CanvasRenderingContext2D;
};
declare let color: string;
declare let size: number;

// ---cut---
$effect(() => {
	const context = canvas.getContext('2d');
	context.clearRect(0, 0, canvas.width, canvas.height);

	// this will re-run whenever `color` changes...
	context.fillStyle = color;

	setTimeout(() => {
		// ...but not when `size` changes
		context.fillRect(0, 0, size, size);
	}, 0);
});
```

لا يُعاد تشغيل الـ effect إلا عندما يتغير الكائن (object) الذي يقرؤه، لا عندما تتغير خاصية (property) داخله. (وإن أردت مراقبة التغييرات _داخل_ الكائن أثناء التطوير، فيمكنك استخدام [`$inspect`]($inspect).)

```svelte
<script>
	let state = $state({ value: 0 });
	let derived = $derived({ value: state.value * 2 });

	// this will run once, because `state` is never reassigned (only mutated)
	$effect(() => {
		state;
	});

	// this will run whenever `state.value` changes...
	$effect(() => {
		state.value;
	});

	// ...and so will this, because `derived` is a new object each time
	$effect(() => {
		derived;
	});
</script>

<button onclick={() => (state.value += 1)}>
	{state.value}
</button>

<p>{state.value} doubled is {derived.value}</p>
```

يعتمد الـ effect فقط على القيم التي قرأها في آخر مرة عمل فيها. ولهذا تبعات مثيرة للاهتمام على الـ effects التي تحتوي على شيفرة شرطية.

مثلًا، إذا كانت `condition` تساوي `true` في المقطع التالي، فستعمل الشيفرة داخل كتلة (block) `if` ويُقيَّم `color`. وهذا يعني أن تغيّر `condition` أو `color` [سيؤدي إلى إعادة تشغيل الـ effect](/playground/untitled#H4sIAAAAAAAAE21RQW6DMBD8ytaNBJHaJFLViwNIVZ8RcnBgXVk1xsILTYT4e20TQg89IOPZ2fHM7siMaJBx9tmaWpFqjQNlAKXEihx7YVJpdIyfRkY3G4gB8Pi97cPanRtQU8AuwuF_eNUaQuPlOMtc1SlLRWlKUo1tOwJflUikQHZtA0klzCDc64Imx0ANn8bInV1CDhtHgjClrsftcSXotluLybOUb3g4JJHhOZs5WZpuIS9gjNqkJKQP5e2ClrR4SMdZ13E4xZ8zTPOTJU2A2uE_PQ9COCI926_hTVarIU4hu_REPlBrKq2q73ycrf1N-vS4TMUsulaVg3EtR8H9rFgsg8uUsT1B2F9eshigZHBRpuaD0D3mY8Qm2BfB5N2YyRzdNEYVDy0Ja-WsFjcOUuP1HvFLWA6H3XuHTUSmmDV2--0TXonxsKbp7G9C6R__NONS-MFNvxj_d6mBAgAA).

وعلى العكس، إذا كانت `condition` تساوي `false`، فلن يُقيَّم `color`، ولن يُعاد تشغيل الـ effect _إلا_ عندما تتغير `condition`.

```ts
// @filename: ambient.d.ts
declare module 'canvas-confetti' {
	interface ConfettiOptions {
		colors: string[];
	}

	function confetti(opts?: ConfettiOptions): void;
	export default confetti;
}

// @filename: index.js
// ---cut---
import confetti from 'canvas-confetti';

let condition = $state(true);
let color = $state('#ff3e00');

$effect(() => {
	if (condition) {
		confetti({ colors: [color] });
	} else {
		confetti();
	}
});
```

## `$effect.pre`

في حالات نادرة، قد تحتاج إلى تشغيل شيفرة _قبل_ تحديثات الـ DOM. ولهذا يمكننا استخدام الـ rune المسمّى `$effect.pre`:

```svelte
<script>
	import { tick } from 'svelte';

	let div = $state();
	let messages = $state([]);

	// ...

	$effect.pre(() => {
		if (!div) return; // not yet mounted

		// reference `messages` array length so that this code re-runs whenever it changes
		messages.length;

		// autoscroll when new messages are added
		if (div.offsetHeight + div.scrollTop > div.scrollHeight - 20) {
			tick().then(() => {
				div.scrollTo(0, div.scrollHeight);
			});
		}
	});
</script>

<div bind:this={div}>
	{#each messages as message}
		<p>{message}</p>
	{/each}
</div>
```

يعمل `$effect.pre` قبل تحديثات الـ DOM المجدولة بعده، لا قبل كل تعديل على الـ DOM في الـ flush نفسه، فقد يكون الـ DOM الخاص بالـ components الأب (parent) قد حُدِّث بالفعل. وعند استخدام [await expressions](await-expressions)، فإن تحديثات الكتل (block) مثل `{#if ...}` و`{#each ...}` في الـ component نفسه تعمل هي الأخرى قبل `$effect.pre`.

وفيما عدا التوقيت، يعمل `$effect.pre` تمامًا مثل `$effect`.

## `$effect.tracking`

الـ rune المسمّى `$effect.tracking` ميزة متقدمة تخبرك بما إذا كانت الشيفرة تعمل داخل tracking context، مثل الـ effect أو الـ template الخاص بك:

<!-- codeblock:start {"title":"$effect.tracking()"} -->
```svelte
<!--- file: App.svelte --->
<script>
	console.log('in component setup:', $effect.tracking()); // false

	$effect(() => {
		console.log('in effect:', $effect.tracking()); // true
	});
</script>

<p>in template: {$effect.tracking()}</p> <!-- true -->
```
<!-- codeblock:end -->

ويُستخدم لبناء تجريدات مثل [`createSubscriber`](/docs/svelte/svelte-reactivity#createSubscriber)، التي تنشئ مستمعين (listener) لتحديث القيم التفاعلية، لكن _فقط_ إذا كانت تلك القيم مُتتبَّعة (لا إذا كانت مقروءة داخل معالج حدث (event handler) مثلًا).

## `$effect.pending`

عند استخدام [`await`](await-expressions) في الـ components، يخبرك الـ rune المسمّى `$effect.pending()` بعدد الـ promises المعلّقة في الـ [boundary](svelte-boundary) الحالي، دون احتساب الـ boundaries الابن (child):

<!-- codeblock:start {"title":"$effect.pending"} -->
```svelte
<!--- file: App.svelte --->
<script>
	let a = $state(1);
	let b = $state(2);

	async function add(a, b) {
		await new Promise((f) => setTimeout(f, 500)); // artificial delay
		return a + b;
	}
</script>

<button onclick={() => a++}>a++</button>
<button onclick={() => b++}>b++</button>

<p>{a} + {b} = {await add(a, b)}</p>

{#if $effect.pending()}
	<p>pending promises: {$effect.pending()}</p>
{/if}
```
<!-- codeblock:end -->

## `$effect.root`

الـ rune المسمّى `$effect.root` ميزة متقدمة تنشئ نطاقًا (scope) غير متتبَّع لا يُنظَّف تلقائيًا. وهذا مفيد للـ effects المتداخلة (nested) التي تريد التحكم فيها يدويًا. كما يتيح هذا الـ rune إنشاء effects خارج مرحلة تهيئة الـ component.

```js
const destroy = $effect.root(() => {
	$effect(() => {
		// setup
	});

	return () => {
		// cleanup
	};
});

// later...
destroy();
```

## متى لا تستخدم `$effect` [#When-not-to-use-$effect]

عمومًا، من الأفضل اعتبار `$effect` مخرج طوارئ (escape hatch) — يفيد في أمور مثل التحليلات (analytics) والتعامل المباشر مع الـ DOM — لا أداة تكثر من استخدامها. وعلى وجه الخصوص، تجنّب استخدامه لمزامنة الحالة (state). فبدلًا من هذا...

```svelte
<script>
	let count = $state(0);
	let doubled = $state();

	// don't do this!
	$effect(() => {
		doubled = count * 2;
	});
</script>
```

...افعل هذا:

```svelte
<script>
	let count = $state(0);
	let doubled = $derived(count * 2);
</script>
```

> [!NOTE] في الحالات الأعقد من تعبير (expression) بسيط مثل `count * 2`، يمكنك أيضًا استخدام `$derived.by`.

وإن كنت تستخدم effect لأنك تريد إعادة إسناد (reassign) القيمة المشتقة (لبناء واجهة متفائلة مثلًا)، فاعلم أنه [يمكن تجاوز قيمة الـ derived مباشرةً]($derived#Overriding-derived-values) منذ Svelte 5.25.

وربما أغراك أن تفعل شيئًا ملتويًا بالـ effects لربط قيمة بأخرى. يعرض المثال التالي حقلين (input) للإدخال: «المبلغ المنفق» و«المبلغ المتبقي»، وهما مرتبطان ببعضهما: إذا حدّثت أحدهما وجب أن يتحدّث الآخر تبعًا لذلك. فبدلًا من استخدام الـ effects لهذا...

<!-- codeblock:start {"title":"Setting state in effects (don't do this!)"} -->
```svelte
<!--- file: App.svelte --->
<script>
	const total = 100;
	let spent = $state(0);
	let left = $state(total);

	$effect(() => {
		left = total - spent;
	});

	$effect(() => {
		spent = total - left;
	});
</script>

<label>
	<input type="range" bind:value={spent} max={total} />
	{spent}/{total} spent
</label>

<label>
	<input type="range" bind:value={left} max={total} />
	{left}/{total} left
</label>

<style>
	label {
		display: flex;
		gap: 0.5em;
	}
</style>
```
<!-- codeblock:end -->

...استخدم callbacks من نوع `oninput` أو — والأفضل — [function bindings](bind#Function-bindings) حيثما أمكن:

<!-- codeblock:start {"title":"Setting state with function bindings"} -->
```svelte
<!--- file: App.svelte --->
<script>
	const total = 100;
	let spent = $state(0);
	let left = $derived(total - spent);

+++	function updateLeft(left) {
		spent = total - left;
	}+++
</script>

<label>
	<input type="range" bind:value={spent} max={total} />
	{spent}/{total} spent
</label>

<label>
	<input type="range" +++bind:value={() => left, updateLeft}+++ max={total} />
	{left}/{total} left
</label>

<style>
	label {
		display: flex;
		gap: 0.5em;
	}
</style>
```
<!-- codeblock:end -->

وإن اضطررت فعلًا إلى تحديث `$state` داخل effect، ووقعت في حلقة لا نهائية لأنك تقرأ `$state` نفسه وتكتب فيه، فاستخدم [untrack](svelte#untrack).
