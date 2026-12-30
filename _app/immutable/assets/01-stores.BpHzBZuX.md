---
title: "الـ stores"
---

<!-- - how to use
- how to write
- TODO should the details for the store methods belong to the reference section? -->

الـ _store_ كائن (object) يتيح الوصول التفاعلي إلى قيمة عبر _store contract_ بسيط. ويحتوي [الـ module المسمّى `svelte/store`](../svelte-store) على تنفيذات مبسّطة للـ stores تحقق هذا الـ contract.

كلما كان لديك مرجع إلى store، يمكنك الوصول إلى قيمته داخل الـ component بوضع الحرف `$` قبل اسمه. وهذا يجعل Svelte يصرّح عن المتغير (variable) ذي البادئة (prefix)، ويعمل subscribe للـ store عند تهيئة الـ component، ثم يعمل unsubscribe في الوقت المناسب.

يشترط الإسناد (assignment) إلى المتغيرات ذات البادئة `$` أن يكون المتغير writable store، وينتج عنه استدعاء للدالة `.set` الخاصة بالـ store.

لاحظ أن الـ store يجب أن يُصرَّح عنه على المستوى الأعلى من الـ component، لا داخل كتلة `if` أو داخل دالة (function) مثلًا.

ويجب ألا تبدأ المتغيرات المحلية (التي لا تمثل قيم stores) بالبادئة `$`.

```svelte
<script>
	import { writable } from 'svelte/store';

	const count = writable(0);
	console.log($count); // logs 0

	count.set(1);
	console.log($count); // logs 1

	$count = 2;
	console.log($count); // logs 2
</script>
```

## متى تستخدم الـ stores [#When-to-use-stores]

قبل Svelte 5 كانت الـ stores هي الحل المعتاد لإنشاء حالة (state) تفاعلية مشتركة بين الـ components أو لاستخراج المنطق. أما مع الـ runes فقد تراجعت هذه الاستخدامات كثيرًا.

- عند استخراج المنطق، الأفضل أن تستفيد من الـ reactivity المتاح في كل مكان مع الـ runes: يمكنك استخدام الـ runes خارج المستوى الأعلى للـ components، بل ووضعها في ملفات JavaScript أو TypeScript (بإنهاء اسم الملف بـ `.svelte.js` أو `.svelte.ts`)
- عند إنشاء حالة مشتركة، يمكنك إنشاء كائن `$state` يحتوي القيم التي تحتاجها، ثم تعديل هذه الحالة

```ts
/// file: state.svelte.js
export const userState = $state({
	name: 'name',
	/* ... */
});
```

```svelte
<!--- file: App.svelte --->
<script>
	import { userState } from './state.svelte.js';
</script>

<p>User name: {userState.name}</p>
<button onclick={() => {
	userState.name = 'new name';
}}>
	change name
</button>
```

ما زالت الـ stores حلًا جيدًا عندما تتعامل مع data streams غير متزامنة (asynchronous) معقدة، أو عندما يهمك أن تتحكم يدويًا أكثر في تحديث القيم أو في الاستماع إلى تغيّراتها. وإذا كنت معتادًا على RxJS وتريد الاستفادة من خبرتك فيها، فسيفيدك الحرف `$` أيضًا.

## دقة الـ stores [#Granularity-of-stores]

تُخطر الـ stores الـ subscribers بقيمتها كاملةً. وعلى خلاف [الـ `$state` proxy]($state#Deep-state) التفاعلي بعمق (deeply reactive)، فإن الكائن (object) البسيط المحفوظ في store لا يتتبّع قراءة كل خاصية (property) على حدة. لذلك فإن [`$effect`]($effect) الذي يقرأ `$user.name` يعمل من جديد أيضًا عند تحديث الـ store بسبب تغيّر خاصية أخرى مثل `age`.

وإذا كان يجب ألا يتفاعل الـ effect إلا مع قيمة معيّنة، فاختر هذه القيمة بـ [`$derived`]($derived):

<!-- codeblock:start {"title":"$effect.tracking()"} -->
```svelte
<!--- file: App.svelte --->
<script>
	import { writable } from 'svelte/store';

	const user = writable({ name: 'Ada', age: 36 });
	let name = $derived($user.name);

	$effect(() => {
		// Re-runs when either name or age changes
		console.log('Store updated:', $user.name);
	});

	$effect(() => {
		// Re-runs only when name changes
		console.log('Name changed:', name);
	});
</script>

<button onclick={() => ($user.age += 1)}>Increase age</button>
<button onclick={() => ($user.name += '!')}>Change name</button>
```
<!-- codeblock:end -->

## svelte/store

يحتوي الـ module المسمّى `svelte/store` على تنفيذ مبسّط للـ store يحقق الـ store contract. ويوفّر دوالًا (function) لإنشاء stores يمكنك تحديثها من الخارج، وأخرى لا تُحدَّث إلا من الداخل، ودوالًا لدمج الـ stores واشتقاق stores منها.

### `writable`

دالة (function) تنشئ store يمكن تعيين قيمه من «خارج» الـ components. وتُنشأ على هيئة كائن (object) له الدالتان `set` و`update` الإضافيتان.

الدالة `set` تأخذ وسيطًا (argument) واحدًا هو القيمة المراد تعيينها. وتُعيَّن قيمة الـ store إلى قيمة الوسيط إن لم تكن مساوية لها أصلًا.

الدالة `update` تأخذ وسيطًا واحدًا هو callback. ويستقبل الـ callback قيمة الـ store الحالية وسيطًا له، ويُرجع القيمة الجديدة التي ستُعيَّن للـ store.

```js
/// file: store.js
import { writable } from 'svelte/store';

const count = writable(0);

count.subscribe((value) => {
	console.log(value);
}); // logs '0'

count.set(1); // logs '1'

count.update((n) => n + 1); // logs '2'
```

الوسيط الثاني الاختياري دالة `start`. تعمل هذه الدالة عند أول عملية subscribe، فيمكنك استخدامها لبدء مؤقّت أو إرفاق مستمع (listener) مشترك ما دام الـ store قيد الاستخدام. وتستقبل الدالتين `set` و`update` الخاصتين بالـ store. وإذا أرجعت دالة تنظيف (cleanup)، فإن هذه الدالة تعمل عند آخر عملية unsubscribe. ثم يبدأ أي subscriber لاحق الدورة من جديد.

```js
/// file: store.js
import { writable } from 'svelte/store';

const count = writable(0, () => {
	console.log('got a subscriber');
	return () => console.log('no more subscribers');
});

count.set(1); // updates the value without notifying any subscribers

const unsubscribe = count.subscribe((value) => {
	console.log(value);
}); // logs 'got a subscriber', then '1'

unsubscribe(); // logs 'no more subscribers'
```

لاحظ أن قيمة الـ `writable` تضيع عند عمل destroy له، مثلًا عند تحديث الصفحة. لكن يمكنك كتابة منطقك الخاص لمزامنة القيمة مع `localStorage` مثلًا.

### `readable`

ينشئ store لا يمكن تعيين قيمته من «الخارج». الوسيط (argument) الأول هو القيمة الابتدائية للـ store، والوسيط الثاني للدالة `readable` هو نفسه الوسيط الثاني للدالة `writable`.

```ts
import { readable } from 'svelte/store';

const time = readable(new Date(), (set) => {
	set(new Date());

	const interval = setInterval(() => {
		set(new Date());
	}, 1000);

	return () => clearInterval(interval);
});

const ticktock = readable('tick', (set, update) => {
	const interval = setInterval(() => {
		update((sound) => (sound === 'tick' ? 'tock' : 'tick'));
	}, 1000);

	return () => clearInterval(interval);
});
```

### `derived`

يشتق store من store واحد أو أكثر. يعمل الـ callback أول مرة عند أول عملية subscribe، ثم كلما تغيّرت الـ dependencies الخاصة بالـ store.

في أبسط صيغة، تأخذ `derived` store واحدًا، ويُرجع الـ callback قيمة مشتقة.

```ts
// @filename: ambient.d.ts
import { type Writable } from 'svelte/store';

declare global {
	const a: Writable<number>;
}

export {};

// @filename: index.ts
// ---cut---
import { derived } from 'svelte/store';

const doubled = derived(a, ($a) => $a * 2);
```

يمكن للـ callback تعيين قيمة بشكل غير متزامن (asynchronous)، بأن يقبل وسيطًا (argument) ثانيًا هو `set` ووسيطًا ثالثًا اختياريًا هو `update`، ويستدعي أيًّا منهما أو كليهما عند الحاجة.

وفي هذه الحالة يمكنك أيضًا تمرير وسيط ثالث إلى `derived` هو القيمة الابتدائية للـ store المشتق قبل أن تُستدعى `set` أو `update` أول مرة. وإذا لم تحدّد قيمة ابتدائية، فستكون القيمة الابتدائية للـ store هي `undefined`.

```ts
// @filename: ambient.d.ts
import { type Writable } from 'svelte/store';

declare global {
	const a: Writable<number>;
}

export {};

// @filename: index.ts
// @errors: 18046 2769 7006
// ---cut---
import { derived } from 'svelte/store';

const delayed = derived(
	a,
	($a, set) => {
		setTimeout(() => set($a), 1000);
	},
	2000
);

const delayedIncrement = derived(a, ($a, set, update) => {
	set($a);
	setTimeout(() => update((x) => x + 1), 1000);
	// every time $a produces a value, this produces two
	// values, $a immediately and then $a + 1 a second later
});
```

وإذا أرجعت دالة (function) من الـ callback، فستُستدعى عندما: أ) يعمل الـ callback من جديد، أو ب) تحدث آخر عملية unsubscribe.

```ts
// @filename: ambient.d.ts
import { type Writable } from 'svelte/store';

declare global {
	const frequency: Writable<number>;
}

export {};

// @filename: index.ts
// ---cut---
import { derived } from 'svelte/store';

const tick = derived(
	frequency,
	($frequency, set) => {
		const interval = setInterval(() => {
			set(Date.now());
		}, 1000 / $frequency);

		return () => {
			clearInterval(interval);
		};
	},
	2000
);
```

وفي الحالتين يمكن تمرير مصفوفة (array) من الـ stores وسيطًا أول بدلًا من store واحد.

```ts
// @filename: ambient.d.ts
import { type Writable } from 'svelte/store';

declare global {
	const a: Writable<number>;
	const b: Writable<number>;
}

export {};

// @filename: index.ts

// ---cut---
import { derived } from 'svelte/store';

const summed = derived([a, b], ([$a, $b]) => $a + $b);

const delayed = derived([a, b], ([$a, $b], set) => {
	setTimeout(() => set($a + $b), 1000);
});
```

### `readonly`

هذه الـ helper function البسيطة تجعل الـ store للقراءة فقط. ويمكنك مع ذلك أن تعمل subscribe لتغييرات الـ store الأصلي عبر هذا الـ readable store الجديد.

```js
import { readonly, writable } from 'svelte/store';

const writableStore = writable(1);
const readableStore = readonly(writableStore);

readableStore.subscribe(console.log);

writableStore.set(2); // console: 2
// @errors: 2339
readableStore.set(2); // ERROR
```

### `get`

عمومًا، ينبغي أن تقرأ قيمة الـ store بالـ subscribe إليه واستخدام القيمة كلما تغيّرت بمرور الوقت. لكنك قد تحتاج أحيانًا إلى جلب قيمة store لم تعمل له subscribe. وتتيح لك الدالة `get` ذلك.

> [!NOTE] تعمل هذه الدالة (function) بإنشاء subscription ثم قراءة القيمة ثم عمل unsubscribe. لذلك لا يُنصح بها في المسارات التي تُنفَّذ بكثرة (hot code paths).

```ts
// @filename: ambient.d.ts
import { type Writable } from 'svelte/store';

declare global {
	const store: Writable<string>;
}

export {};

// @filename: index.ts
// ---cut---
import { get } from 'svelte/store';

const value = get(store);
```

## الـ store contract [#Store-contract]

```ts
// @noErrors
store = { subscribe: (subscription: (value: any) => void) => (() => void), set?: (value: any) => void }
```

يمكنك إنشاء stores خاصة بك دون الاعتماد على [`svelte/store`](../svelte-store)، بتنفيذ الـ _store contract_:

1. يجب أن يحتوي الـ store على الدالة `.subscribe`، وأن تقبل هذه الدالة (function) وسيطًا (argument) هو دالة subscription. ويجب استدعاء دالة الـ subscription هذه فورًا وبشكل متزامن (synchronous) بالقيمة الحالية للـ store عند استدعاء `.subscribe`. ويجب أن تُستدعى كل دوال الـ subscription النشطة للـ store بشكل متزامن لاحقًا كلما تغيّرت قيمته.
2. يجب أن تُرجع الدالة `.subscribe` دالة unsubscribe. ويجب أن يؤدي استدعاء هذه الدالة إلى إيقاف الـ subscription الخاص بها، وألا يستدعي الـ store دالة الـ subscription المقابلة لها مرة أخرى.
3. يمكن، اختياريًا، أن يحتوي الـ store على الدالة `.set`، وأن تقبل وسيطًا هو قيمة جديدة للـ store، وتستدعي بشكل متزامن كل دوال الـ subscription النشطة للـ store. ويسمّى هذا الـ store _writable store_.

وللتوافق مع RxJS Observables، يُسمح للدالة `.subscribe` أيضًا بأن تُرجع كائنًا (object) له الدالة `.unsubscribe`، بدلًا من إرجاع دالة unsubscribe مباشرةً. لكن لاحظ أنه ما لم تستدعِ `.subscribe` الـ subscription بشكل متزامن (وهذا غير مطلوب في مواصفات الـ Observable)، فسيرى Svelte قيمة الـ store على أنها `undefined` إلى أن يحدث ذلك.
