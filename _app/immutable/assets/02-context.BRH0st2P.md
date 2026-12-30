---
title: "الـ context"
---

يتيح الـ context للـ components الوصول إلى قيم يملكها الـ component الأب (parent) دون تمريرها عبر الـ props (وقد تمر عبر طبقات كثيرة من الـ components الوسيطة، وهو ما يُعرف بـ «prop-drilling»).

بإنشاء ثلاثية دوال (function) على الشكل `[get, set, has]` عبر `createContext`، يمكنك ضبط الـ context في component أب وقراءته في component ابن (child):

<!-- codeblock:start {"title":"Context","selected":"context.ts"} -->
```svelte
<!--- file: App.svelte --->
<script>
	import Parent from './Parent.svelte';
	import Child from './Child.svelte';
</script>

<Parent>
	<Child />
</Parent>
```

```svelte
<!--- file: Parent.svelte --->
<script>
	import { setUserContext } from './context';

	let { children } = $props();

	setUserContext({ name: 'world' });
</script>

{@render children()}
```

```svelte
<!--- file: Child.svelte --->
<script>
	import { getUserContext } from './context';

	const user = getUserContext();
</script>

<h1>hello {user.name}, inside Child.svelte</h1>
```

```ts
/// file: context.ts
import { createContext } from 'svelte';

interface User {
	name: string;
}

export const [getUserContext, setUserContext] = createContext<User>();
```
<!-- codeblock:end -->

> [!NOTE] أُضيفت `createContext` في الإصدار 5.40. إن كنت تستخدم إصدارًا أقدم من Svelte فعليك استخدام `setContext` و`getContext` بدلًا منها.

يفيد هذا خصوصًا حين لا يعرف `Parent.svelte` شيئًا عن `Child.svelte` مباشرةً، بل يعرضه ضمن `children` [snippet](snippet) كما في المثال أعلاه.

## `setContext` و`getContext` [#setContext-and-getContext]

بديلًا عن `createContext`، يمكنك استخدام `setContext` و`getContext` مباشرةً. يضبط الـ component الأب (parent) الـ context بالدالة `setContext(key, value)`...

```svelte
<!--- file: Parent.svelte --->
<script>
	import { setContext } from 'svelte';

	setContext('my-context', 'hello from Parent.svelte');
</script>
```

...ثم يجلبه الـ component الابن (child) بالدالة `getContext`:

```svelte
<!--- file: Child.svelte --->
<script>
	import { getContext } from 'svelte';

	const message = getContext('my-context');
</script>

<h1>{message}, inside Child.svelte</h1>
```

يمكن أن يكون المفتاح (key) (وهو `'my-context'` في المثال أعلاه) والـ context نفسه أي قيمة JavaScript.

> [!NOTE] يُفضَّل استخدام `createContext` لأنها توفّر أمان أنواع (type safety) أفضل وتغني عن استخدام المفاتيح.

إضافةً إلى [`setContext`](svelte#setContext) و[`getContext`](svelte#getContext)، يوفّر Svelte الدالتين [`hasContext`](svelte#hasContext) و[`getAllContexts`](svelte#getAllContexts).

## استخدام الـ context مع الحالة [#Using-context-with-state]

يمكنك تخزين حالة (state) تفاعلية (reactive) في الـ context...

<!-- codeblock:start {"title":"Context with state"} -->
```svelte
<!--- file: App.svelte --->
<script>
	import { setCounter } from './context.ts';
	import Child from './Child.svelte';

	let counter = $state({
		count: 0
	});

	setCounter(counter);
</script>

<button onclick={() => counter.count += 1}>
	increment
</button>

<Child />
<Child />
<Child />

<button onclick={() => counter.count = 0}>
	reset
</button>
```

```svelte
<!--- file: Child.svelte --->
<script>
	import { getCounter } from './context.ts';

	const counter = getCounter();
</script>

<p>{counter.count}</p>
```

```ts
/// file: context.ts
import { createContext } from 'svelte';

interface Counter {
	count: number;
}

export const [getCounter, setCounter] = createContext<Counter>();
```
<!-- codeblock:end -->

...لكن انتبه: إذا أعدت إسناد `counter` (_reassign_) بدلًا من تحديثه، فستكسر «الرابط» بين الطرفين. أي أنه بدلًا من هذا...

```svelte
<button onclick={() => counter = { count: 0 } }>
	reset
</button>
```

...عليك فعل ما يلي:

```svelte
<button onclick={() => +++counter.count = 0+++}>
	reset
</button>
```

سيحذّرك Svelte إن أخطأت في ذلك.

وبالمثل، لتمرير قيم بسيطة (primitive) عبر الـ context، استخدم الدوال (function) كما هو موضح في [تمرير الحالة إلى الدوال]($state#Passing-state-into-functions).

## عمل mount لـ component مع context [#Mounting-components-with-context]

لعمل mount لـ component مع context محدد، أنشئ component من نوع wrapper يضبط الـ context قبل عرض الـ component. يفيد هذا في [اختبارات الـ components](testing#Unit-and-component-tests-with-Vitest-Component-testing)، أو في أي حالة أخرى تحتاج فيها إلى توفير context عبر `mount`. ابتداءً من الإصدار 5.49 يمكنك فعل ذلك على النحو التالي:

```js
import { mount, unmount } from 'svelte';
import { expect, test } from 'vitest';
import { setUserContext } from './context';
import MyComponent from './MyComponent.svelte';

test('MyComponent', () => {
	function Wrapper(...args) {
		setUserContext({ name: 'Bob' });
		return MyComponent(...args);
	}

	const component = mount(Wrapper, {
		target: document.body
	});

	expect(document.body.innerHTML).toBe('<h1>Hello Bob!</h1>');

	unmount(component);
});
```

ينطبق هذا الأسلوب أيضًا على [`hydrate`](imperative-component-api#hydrate) و[`render`](imperative-component-api#render).

لا ينطبق الـ context الذي يضبطه الـ wrapper إلا على شجرة الـ components التي عُمل لها mount. وكل استدعاء لـ `mount` أو `hydrate` أو `render` ينشئ نسخة (instance) مستقلة من الـ wrapper، فلا يتسرب الـ context إلى الـ components الأخرى.

## استبدال الحالة العامة [#Replacing-global-state]

حين تكون لديك حالة (state) مشتركة بين عدة components مختلفة، قد تغريك فكرة وضعها في module خاص بها واستيرادها أينما احتجتها:

```js
/// file: state.svelte.js
export const myGlobalState = $state({
	user: {
		// ...
	}
	// ...
});
```

في حالات كثيرة لا بأس بذلك إطلاقًا، لكن فيه مخاطرة: إذا عدّلتها أثناء الـ server-side rendering (وهو أمر غير مستحسن لكنه ممكن تمامًا!)...

```svelte
<!--- file: App.svelte --->
<script>
	import { myGlobalState } from './state.svelte.js';

	let { data } = $props();

	if (data.user) {
		myGlobalState.user = data.user;
	}
</script>
```

...فقد تصبح البيانات متاحة لمستخدم _آخر_ يأتي بعدك. يحل الـ context هذه المشكلة لأنه غير مشترك بين الطلبات (request).
