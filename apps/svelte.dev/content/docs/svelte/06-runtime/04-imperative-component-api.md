---
title: "الـ API الأمري للـ component"
---

<!-- better title needed?

- mount
- unmount
- render
- hydrate
- how they interact with each other -->

يبدأ كل تطبيق Svelte بإنشاء component جذري (root) بطريقة أمرية (imperative). على العميل (client) يُعمل mount لهذا الـ component على عنصر (element) محدد. أما على الخادم فتريد الحصول على سلسلة نصية (string) من HTML لتعرضها. تساعدك الدوال (function) التالية على إنجاز هاتين المهمتين.

## `mount`

تنشئ نسخة (instance) من الـ component وتعمل mount له على الهدف المحدد:

```js
// @errors: 2322
import { mount } from 'svelte';
import App from './App.svelte';

const app = mount(App, {
	target: document.querySelector('#app'),
	props: { some: 'property' }
});
```

يمكنك عمل mount لعدة components في الصفحة الواحدة، ويمكنك ذلك أيضًا من داخل تطبيقك، كأن تنشئ component لتلميح (tooltip) وتُلحقه بالعنصر (element) الذي يمرّر عليه المستخدم المؤشر.

لاحظ أنه، على خلاف استدعاء `new App(...)` في Svelte 4، لا تعمل أمور مثل الـ effects (بما فيها الـ callbacks الخاصة بـ `onMount` ودوال (function) الـ actions) أثناء `mount`. وإذا احتجت إلى إجبار الـ effects المعلّقة على العمل (في سياق اختبار مثلًا) فيمكنك ذلك بـ `flushSync()`.

## `unmount`

تعمل unmount لـ component أُنشئ سابقًا بـ [`mount`](#mount) أو [`hydrate`](#hydrate).

إذا كانت `options.outro` تساوي `true`، فستعمل [الـ transitions](transition) قبل إزالة الـ component من الـ DOM:

```js
import { mount, unmount } from 'svelte';
import App from './App.svelte';

const app = mount(App, { target: document.body });

// later
unmount(app, { outro: true });
```

تُرجع `Promise` يكتمل بعد انتهاء الـ transitions إذا كانت `options.outro` تساوي true، وإلا فيكتمل فورًا.

## `render`

متاحة على الخادم فقط وعند التصريف (compile) بالخيار `server`. تأخذ component وتُرجع كائنًا (object) يحوي الخاصيتين (property) `body` و`head`، ويمكنك استخدامهما لملء HTML عند عمل server-side rendering لتطبيقك:

```js
// @errors: 2724 2305 2307
import { render } from 'svelte/server';
import App from './App.svelte';

const result = render(App, {
	props: { some: 'property' }
});
result.body; // HTML for somewhere in this <body> tag
result.head; // HTML for somewhere in this <head> tag
```

## `hydrate`

مثل `mount`، لكنها تعيد استخدام أي HTML أنتجه الـ SSR في Svelte (من الدالة (function) [`render`](#render)) داخل الهدف وتجعله تفاعليًا:

```js
// @errors: 2322
import { hydrate } from 'svelte';
import App from './App.svelte';

const app = hydrate(App, {
	target: document.querySelector('#app'),
	props: { some: 'property' }
});
```

وكما في `mount`، لا تعمل الـ effects أثناء `hydrate`؛ استخدم `flushSync()` مباشرةً بعدها إن احتجت إليها.
