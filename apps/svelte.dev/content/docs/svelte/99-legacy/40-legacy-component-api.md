---
title: "الـ API الأمري للـ component"
---

في Svelte 3 و4، يختلف الـ API الخاص بالتعامل مع الـ component عمّا هو عليه في Svelte 5. ولاحظ أن هذه الصفحة _لا_ تنطبق على الـ components التي تعمل بالـ legacy mode داخل تطبيق Svelte 5.

## إنشاء component [#Creating-a-component]

```ts
// @noErrors
const component = new Component(options);
```

الـ component الذي يعمل في جهة العميل (client) — أي الذي صُرِّف بالخيار `generate: 'dom'` (أو تُرك الخيار `generate` دون تحديد) — هو صنف (class) في JavaScript.

```ts
// @noErrors
import App from './App.svelte';

const app = new App({
	target: document.body,
	props: {
		// assuming App.svelte contains something like
		// `export let answer`:
		answer: 42
	}
});
```

يمكن تقديم خيارات التهيئة التالية:

| الخيار    | الافتراضي   | الوصف                                                                                                          |
| --------- | ----------- | -------------------------------------------------------------------------------------------------------------- |
| `target`  | **لا يوجد** | `HTMLElement` أو `ShadowRoot` يُعرض فيه الـ component. هذا الخيار مطلوب                                        |
| `anchor`  | `null`      | ابن (child) للعنصر `target` يُعرض الـ component قبله مباشرةً                                                   |
| `props`   | `{}`        | كائن (object) فيه الخصائص (property) التي تُمرَّر إلى الـ component                                            |
| `context` | `new Map()` | `Map` من أزواج المفتاح والقيمة للـ context على مستوى الجذر تُمرَّر إلى الـ component                           |
| `hydrate` | `false`     | انظر أدناه                                                                                                     |
| `intro`   | `false`     | إذا كانت `true`، فستعمل الـ transitions عند العرض الأول بدلًا من انتظار تغيّرات الحالة اللاحقة                 |

يبقى الأبناء الحاليون للعنصر `target` في أماكنهم.

يأمر الخيار `hydrate` Svelte بترقية الـ DOM الموجود (وهو عادةً ناتج عن الـ server-side rendering) بدلًا من إنشاء عناصر (element) جديدة. ولا يعمل إلا إذا صُرِّف الـ component بالخيار [`hydratable: true`](/docs/svelte-compiler#compile). ولا يعمل الـ hydration لعناصر `<head>` بشكل صحيح إلا إذا صُرِّفت شيفرة الـ server-side rendering بالخيار `hydratable: true` أيضًا، وهو الخيار الذي يضيف علامة إلى كل عنصر في `<head>` ليعرف الـ component أي العناصر هو مسؤول عن إزالتها أثناء الـ hydration.

وبينما يُترك أبناء `target` عادةً كما هم، فإن `hydrate: true` يؤدي إلى إزالة أي أبناء فيه. ولهذا السبب لا يمكن استخدام الخيار `anchor` مع `hydrate: true`.

ولا يلزم أن يطابق الـ DOM الموجود الـ component — فسيعمل Svelte على «إصلاح» الـ DOM أثناء تقدّمه.

```ts
/// file: index.js
// @noErrors
import App from './App.svelte';

const app = new App({
	target: document.querySelector('#server-rendered-html'),
	hydrate: true
});
```

> [!NOTE]
> في Svelte 5 وما بعده، استخدم [`mount`](svelte#mount) بدلًا من ذلك

## `$set`

```ts
// @noErrors
component.$set(props);
```

يضبط الـ props على نسخة الـ component (instance) برمجيًا. فـ `component.$set({ x: 1 })` يعادل `x = 1` داخل كتلة `<script>` الخاصة بالـ component.

يجدول استدعاء هذه الدالة (function) تحديثًا في الـ microtask التالي — أي أن الـ DOM _لا_ يُحدَّث بشكل متزامن (synchronous).

```ts
// @noErrors
component.$set({ answer: 42 });
```

> [!NOTE]
> في Svelte 5 وما بعده، استخدم `$state` بدلًا من ذلك لإنشاء props الـ component وتحديثها
>
> ```js
> // @noErrors
> let props = $state({ answer: 42 });
> const component = mount(Component, { props });
> // ...
> props.answer = 24;
> ```

## `$on`

```ts
// @noErrors
component.$on(ev, callback);
```

يجعل الدالة `callback` تُستدعى كلما عمل الـ component dispatch لحدث `event`.

وتُرجَع دالة (function) تزيل مستمع الحدث (event listener) عند استدعائها.

```ts
// @noErrors
const off = component.$on('selected', (event) => {
	console.log(event.detail.selection);
});

off();
```

> [!NOTE]
> في Svelte 5 وما بعده، مرّر callback props بدلًا من ذلك

## `$destroy`

```js
// @noErrors
component.$destroy();
```

يزيل الـ component من الـ DOM ويشغّل أي معالجات `onDestroy`.

> [!NOTE]
> في Svelte 5 وما بعده، استخدم [`unmount`](svelte#unmount) بدلًا من ذلك

## الـ props الخاصة بالـ component [#Component-props]

```js
// @noErrors
component.prop;
```

```js
// @noErrors
component.prop = value;
```

إذا صُرِّف الـ component بالخيار `accessors: true`، فسيكون في نسخة الـ component (instance) getters وsetters تقابل كل prop في الـ component. وضبط قيمة يؤدي إلى تحديث _متزامن_ (synchronous)، بدلًا من التحديث غير المتزامن (asynchronous) الافتراضي الذي تسببه `component.$set(...)`.

الخيار `accessors` قيمته الافتراضية `false`، إلا إذا كنت تصرّف الـ component بصفته custom element.

```js
// @noErrors
console.log(component.count);
component.count += 1;
```

> [!NOTE]
> في Svelte 5 وما بعده، لم يعد لهذا المفهوم داعٍ. وإذا أردت إتاحة الخصائص (property) من الخارج، فاستخدم `export` معها

## الـ API الخاص بالـ component في جهة الخادم [#Server-side-component-API]

```js
// @noErrors
const result = Component.render(...)
```

على خلاف الـ components في جهة العميل (client)، لا يكون للـ components في جهة الخادم (server) عمر بعد عرضها — فمهمتها كلها إنشاء بعض HTML وCSS. ولهذا السبب يختلف الـ API قليلًا.

يوفّر الـ component الخاص بالخادم دالة `render` يمكن استدعاؤها مع props اختيارية. وتُرجع كائنًا (object) فيه الخصائص `head` و`html` و`css`، حيث يضم `head` محتويات أي عناصر `<svelte:head>` صادفها.

ويمكنك استيراد component من Svelte مباشرةً في Node باستخدام `svelte/register`.

```js
// @noErrors
require('svelte/register');

const App = require('./App.svelte').default;

const { head, html, css } = App.render({
	answer: 42
});
```

تقبل الدالة `.render()` المعاملات (parameter) التالية:

| المعامل   | الافتراضي | الوصف                                         |
| --------- | --------- | --------------------------------------------- |
| `props`   | `{}`      | كائن فيه الخصائص التي تُمرَّر إلى الـ component |
| `options` | `{}`      | كائن فيه الخيارات                              |

ويقبل الكائن `options` الخيارات التالية:

| الخيار    | الافتراضي   | الوصف                                                                              |
| --------- | ----------- | ---------------------------------------------------------------------------------- |
| `context` | `new Map()` | `Map` من أزواج المفتاح والقيمة للـ context على مستوى الجذر تُمرَّر إلى الـ component |

```js
// @noErrors
const { head, html, css } = App.render(
	// props
	{ answer: 42 },
	// options
	{
		context: new Map([['context-key', 'context-value']])
	}
);
```

> [!NOTE]
> في Svelte 5 وما بعده، استخدم [`render`](svelte-server#render) بدلًا من ذلك
