---
title: "بيانات قابلة للـ hydration"
---

في Svelte، إذا أردت عرض محتوى غير متزامن (asynchronous) على الخادم، يكفي أن تستخدم `await` معه. وهذا رائع! لكن فيه مشكلة: عند عمل hydration لذلك المحتوى على العميل (client)، يضطر Svelte إلى إعادة العمل غير المتزامن كله، فيتعطل الـ hydration طوال المدة التي يستغرقها:

```svelte
<script>
  import { getUser } from 'my-database-library';

  // This will get the user on the server, render the user's name into the h1,
  // and then, during hydration on the client, it will get the user _again_,
  // blocking hydration until it's done.
  const user = await getUser();
</script>

<h1>{user.name}</h1>
```

وهذا تصرف غير منطقي؛ فبعد أن بذلنا الجهد في جلب البيانات على الخادم، لا نريد جلبها مرة أخرى أثناء الـ hydration على العميل. الدالة `hydratable` هي API منخفض المستوى بُني لحل هذه المشكلة. لن تحتاج إليه كثيرًا على الأرجح، فالمكتبة التي تستخدمها لجلب البيانات هي التي ستستخدمه داخليًا. على سبيل المثال، هو ما تعتمد عليه [الـ remote functions في SvelteKit](/docs/kit/remote-functions).

لإصلاح المثال أعلاه:

```svelte
<script>
  import { hydratable } from 'svelte';
  import { getUser } from 'my-database-library';

  // During server rendering, this will serialize and stash the result of `getUser`, associating
  // it with the provided key and baking it into the `head` content. During hydration, it will
  // look for the serialized version, returning it instead of running `getUser`. After hydration
  // is done, if it's called again, it'll simply invoke `getUser`.
  const user = await hydratable('user', () => getUser());
</script>

<h1>{user.name}</h1>
```

يمكن استخدام هذا الـ API أيضًا لتوفير قيم عشوائية أو مرتبطة بالوقت تبقى ثابتة بين العرض على الخادم والـ hydration. فمثلًا، للحصول على رقم عشوائي لا يتغير عند الـ hydration:

```ts
import { hydratable } from 'svelte';
const rand = hydratable('random', () => Math.random());
```

إذا كنت مؤلف مكتبة، فاحرص على أن تبدأ مفاتيح (key) قيم `hydratable` الخاصة بك باسم مكتبتك، حتى لا تتعارض مع مفاتيح المكتبات الأخرى.

## الـ serialization [#Serialization]

يجب أن تكون كل البيانات التي تُرجعها دالة `hydratable` قابلة للـ serialization. لكن هذا لا يعني أنك مقيَّد بـ JSON؛ فـ Svelte يستخدم [`devalue`](https://npmjs.com/package/devalue)، الذي يستطيع عمل serialization لأشياء كثيرة منها `Map` و`Set` و`URL` و`BigInt`. راجع صفحة توثيقه للاطلاع على القائمة الكاملة. وإضافةً إلى ذلك، وبقليل من سحر Svelte، يمكنك أيضًا استخدام الـ promises دون قلق:

```svelte
<script>
  import { hydratable } from 'svelte';
  const promises = hydratable('random', () => {
    return {
      one: Promise.resolve(1),
      two: Promise.resolve(2)
    }
  });
</script>

{await promises.one}
{await promises.two}
```

## CSP

تضيف `hydratable` كتلة (block) `<script>` مضمّنة (inline) إلى `head` الذي تُرجعه `render`. وإذا كنت تستخدم [سياسة أمان المحتوى](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP) (CSP)، فمن المرجح أن يفشل تشغيل هذا الـ script. يمكنك تمرير `nonce` إلى `render`:

```js
/// file: server.js
import { render } from 'svelte/server';
import App from './App.svelte';
// ---cut---
const nonce = crypto.randomUUID();

const { head, body } = await render(App, {
	csp: { nonce }
});
```

سيضيف هذا الـ `nonce` إلى كتلة الـ script، على افتراض أنك ستضيف لاحقًا الـ nonce نفسه إلى الـ header الخاص بـ CSP في المستند الذي يحتويها:

```js
/// file: server.js
let response = new Response();
let nonce = 'xyz123';
// ---cut---
response.headers.set(
  'Content-Security-Policy',
  `script-src 'nonce-${nonce}'`
 );
```

من الضروري ألا يُستخدم الـ `nonce`، ومعناه «number used once» أي «رقم يُستخدم مرة واحدة» (بغض النظر عن معناه في العامية البريطانية)، إلا عند عمل server rendering ديناميكي (dynamic) لاستجابة (response) واحدة بعينها.

أما إذا كنت تولّد HTML ثابتًا مسبقًا، فعليك استخدام hashes بدلًا منه:

```js
/// file: server.js
import { render } from 'svelte/server';
import App from './App.svelte';
// ---cut---
const { head, body, hashes } = await render(App, {
	csp: { hash: true }
});
```

ستكون `hashes.script` مصفوفة (array) من السلاسل النصية (string) مثل `["sha256-abcd123"]`. وكما هو الحال مع `nonce`، يجب استخدام الـ hashes في الـ header الخاص بـ CSP:

```js
/// file: server.js
let response = new Response();
let hashes = { script: ['sha256-xyz123'] };
// ---cut---
response.headers.set(
  'Content-Security-Policy',
  `script-src ${hashes.script.map((hash) => `'${hash}'`).join(' ')}`
 );
```

نوصي باستخدام `nonce` بدلًا من الـ hash إن أمكن، لأن `hash` سيتعارض مستقبلًا مع الـ streaming SSR.
