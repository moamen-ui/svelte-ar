---
title: "خيارات الصفحة"
tags: page-options
---

افتراضيًا، يعرض SvelteKit أي component أولًا على الخادم (server) (أو يعمل له [prerender](glossary#Prerendering))، ثم يرسله إلى العميل (client) بصيغة HTML. بعد ذلك يعرض الـ component مرة أخرى في المتصفح ليصبح تفاعليًا، وتسمى هذه العملية [_hydration_](glossary#Hydration). ولهذا السبب عليك التأكد من أن الـ components قادرة على العمل في المكانين. بعدها يهيّئ SvelteKit [_router_](routing) يتولى كل عمليات التنقّل (navigation) اللاحقة.

يمكنك التحكم في كل واحد من هذه السلوكيات لكل صفحة على حدة، بتصدير خيارات من [`+page.js`](routing#page-page.js) أو [`+page.server.js`](routing#page-page.server.js)، أو لمجموعات من الصفحات عبر ملف [`+layout.js`](routing#layout-layout.js) أو [`+layout.server.js`](routing#layout-layout.server.js) مشترك. ولتحديد خيار للتطبيق كله، صدّره من الـ layout الجذر. تتجاوز الـ layouts الفرعية والصفحات القيم المحددة في الـ layouts الأعلى منها، فيمكنك مثلًا تفعيل الـ prerendering للتطبيق بأكمله ثم تعطيله للصفحات التي تحتاج إلى عرض ديناميكي.

يمكنك الجمع بين هذه الخيارات كما تشاء في أجزاء مختلفة من تطبيقك. فمثلًا، يمكنك عمل prerender لصفحتك التسويقية للحصول على أقصى سرعة، وعرض الصفحات الديناميكية على الخادم لتحسين الظهور في محركات البحث وإمكانية الوصول (accessibility)، وتحويل قسم الإدارة إلى SPA بعرضه على العميل فقط. وهذا ما يجعل SvelteKit مرنًا جدًا.

## prerender

من المرجح أن بعض الـ routes في تطبيقك على الأقل يمكن تمثيلها بملف HTML بسيط يُولَّد وقت البناء (build time). ويمكن لهذه الـ routes أن يُعمل لها [_prerender_](glossary#Prerendering).

```js
/// file: +page.js/+page.server.js/+server.js
export const prerender = true;
```

أو يمكنك ضبط `export const prerender = true` في `+layout.js` أو `+layout.server.js` الجذر، فيُعمل prerender لكل شيء ما عدا الصفحات التي وُسمت صراحةً بأنها _غير_ قابلة للـ prerendering:

```js
/// file: +page.js/+page.server.js/+server.js
export const prerender = false;
```

تُستبعد الـ routes التي فيها `prerender = true` من الـ manifests المستخدمة في الـ SSR الديناميكي، فيصغر حجم الخادم (server) لديك (أو الـ serverless/edge functions). وفي بعض الحالات قد ترغب في عمل prerender لـ route مع إبقائه في الـ manifest أيضًا (مثلًا مع route مثل `/blog/[slug]` تريد عمل prerender لأحدث المحتوى وأشهره، وعرض بقية المحتوى القديم على الخادم)؛ ولهذه الحالات يوجد خيار ثالث هو `'auto'`:

```js
/// file: +page.js/+page.server.js/+server.js
export const prerender = 'auto';
```

> [!NOTE] إذا كان تطبيقك كله مناسبًا للـ prerendering، فيمكنك استخدام [`adapter-static`](adapter-static)، الذي ينتج ملفات تصلح للعمل على أي خادم ويب ثابت.

يبدأ الـ prerenderer من جذر تطبيقك ويولّد ملفات لكل صفحة قابلة للـ prerendering أو route من نوع `+server.js` يجدها. تُفحص كل صفحة بحثًا عن عناصر (element) `<a>` تشير إلى صفحات أخرى مرشحة للـ prerendering، ولهذا لا تحتاج عادةً إلى تحديد الصفحات التي يجب الوصول إليها. أما إن كنت _تحتاج_ إلى تحديدها، فيمكنك ذلك عبر [`config.prerender.entries`](@sveltejs-kit-vite#prerender)، أو بتصدير دالة (function) [`entries`](#entries) من الـ route الديناميكي.

أثناء الـ prerendering تكون قيمة `building` المستوردة من [`$app/env`]($app-env) هي `true`.

### عمل prerender لـ routes الخادم [#Prerendering-server-routes]

على خلاف بقية خيارات الصفحة، ينطبق `prerender` على ملفات `+server.js` أيضًا. ولا تتأثر هذه الملفات بالـ layouts، لكنها ترث القيم الافتراضية من الصفحات التي تجلب منها البيانات، إن وُجدت. فمثلًا إذا كان ملف `+page.js` يحتوي على هذه الـ load function...

```js
/// file: +page.js
export const prerender = true;

/** @type {import('./$types').PageLoad} */
export async function load({ fetch }) {
	const res = await fetch('/my-server-route.json');
	return await res.json();
}
```

...فسيُعامل الملف `src/routes/my-server-route.json/+server.js` على أنه قابل للـ prerendering ما لم يحتوِ على `export const prerender = false` خاص به.

### متى لا تعمل prerender [#When-not-to-prerender]

القاعدة الأساسية هي: لتكون الصفحة قابلة للـ prerendering، يجب أن يحصل أي مستخدمين اثنين يدخلان إليها مباشرةً على المحتوى نفسه من الخادم (server).

> [!NOTE] ليست كل الصفحات مناسبة للـ prerendering. فأي محتوى يُعمل له prerender سيراه جميع المستخدمين. يمكنك بالطبع جلب بيانات مخصصة للمستخدم داخل `onMount` في صفحة عُمل لها prerender، لكن هذا قد يضعف تجربة الاستخدام لأنه يعني محتوى فارغًا في البداية أو مؤشرات تحميل.

لاحظ أنه لا يزال بإمكانك عمل prerender للصفحات التي تحمّل بيانات بحسب الـ params الخاصة بها، مثل الـ route `src/routes/blog/[slug]/+page.svelte`.

يُمنع الوصول إلى [`url.searchParams`](load#Using-URL-data-url) أثناء الـ prerendering. وإذا احتجت إليه، فتأكد من استخدامه في المتصفح فقط (مثلًا داخل `onMount`).

لا يمكن عمل prerender للصفحات التي فيها [actions](form-actions)، لأن على الخادم أن يكون قادرًا على معالجة طلبات (request) `POST` الخاصة بالـ action.

### تعارض الـ routes [#Route-conflicts]

بما أن الـ prerendering يكتب على نظام الملفات، فلا يمكن وجود endpoints تجعل مجلدًا وملفًا يحملان الاسم نفسه. فمثلًا، سيحاول `src/routes/foo/+server.js` و`src/routes/foo/bar/+server.js` إنشاء `foo` و`foo/bar`، وهذا مستحيل.

ولهذا السبب، ولأسباب أخرى، يوصى دائمًا بإضافة امتداد للملف: فـ `src/routes/foo.json/+server.js` و`src/routes/foo/bar.json/+server.js` ينتجان الملفين `foo.json` و`foo/bar.json` اللذين يتجاوران بسلام.

أما **الصفحات**، فنتفادى هذه المشكلة بكتابة `foo/index.html` بدلًا من `foo`.

### استكشاف الأخطاء وإصلاحها [#Troubleshooting]

إذا ظهر لك خطأ مثل 'The following routes were marked as prerenderable, but were not prerendered'، فالسبب أن الـ route المعني — أو الـ layout الأب (parent) إن كان صفحة — فيه `export const prerender = true`، لكن الـ crawler الخاص بالـ prerendering لم يصل إلى الصفحة، وبالتالي لم يُعمل لها prerender.

وبما أن هذه الـ routes لا يمكن عرضها ديناميكيًا على الخادم (server)، فسيحدث خطأ حين يحاول الناس الوصول إلى الـ route المعني. وهناك عدة طرق لإصلاح ذلك:

* تأكد من أن SvelteKit يستطيع إيجاد الـ route باتباع الروابط من [`config.prerender.entries`](@sveltejs-kit-vite#prerender) أو من خيار الصفحة [`entries`](#entries). أضف إلى هذا الخيار روابط الـ routes الديناميكية (أي الصفحات التي فيها `[parameters]`) إن لم يعثر عليها الـ crawling من نقاط الدخول الأخرى، وإلا فلن يُعمل لها prerender لأن SvelteKit لا يعرف ما القيم التي يجب أن تأخذها الـ params. وتُتجاهل الصفحات غير الموسومة بأنها قابلة للـ prerendering ولا يُتتبع ما فيها من روابط إلى صفحات أخرى، حتى لو كان بعضها قابلًا للـ prerendering.
* تأكد من أن SvelteKit يستطيع إيجاد الـ route باكتشاف رابط إليه في إحدى صفحاتك الأخرى التي عُمل لها prerender وفُعّل فيها الـ server-side rendering.
* غيّر `export const prerender = true` إلى `export const prerender = 'auto'`. فالـ routes التي فيها `'auto'` يمكن عرضها ديناميكيًا على الخادم.

## entries

يكتشف SvelteKit الصفحات التي يجب عمل prerender لها تلقائيًا، بالبدء من _نقاط الدخول (entry points)_ وتتبّعها. وافتراضيًا تُعدّ كل الـ routes غير الديناميكية نقاط دخول؛ فمثلًا إن كانت لديك هذه الـ routes...

```sh
/             # non-dynamic
/blog         # non-dynamic
/blog/[slug]  # dynamic, because of `[slug]`
```

...فسيعمل SvelteKit prerender لـ `/` و`/blog`، وسيكتشف في أثناء ذلك روابط مثل `<a href="/blog/hello-world">` تعطيه صفحات جديدة ليعمل لها prerender.

في معظم الأحيان يكفي هذا. وفي بعض الحالات قد لا توجد روابط إلى صفحات مثل `/blog/hello-world` (أو قد لا توجد في صفحات عُمل لها prerender)، وعندها علينا إخبار SvelteKit بوجودها.

يمكن فعل ذلك عبر [`config.prerender.entries`](@sveltejs-kit-vite#prerender)، أو بتصدير دالة (function) باسم `entries` من ملف `+page.js` أو `+page.server.js` أو `+server.js` يتبع route ديناميكيًا:

```js
/// file: src/routes/blog/[slug]/+page.server.js
/** @type {import('./$types').EntryGenerator} */
export function entries() {
	return [
		{ slug: 'hello-world' },
		{ slug: 'another-blog-post' }
	];
}

export const prerender = true;
```

يمكن أن تكون `entries` دالة `async`، فتستطيع مثلًا جلب قائمة المقالات من CMS أو قاعدة بيانات، كما في المثال أعلاه.

## ssr

عادةً يعرض SvelteKit صفحتك على الخادم (server) قبل إرسال ذلك الـ HTML إلى العميل (client)، حيث يعمل له [hydration](glossary#Hydration). وهذا مطلوب أيضًا ليحفظ الـ prerendering المحتوى الكامل للصفحة.

وإذا ضبطت `ssr` على `false`، فسيعرض SvelteKit بدلًا من ذلك صفحة 'قشرة' فارغة. هذا مفيد إن كانت صفحتك لا تستطيع العمل على الخادم — لأنك تستخدم مثلًا متغيرات (variable) عامة خاصة بالمتصفح مثل `document` — لكنه غير موصى به في معظم الحالات ([انظر الملحق](glossary#SSR)).

```js
/// file: +page.js
export const ssr = false;
// If both `ssr` and `csr` are `false`, nothing will be rendered!
```

إذا أضفت `export const ssr = false` إلى `+layout.js` الجذر، فسيُعرض تطبيقك كله على العميل فقط، ما يعني عمليًا أنك حوّلته إلى [SPA](glossary#SPA). لا تفعل هذا إن كان هدفك بناء [موقع مولَّد ثابتًا](glossary#SSG).

> [!NOTE] إذا كانت كل خيارات صفحتك قيمًا منطقية (boolean) أو نصوصًا حرفية، فسيقيّمها SvelteKit بشكل ثابت. وإلا فسيستورد ملف `+page.js` أو `+layout.js` على الخادم (وقت البناء، وعند التشغيل أيضًا إن لم يكن تطبيقك ثابتًا بالكامل) ليتمكن من تقييم الخيارات. وفي الحالة الثانية يجب ألا تعمل أي شيفرة خاصة بالمتصفح عند تحميل الـ module. وعمليًا، يعني هذا أن تستورد الشيفرة الخاصة بالمتصفح في ملف `+page.svelte` أو `+layout.svelte` بدلًا من ذلك.

## csr

عادةً يعمل SvelteKit [hydrate](glossary#Hydration) لـ HTML الذي عرضه الخادم (server) ليتحول إلى صفحة تفاعلية تعمل بالـ client-side rendering (CSR). لكن بعض الصفحات لا تحتاج إلى JavaScript إطلاقًا، وكثير من مقالات المدونات وصفحات 'من نحن' تدخل في هذه الفئة. وفي هذه الحالات يمكنك تعطيل الـ CSR:

```js
/// file: +page.js
export const csr = false;
// If both `csr` and `ssr` are `false`, nothing will be rendered!
```

لا يرسل تعطيل الـ CSR أي JavaScript إلى العميل (client). وهذا يعني:

* يجب أن تعمل صفحة الويب بـ HTML وCSS فقط.
* تُزال الوسوم `<script>` من داخل كل الـ components في Svelte.
* لا يمكن تحسين عناصر `<form>` [تدريجيًا (progressive enhancement)](form-actions#Progressive-enhancement).
* يتولى المتصفح معالجة الروابط بتنقّل (navigation) كامل للصفحة.
* يُعطَّل الـ Hot Module Replacement (HMR).

يمكنك تفعيل `csr` أثناء التطوير (مثلًا للاستفادة من الـ HMR) هكذا:

```js
/// file: +page.js
import { dev } from '$app/env';

export const csr = dev;
```

## trailingSlash

افتراضيًا، يزيل SvelteKit الشرطات المائلة في نهاية الـ URLs، فإذا زرت `/about/` فسيرد بإعادة توجيه (redirect) إلى `/about`. يمكنك تغيير هذا السلوك بالخيار `trailingSlash`، وقيمته إحدى ثلاث: `'never'` (الافتراضية)، أو `'always'`، أو `'ignore'`.

وكما في بقية خيارات الصفحة، يمكنك تصدير هذه القيمة من `+layout.js` أو `+layout.server.js` فتنطبق على كل الصفحات الفرعية. ويمكنك أيضًا تصدير الإعداد من ملفات `+server.js`.

```js
/// file: src/routes/+layout.js
export const trailingSlash = 'always';
```

يؤثر هذا الخيار أيضًا في [الـ prerendering](#prerender). فإذا كانت قيمة `trailingSlash` هي `always`، فإن route مثل `/about` سينتج ملف `about/index.html`، وإلا فسينتج `about.html`، بما يوافق أعراف خوادم الويب الثابتة.

> [!NOTE] لا يوصى بتجاهل الشرطة المائلة في النهاية، فدلالات المسارات النسبية (relative) تختلف بين الحالتين (فالمسار `./y` من `/x` يعني `/y`، لكنه من `/x/` يعني `/x/y`)، كما يُعامل كل من `/x` و`/x/` على أنه URL مستقل، وهذا يضر بتحسين الظهور في محركات البحث (SEO).

## config

بفضل مفهوم [الـ adapters](adapters)، يستطيع SvelteKit العمل على عدة platforms. وقد يكون لكل منها إعدادات خاصة لضبط عملية النشر بدقة أكبر، فمثلًا على Vercel يمكنك اختيار نشر بعض أجزاء تطبيقك على الـ edge وأجزاء أخرى في بيئات serverless.

`config` كائن (object) من أزواج مفتاح وقيمة (key-value) في المستوى الأعلى. وما عدا ذلك يعتمد الشكل الفعلي على الـ adapter الذي تستخدمه. على كل adapter أن يوفّر واجهة (interface) باسم `Config` لتستوردها للحصول على أمان الأنواع (type safety). راجع توثيق الـ adapter الذي تستخدمه لمزيد من المعلومات.

```js
// @filename: ambient.d.ts
declare module 'some-adapter' {
	export interface Config { runtime: string }
}

// @filename: index.js
// ---cut---
/// file: src/routes/+page.js
/** @type {import('some-adapter').Config} */
export const config = {
	runtime: 'edge'
};
```

تُدمج كائنات `config` في المستوى الأعلى (لكن _ليس_ في المستويات الأعمق). وهذا يعني أنك لا تحتاج إلى تكرار كل القيم في `+page.js` إن أردت تجاوز بعضها فقط من `+layout.js` الأعلى. فمثلًا إعدادات الـ layout هذه...

```js
/// file: src/routes/+layout.js
export const config = {
	runtime: 'edge',
	regions: 'all',
	foo: {
		bar: true
	}
}
```

...يتجاوزها إعداد الصفحة هذا...

```js
/// file: src/routes/+page.js
export const config = {
	regions: ['us1', 'us2'],
	foo: {
		baz: true
	}
}
```

...وتكون النتيجة أن قيمة الـ config لتلك الصفحة هي `{ runtime: 'edge', regions: ['us1', 'us2'], foo: { baz: true } }`.

## قراءة إضافية [#Further-reading]

- [الدليل التفاعلي: خيارات الصفحة](/tutorial/kit/page-options)
