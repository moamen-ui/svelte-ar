---
title: "الـ migration إلى SvelteKit 2"
---

الانتقال من الإصدار 1 من SvelteKit إلى الإصدار 2 يجب أن يكون سلسًا في أغلبه. هناك بعض التغييرات الكاسرة (breaking change) التي ينبغي الانتباه إليها، وهي مدرجة هنا. يمكنك استخدام `npx sv migrate sveltekit-2` لتنفيذ بعض هذه التغييرات تلقائيًا.

نوصي بشدة بالترقية إلى أحدث إصدار من 1.x قبل الترقية إلى 2.0، حتى تستفيد من تحذيرات الإهمال (deprecation) الموجَّهة. ونوصي أيضًا بأن [ترقّي مشروعك إلى Svelte 4](../svelte/v4-migration-guide) أولًا: فالإصدارات اللاحقة من SvelteKit 1.x تدعمه، أما SvelteKit 2.0 فيشترطه.

## لم يعد عليك رمي `redirect` و`error` [#redirect-and-error-are-no-longer-thrown-by-you]

كان عليك سابقًا أن ترمي (`throw`) بنفسك القيم التي تُرجعها `error(...)` و`redirect(...)`. في SvelteKit 2 لم يعد الأمر كذلك، إذ يكفي استدعاء الدالتين (function).

```js
import { error } from '@sveltejs/kit'

// ...
---throw error(500, 'something went wrong');---
+++error(500, 'something went wrong');+++
```

سينفّذ `svelte-migrate` هذه التغييرات تلقائيًا نيابةً عنك.

إذا رُمي الخطأ أو إعادة التوجيه (redirect) داخل كتلة `try {...}` (تلميح: لا تفعل ذلك!)، فيمكنك التمييز بينهما وبين الأخطاء غير المتوقعة باستخدام [`isHttpError`](@sveltejs-kit#isHttpError) و[`isRedirect`](@sveltejs-kit#isRedirect) المستوردتين من `@sveltejs/kit`.

## الخاصية `path` مطلوبة عند ضبط الـ cookies [#path-is-required-when-setting-cookies]

عندما يتلقى المتصفح الـ header المسمّى `Set-Cookie` دون أن يحدد `path`، فإنه [يضبط مسار الـ cookie](https://www.rfc-editor.org/rfc/rfc6265#section-5.1.4) على الأب (parent) للمورد المعني. هذا السلوك ليس مفيدًا ولا بديهيًا، وكثيرًا ما يسبب أخطاء لأن المطوّر كان يتوقع أن يسري الـ cookie على النطاق كله.

ابتداءً من SvelteKit 2.0 عليك تحديد `path` عند استدعاء `cookies.set(...)` أو `cookies.delete(...)` أو `cookies.serialize(...)` حتى لا يبقى أي غموض. في معظم الأحيان ستريد على الأرجح استخدام `path: '/'`، لكن يمكنك ضبطه على ما تشاء، بما في ذلك المسارات النسبية (relative): فالقيمة `''` تعني «المسار الحالي»، والقيمة `'.'` تعني «المجلد الحالي».

```js
/** @type {import('./$types').PageServerLoad} */
export function load({ cookies }) {
	cookies.set(name, value, +++{ path: '/' }+++);
	return { response }
}
```

سيضيف `svelte-migrate` تعليقات تُبرز المواضع التي تحتاج إلى تعديل.

## لم يعد يُنتظر اكتمال الـ promises في المستوى الأعلى [#Top-level-promises-are-no-longer-awaited]

في الإصدار 1 من SvelteKit، إذا كانت الخصائص (property) في المستوى الأعلى من الكائن (object) الذي تُرجعه الـ load function عبارة عن promises، فإن SvelteKit كان ينتظر اكتمالها تلقائيًا. ومع ظهور الـ [streaming](/blog/streaming-snapshots-sveltekit) أصبح هذا السلوك مربكًا بعض الشيء، لأنه يجبرك على وضع بياناتك التي تُرسل بالـ stream داخل مستوى إضافي واحد.

ابتداءً من الإصدار 2 لم يعد SvelteKit يفرّق بين الـ promises في المستوى الأعلى وغيرها. وللعودة إلى سلوك الحجب (blocking)، استخدم `await` (مع `Promise.all` لتفادي الـ waterfalls عند الحاجة):

```js
// @filename: ambient.d.ts
declare const url: string;

// @filename: index.js
// ---cut---
// If you have a single promise
/** @type {import('./$types').PageServerLoad} */
export +++async+++ function load({ fetch }) {
	const response = +++await+++ fetch(url).then(r => r.json());
	return { response }
}
```

```js
// @filename: ambient.d.ts
declare const url1: string;
declare const url2: string;

// @filename: index.js
// ---cut---
// If you have multiple promises
/** @type {import('./$types').PageServerLoad} */
export +++async+++ function load({ fetch }) {
---	const a = fetch(url1).then(r => r.json());---
---	const b = fetch(url2).then(r => r.json());---
+++	const [a, b] = await Promise.all([
		fetch(url1).then(r => r.json()),
		fetch(url2).then(r => r.json()),
	]);+++
	return { a, b };
}
```

## تغييرات في `goto(...)` [#goto()-changes]

لم تعد `goto(...)` تقبل عناوين URL خارجية. للانتقال إلى عنوان URL خارجي استخدم `window.location.href = url`. أما الكائن `state` فصار يحدد `$page.state` ويجب أن يلتزم بالواجهة (interface) `App.PageState` إن كانت مصرَّحًا عنها. انظر [الـ shallow routing](shallow-routing) لمزيد من التفاصيل.

## المسارات أصبحت نسبية افتراضيًا [#paths-are-now-relative-by-default]

في SvelteKit 1 كان `%sveltekit.assets%` في ملف `app.html` يُستبدل افتراضيًا بمسار نسبي (relative)، أي `.` أو `..` أو `../..` وهكذا بحسب المسار الذي يجري عرضه، أثناء الـ SSR، ما لم يُضبط خيار الإعدادات [`paths.relative`](@sveltejs-kit-vite#paths) صراحةً على `false`. وينطبق الأمر نفسه على `base` و`assets` المستوردتين من `$app/paths`، لكن فقط إذا ضُبط الخيار `paths.relative` صراحةً على `true`.

أُصلح هذا التناقض في الإصدار 2. فالمسارات إما أن تكون نسبية دائمًا أو مطلقة (absolute) دائمًا، بحسب قيمة [`paths.relative`](@sveltejs-kit-vite#paths). وقيمته الافتراضية `true` لأن ذلك يجعل التطبيقات أكثر قابلية للنقل: فإذا كان `base` مختلفًا عمّا يتوقعه التطبيق (كما يحدث عند عرضه على [Internet Archive](https://archive.org/) مثلًا)، أو كان مجهولًا وقت البناء (كما يحدث عند النشر على [IPFS](https://ipfs.tech/) وما شابهه)، فسيقل احتمال أن يتعطل شيء.

## لم يعد تتبّع طلبات fetch على الخادم ممكنًا [#Server-fetches-are-not-trackable-anymore]

كان بالإمكان سابقًا تتبّع عناوين URL الخاصة بطلبات الـ `fetch` على الخادم من أجل إعادة تشغيل الـ load functions. وهذا قد يشكل خطرًا أمنيًا (تسرّب عناوين خاصة)، ولذلك كان مشروطًا بالإعداد `dangerZone.trackServerFetches`، الذي حُذف الآن.

## يجب أن تبدأ وسائط `preloadCode` بالمسار `base` [#preloadCode-arguments-must-be-prefixed-with-base]

يوفّر SvelteKit دالتين (function)، [`preloadCode`]($app-navigation#preloadCode) و[`preloadData`]($app-navigation#preloadData)، لتحميل الشيفرة والبيانات المرتبطة بمسار معيّن برمجيًا. وفي الإصدار 1 كان هناك تناقض خفي: فالمسار الممرَّر إلى `preloadCode` لم يكن يحتاج إلى بادئة (prefix) هي المسار `base` (إن كان مضبوطًا)، بينما كان المسار الممرَّر إلى `preloadData` يحتاج إليها.

أُصلح هذا في SvelteKit 2، فصار على المسار في الحالتين أن يبدأ بـ `base` إن كان مضبوطًا.

وإضافةً إلى ذلك، صارت `preloadCode` تأخذ وسيطًا (argument) واحدًا بدلًا من _n_ وسيطًا.

## حُذفت `resolvePath` [#resolvePath-has-been-removed]

كان SvelteKit 1 يتضمن دالة (function) اسمها `resolvePath` تحوّل معرّف المسار (route ID) مثل `/blog/[slug]` ومجموعة من الـ params مثل `{ slug: 'hello' }` إلى pathname. لكن القيمة المُرجَعة لم تكن تتضمن المسار `base`، مما حدّ من فائدتها حين يكون `base` مضبوطًا.

لهذا السبب يستبدل SvelteKit 2 الدالة `resolvePath` بدالة اسمها أفضل قليلًا هي `resolveRoute`، وتُستورد من `$app/paths` وتأخذ `base` في الحسبان.

```js
---import { resolvePath } from '@sveltejs/kit';
import { base } from '$app/paths';---
+++import { resolveRoute } from '$app/paths';+++

---const path = base + resolvePath('/blog/[slug]', { slug });---
+++const path = resolveRoute('/blog/[slug]', { slug });+++
```

سيستبدل `svelte-migrate` الدالة نيابةً عنك، لكن إن كنت تضيف `base` لاحقًا في بداية الناتج، فعليك حذف ذلك بنفسك.

## معالجة أفضل للأخطاء [#Improved-error-handling]

كانت معالجة الأخطاء في SvelteKit 1 غير متسقة. فبعض الأخطاء يشغّل الـ hook المسمّى `handleError` لكن لا توجد طريقة جيدة لمعرفة حالتها (status) (فمثلًا، الطريقة الوحيدة للتفريق بين 404 و500 هي التحقق مما إذا كان `event.route.id` يساوي `null`)، وبعضها الآخر (مثل أخطاء 405 الناتجة عن طلبات `POST` إلى صفحات ليس فيها form actions) لا يشغّل `handleError` أصلًا مع أنه ينبغي له ذلك. وفي الحالة الثانية يخالف `$page.error` الناتج النوع [`App.Error`](types#Error) إن كان محددًا.

ينظّف SvelteKit 2 هذا الأمر باستدعاء الـ hooks المسمّاة `handleError` مع خاصيتين (property) جديدتين هما `status` و`message`. فبالنسبة إلى الأخطاء الصادرة من شيفرتك (أو من شيفرة مكتبة تستدعيها شيفرتك) ستكون قيمة `status` هي `500` وقيمة `message` هي `Internal Error`. وبينما قد تحتوي `error.message` على معلومات حساسة لا ينبغي كشفها للمستخدمين، فإن `message` آمنة.

## لا يمكن استخدام متغيرات البيئة الديناميكية أثناء الـ prerendering [#Dynamic-environment-variables-cannot-be-used-during-prerendering]

توفّر الـ modules المسمّاة `$env/dynamic/public` و`$env/dynamic/private` وصولًا إلى متغيرات البيئة (environment variable) التي تُقرأ في _وقت التشغيل (runtime)_، بخلاف متغيرات _وقت البناء (build time)_ التي توفّرها `$env/static/public` و`$env/static/private`.

أثناء الـ prerendering في SvelteKit 1 كانت الاثنتان شيئًا واحدًا. أي أن الصفحات التي عُمل لها prerender وتستخدم متغيرات بيئة «ديناميكية» (dynamic) كانت في الواقع «تخبز» قيم وقت البناء داخلها، وهذا خطأ. والأسوأ أن `$env/dynamic/public` كانت تُملأ في المتصفح بهذه القيم القديمة إذا هبط المستخدم على صفحة عُمل لها prerender قبل أن ينتقل إلى صفحات تُعرض ديناميكيًا.

ولهذا لم يعد بالإمكان قراءة متغيرات البيئة الديناميكية أثناء الـ prerendering في SvelteKit 2، وعليك استخدام الـ modules الثابتة (`static`) بدلًا منها. وإذا هبط المستخدم على صفحة عُمل لها prerender، فسيطلب SvelteKit من الخادم القيم المحدّثة لـ `$env/dynamic/public` (افتراضيًا من module اسمه `/_app/env.js`) بدلًا من قراءتها من HTML الذي عرضه الخادم.

## حُذف `form` و`data` من callbacks الخاصة بـ `use:enhance` [#form-and-data-have-been-removed-from-use:enhance-callbacks]

إذا مرّرت callback إلى [`use:enhance`](form-actions#Progressive-enhancement-enhance)، فسيُستدعى مع كائن (object) يحتوي على عدة خصائص (property) مفيدة.

في SvelteKit 1 كانت هذه الخصائص تتضمن `form` و`data`. وقد أُهملتا منذ مدة لصالح `formElement` و`formData`، وحُذفتا نهائيًا في SvelteKit 2.

## النماذج التي تحتوي على حقول ملفات يجب أن تستخدم `multipart/form-data` [#Forms-containing-file-inputs-must-use-multipart-form-data]

إذا كان النموذج (form) يحتوي على `<input type="file">` لكنه لا يملك السمة `enctype="multipart/form-data"`، فإن عمليات الإرسال التي لا تستخدم JavaScript ستُسقط الملف. سيرمي SvelteKit 2 خطأً إذا صادف نموذجًا كهذا أثناء عملية إرسال عبر `use:enhance`، لضمان أن تعمل نماذجك على الوجه الصحيح حين لا تتوفر JavaScript.

## ملف `tsconfig.json` المُولَّد أصبح أكثر صرامة [#Generated-tsconfig.json-is-more-strict]

كان ملف `tsconfig.json` المُولَّد سابقًا يبذل قصارى جهده لإنتاج إعدادات صالحة إلى حد ما حين يتضمن ملف `tsconfig.json` الخاص بك `paths` أو `baseUrl`. أما في SvelteKit 2 فصار التحقق أكثر صرامة، وسيحذّر عند استخدامك أيًّا من `paths` أو `baseUrl` في ملف `tsconfig.json` الخاص بك. يُستخدم هذان الإعدادان لتوليد الأسماء البديلة (alias) للمسارات، والأفضل أن تستخدم بدلًا منهما خيار [`alias`](@sveltejs-kit-vite#alias) في الـ plugin الخاص بـ SvelteKit داخل ملف `vite.config.js`، حتى يُنشأ اسم بديل مقابل له في الـ bundler أيضًا.

## لم تعد `getRequest` ترمي أخطاءً [#getRequest-no-longer-throws-errors]

تصدّر الـ module المسمّى `@sveltejs/kit/node` دوال (function) helper للاستخدام في بيئات Node، منها `getRequest` التي تحوّل [`ClientRequest`](https://nodejs.org/api/http.html#class-httpclientrequest) في Node إلى كائن (object) [`Request`](https://developer.mozilla.org/en-US/docs/Web/API/Request) قياسي.

في SvelteKit 1 كان بإمكان `getRequest` أن ترمي خطأً إذا تجاوز الـ header المسمّى `Content-Length` حد الحجم المحدد. أما في SvelteKit 2 فلن يُرمى الخطأ إلا لاحقًا، عند قراءة جسم الطلب (إن وُجد). وهذا يتيح تشخيصًا أفضل وشيفرة أبسط.

## لم تعد `vitePreprocess` تُصدَّر من `@sveltejs/kit/vite` [#vitePreprocess-is-no-longer-exported-from-sveltejs-kit-vite]

بما أن `@sveltejs/vite-plugin-svelte` أصبح الآن peer dependency، فلم يعد SvelteKit 2 يعيد تصدير `vitePreprocess`. عليك استيرادها مباشرةً من `@sveltejs/vite-plugin-svelte`.

## متطلبات الـ dependencies المحدّثة [#Updated-dependency-requirements]

يتطلب SvelteKit 2 إصدار Node `18.13` أو أحدث، والحد الأدنى التالي من إصدارات الـ dependencies:

- `svelte@4`
- `vite@5`
- `typescript@5`
- `@sveltejs/vite-plugin-svelte@3` (وهو الآن مطلوب بوصفه `peerDependency` لـ SvelteKit، بعد أن كان SvelteKit يعتمد عليه مباشرةً)
- `@sveltejs/adapter-cloudflare@3` (إن كنت تستخدم هذه الـ adapters)
- `@sveltejs/adapter-cloudflare-workers@2`
- `@sveltejs/adapter-netlify@3`
- `@sveltejs/adapter-node@2`
- `@sveltejs/adapter-static@3`
- `@sveltejs/adapter-vercel@4`

سيحدّث `svelte-migrate` ملف `package.json` نيابةً عنك.

وفي إطار ترقية TypeScript، صار ملف `tsconfig.json` المُولَّد (الذي يمتد منه ملف `tsconfig.json` الخاص بك) يستخدم `"moduleResolution": "bundler"` (الذي يوصي به فريق TypeScript لأنه يحلّ الأنواع بشكل صحيح من الـ packages التي تحتوي على خريطة `exports` في ملف package.json)، ويستخدم `verbatimModuleSyntax` (الذي يحل محل الخيارين القديمين `importsNotUsedAsValues ` و`preserveValueImports`؛ فإذا كانا موجودين في ملف `tsconfig.json` الخاص بك فاحذفهما، وسيفعل `svelte-migrate` ذلك نيابةً عنك).

## SvelteKit 2.12: إهمال `$app/stores` [#SvelteKit-2.12:-$app-stores-deprecated]

قدّم SvelteKit 2.12 الـ module المسمّى `$app/state` المبني على [الـ API الخاص بالـ runes في Svelte 5](/docs/svelte/what-are-runes). يوفّر `$app/state` كل ما يوفره `$app/stores`، لكن بمرونة أكبر في مكان استخدامه وطريقته. والأهم أن الكائن `page` صار دقيق التفاصيل (fine-grained)، فتحديث `page.state` مثلًا لن يعمل invalidate لـ `page.data` والعكس بالعكس.

ونتيجةً لذلك أصبح `$app/stores` مهملًا (deprecated) وقد يُحذف في SvelteKit 3. نوصي بأن [ترقّي مشروعك إلى Svelte 5](/docs/svelte/v5-migration-guide) إن لم تكن قد فعلت، ثم تتوقف عن استخدام `$app/stores`. ومعظم البدائل بسيطة إلى حد كبير: استبدل الاستيراد من `$app/stores` بالاستيراد من `$app/state` واحذف بادئات (prefix) `$` من مواضع الاستخدام.

```svelte
<script>
	---import { page } from '$app/stores';---
	+++import { page } from '$app/state';+++
</script>

---{$page.data}---
+++{page.data}+++
```

استخدم `npx sv migrate app-state` للـ migration التلقائي لمعظم استخدامات `$app/stores` داخل الـ components في ملفات `.svelte`.
