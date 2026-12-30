---
title: $state
tags: rune-state
---

يتيح لك الـ rune المسمّى `$state` إنشاء _حالة تفاعلية (reactive)_، أي أن واجهة المستخدم _تتفاعل_ عندما تتغير.

```svelte
<script>
	let count = $state(0);
</script>

<button onclick={() => count++}>
	clicks: {count}
</button>
```

على خلاف أطر العمل (framework) الأخرى التي ربما صادفتها، لا يوجد API للتعامل مع الحالة (state) — فـ `count` مجرد رقم، لا كائن (object) ولا دالة (function)، ويمكنك تحديثه كما تحدّث أي متغير (variable) آخر.

### الـ deep state [#Deep-state]

إذا استُخدم `$state` مع مصفوفة (array) أو كائن (object) بسيط، فالناتج _state proxy_ تفاعلي بعمق (deeply reactive). تتيح [الـ proxies](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Proxy) لـ Svelte تشغيل شيفرة عند قراءة الخصائص (property) أو كتابتها، بما في ذلك عبر دوال (function) مثل `array.push(...)`، فتحدث تحديثات دقيقة النطاق.

تُحوَّل الحالة (state) إلى proxies تعاوديًا حتى يجد Svelte شيئًا غير مصفوفة أو كائن بسيط (مثل صنف (class) أو كائن أُنشئ بـ `Object.create`). في حالة كهذه...

```js
let todos = $state([
	{
		done: false,
		text: 'add more todos'
	}
]);
```

...يؤدي تعديل خاصية في أحد الـ todos إلى تحديث كل ما في واجهتك يعتمد على تلك الخاصية تحديدًا:

```js
let todos = [{ done: false, text: 'add more todos' }];
// ---cut---
todos[0].done = !todos[0].done;
```

وإذا أضفت كائنًا جديدًا إلى المصفوفة بـ `push`، فسيتحول هو الآخر إلى proxy:

```js
let todos = [{ done: false, text: 'add more todos' }];
// ---cut---
todos.push({
	done: false,
	text: 'eat lunch'
});
```

> [!NOTE] عند تحديث خصائص الـ proxies، لا يتغير الكائن الأصلي. وإن احتجت إلى معالجات proxy خاصة بك داخل state proxy، فـ[عليك لفّ الكائن _بعد_ لفّه في `$state`](https://svelte.dev/playground/hello-world?version=latest#H4sIAAAAAAAACpWR3WoDIRCFX2UqhWyIJL3erAulL9C7XnQLMe5ksbUqOpsfln33YuyGFNJC8UKdc2bOhw7Myk9kJXsJ0nttO9jcR5KEG9AWJDwHdzwxznbaYGTl68Do5JM_FRifuh-9X8Y9Gkq1rYx4q66cJbQUWcmqqIL2VDe2IYMEbvuOikBADi-GJDSkXG-phId0G-frye2DO2psQYDFQ0Ys8gQO350dUkEydEg82T0GOs0nsSG9g2IqgxACZueo2ZUlpdvoDC6N64qsg1QKY8T2bpZp8gpIfbCQ85Zn50Ud82HkeY83uDjspenxv3jXcSDyjPWf9L1vJf0GH666J-jLu1ery4dV257IWXBWGa0-xFDMQdTTn2ScxWKsn86ROsLwQxqrVR5QM84Ij8TKFD2-cUZSm4O2LSt30kQcvwCgCmfZnAIAAA==).

لاحظ أنك إن فكّكت (destructure) قيمة تفاعلية فلن تكون المراجع الناتجة تفاعلية — كما في JavaScript العادية، تُقيَّم القيمة لحظة التفكيك:

```js
let todos = [{ done: false, text: 'add more todos' }];
// ---cut---
let { done, text } = todos[0];

// this will not affect the value of `done`
todos[0].done = !todos[0].done;
```

### الأصناف [#Classes]

نسخ الأصناف (class) لا تُحوَّل إلى proxies. بدلًا من ذلك، يمكنك استخدام `$state` في حقول الصنف (field)، سواء كانت عامة أو خاصة، أو في أول إسناد لخاصية (property) داخل الـ `constructor` مباشرةً:

```js
// @errors: 7006 2554
class Todo {
	done = $state(false);

	constructor(text) {
		this.text = $state(text);
	}

	reset() {
		this.text = '';
		this.done = false;
	}
}
```

> [!NOTE] يحوّل المصرّف (compiler) الخاصيتين `done` و`text` إلى دالتي `get`/`set` على الـ prototype الخاص بالصنف، تشيران إلى حقول خاصة. وهذا يعني أن الخصائص غير قابلة للعدّ (enumerable).

عند استدعاء الدوال (function) في JavaScript، تهم قيمة [`this`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this). لن يعمل المثال التالي، لأن `this` داخل الدالة `reset` سيكون الزر `<button>` وليس `Todo`:

```svelte
<button onclick={todo.reset}>
	reset
</button>
```

يمكنك إما استخدام دالة مضمّنة...

```svelte
<button onclick=+++{() => todo.reset()}>+++
	reset
</button>
```

...أو استخدام دالة سهمية (arrow function) في تعريف الصنف:

```js
// @errors: 7006 2554
class Todo {
	done = $state(false);

	constructor(text) {
		this.text = $state(text);
	}

	+++reset = () => {+++
		this.text = '';
		this.done = false;
	}
}
```

### الأصناف المدمجة [#Built-in-classes]

يوفّر Svelte أصنافًا تفاعلية بديلة للأصناف (class) المدمجة مثل `Set` و`Map` و`Date` و`URL`، ويمكن استيرادها من [`svelte/reactivity`](svelte-reactivity).

## `$state.deep`

> [!NOTE] الـ rune المسمّى `$state.deep` متاح منذ Svelte 5.63.

في التصريح (declaration)، يتصرف `$state.deep` تمامًا مثل `$state`. ويمكنك أيضًا استخدامه في أي موضع يُسمح فيه بتعبير (expression)، مثلًا لإرجاع proxy تفاعلي بعمق من دالة (function):

```js
function createTodo() {
	return $state.deep({ done: false, text: '' });
}
```

## `$state.raw`

إذا لم تكن تريد أن تكون الكائنات (object) والمصفوفات (array) تفاعلية بعمق (deeply reactive)، فيمكنك استخدام `$state.raw`.

لا يمكن تعديل الحالة (state) المصرَّح عنها بـ `$state.raw`؛ يمكن فقط _إعادة إسنادها_. بعبارة أخرى، بدلًا من الإسناد إلى خاصية (property) في كائن، أو استدعاء دالة (function) من دوال المصفوفات مثل `push`، استبدل الكائن أو المصفوفة بالكامل إن أردت تحديثهما:

```js
let person = $state.raw({
	name: 'Heraclitus',
	age: 49
});

// this will have no effect
person.age += 1;

// this will work, because we're creating a new person
person = {
	name: 'Heraclitus',
	age: 50
};
```

يمكن أن يحسّن هذا الأداء مع المصفوفات والكائنات الكبيرة التي لم تكن تنوي تعديلها أصلًا، لأنه يتجنب كلفة جعلها تفاعلية. لاحظ أن الـ raw state يمكن أن _يحتوي_ على حالة تفاعلية (مثل مصفوفة raw من كائنات تفاعلية).

وكما في `$state`، يمكنك التصريح عن حقول الصنف (class) باستخدام `$state.raw`.

## `$state.snapshot`

لأخذ لقطة ثابتة (snapshot) من الـ proxy التفاعلي بعمق الناتج عن `$state`، استخدم `$state.snapshot`:

```svelte
<script>
	let counter = $state({ count: 0 });

	function onclick() {
		// Will log `{ count: ... }` rather than `Proxy { ... }`
		console.log($state.snapshot(counter));
	}
</script>
```

وهذا مفيد حين تريد تمرير جزء من الحالة (state) إلى مكتبة خارجية أو API لا تتوقع proxy، مثل `structuredClone`.

إذا كانت للقيمة دالة `toJSON`، فستنسخ اللقطة القيمة المُرجَعة من `toJSON` بدلًا من الكائن (object) الأصلي.

## `$state.eager`

عند تغيّر الحالة (state)، قد لا ينعكس ذلك في واجهة المستخدم فورًا إن كانت مستخدمة في await expression، لأن [التحديثات تتزامن](await-expressions#Synchronized-updates).

في بعض الحالات قد تريد تحديث واجهة المستخدم بمجرد تغيّر الحالة. مثلًا، قد تريد تحديث شريط التنقل عندما ينقر المستخدم على رابط، ليحصل على تغذية راجعة بصرية أثناء انتظار تحميل الصفحة الجديدة. لفعل ذلك استخدم `$state.eager(value)`:

```svelte
<nav>
	<a href="/" aria-current={$state.eager(pathname) === '/' ? 'page' : null}>home</a>
	<a href="/about" aria-current={$state.eager(pathname) === '/about' ? 'page' : null}>about</a>
</nav>
```

استخدم هذه الميزة باعتدال، ولتقديم تغذية راجعة استجابةً لإجراء المستخدم فقط — فالأفضل عمومًا أن تترك Svelte تنسّق التحديثات، فهذا يمنح تجربة استخدام أفضل.

## تمرير الحالة إلى الدوال [#Passing-state-into-functions]

تُعدّ JavaScript لغة _تمرير بالقيمة (pass-by-value)_ — فعند استدعاء دالة (function) تكون الوسائط (argument) هي _القيم_ لا _المتغيرات_ (variable). بمعنى:

```js
/// file: index.js
// @filename: index.js
// ---cut---
/**
 * @param {number} a
 * @param {number} b
 */
function add(a, b) {
	return a + b;
}

let a = 1;
let b = 2;
let total = add(a, b);
console.log(total); // 3

a = 3;
b = 4;
console.log(total); // still 3!
```

لو أرادت `add` الوصول إلى القيم _الحالية_ لـ `a` و`b`، وإرجاع قيمة `total` الحالية، فعليك استخدام دوال بدلًا من ذلك:

```js
/// file: index.js
// @filename: index.js
// ---cut---
/**
 * @param {() => number} getA
 * @param {() => number} getB
 */
function add(+++getA, getB+++) {
	return +++() => getA() + getB()+++;
}

let a = 1;
let b = 2;
let total = add+++(() => a, () => b)+++;
console.log(+++total()+++); // 3

a = 3;
b = 4;
console.log(+++total()+++); // 7
```

والحالة (state) في Svelte لا تختلف — فعندما تشير إلى شيء مصرَّح عنه بالـ rune المسمّى `$state`...

```js
let a = +++$state(1)+++;
let b = +++$state(2)+++;
```

...فأنت تصل إلى _قيمته الحالية_.

لاحظ أن كلمة «دوال» هنا واسعة المعنى — فهي تشمل خصائص (property) الـ proxies وخصائص [`get`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/get)/[`set`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/set)...

```js
/// file: index.js
// @filename: index.js
// ---cut---
/**
 * @param {{ a: number, b: number }} input
 */
function add(input) {
	return {
		get value() {
			return input.a + input.b;
		}
	};
}

let input = $state({ a: 1, b: 2 });
let total = add(input);
console.log(total.value); // 3

input.a = 3;
input.b = 4;
console.log(total.value); // 7
```

...لكن إن وجدت نفسك تكتب شيفرة كهذه، ففكّر في استخدام [الأصناف (class)](#Classes) بدلًا منها.

## تمرير الحالة بين الـ modules [#Passing-state-across-modules]

يمكنك التصريح عن الحالة (state) في ملفات `.svelte.js` و`.svelte.ts`، لكن لا يمكنك _تصديرها_ إلا إذا لم يُعَد إسنادها مباشرةً. أي أنك لا تستطيع فعل هذا:

```js
/// file: state.svelte.js
export let count = $state(0);

export function increment() {
	count += 1;
}
```

والسبب أن كل إشارة إلى `count` يحوّلها مصرّف (compiler) Svelte — فالشيفرة أعلاه تعادل تقريبًا ما يلي:

```js
/// file: state.svelte.js (compiler output)
// @filename: index.ts
interface Signal<T> {
	value: T;
}

interface Svelte {
	state<T>(value?: T): Signal<T>;
	get<T>(source: Signal<T>): T;
	set<T>(source: Signal<T>, value: T): void;
}
declare const $: Svelte;
// ---cut---
export let count = $.state(0);

export function increment() {
	$.set(count, $.get(count) + 1);
}
```

> [!NOTE] يمكنك رؤية الشيفرة التي يولّدها Svelte بالنقر على تبويب «JS Output» في الـ [playground](/playground).

ولأن المصرّف يعمل على ملف واحد في كل مرة، فإذا استورد ملف آخر `count` فإن Svelte لا يعرف أنه يحتاج إلى لفّ كل إشارة داخل `$.get` و`$.set`:

```js
// @filename: state.svelte.js
export let count = 0;

// @filename: index.js
// ---cut---
import { count } from './state.svelte.js';

console.log(typeof count); // 'object', not 'number'
```

يترك لك هذا خيارين لمشاركة الحالة بين الـ modules — إما ألا تعيد إسنادها...

```js
// This is allowed — since we're updating
// `counter.count` rather than `counter`,
// Svelte doesn't wrap it in `$.state`
export const counter = $state({
	count: 0
});

export function increment() {
	counter.count += 1;
}
```

...أو ألا تصدّرها مباشرةً:

```js
let count = $state(0);

export function getCount() {
	return count;
}

export function increment() {
	count += 1;
}
```
