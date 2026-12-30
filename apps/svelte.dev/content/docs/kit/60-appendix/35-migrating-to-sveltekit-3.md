---
title: "الـ migration إلى SvelteKit 3"
---

يزيل SvelteKit 3 بعض الميزات القديمة، وينقل الإعدادات من `svelte.config.js` إلى الـ plugin الخاص بـ Vite، ويرفع الحد الأدنى لإصدارات بعض الـ dependencies. ويمكنك إجراء الـ migration تلقائيًا في كثير من هذه التغييرات الكاسرة (breaking change):

```bash
npx sv migrate sveltekit-3
```

نوصي بالترقية إلى أحدث إصدار من 2.x قبل الترقية إلى 3.0، لتستفيد من تحذيرات الإهمال (deprecation) الموجَّهة.

## الـ dependencies المحدّثة [#Updated-dependencies]

يتطلب SvelteKit 3 الحد الأدنى التالي من الإصدارات:

- Node v22.17
- TypeScript v6
- Svelte v5.57.1
- Vite v8.0.12 (أول إصدار من Vite 8 يضم `rolldown` v1 المستقر)
- `@sveltejs/vite-plugin-svelte` v7

حدّث الإصدارات في ملف `package.json` ثم شغّل أمر التثبيت في الـ package manager الذي تستخدمه.

## الإعدادات [#Configuration]

### لم يعد `svelte.config.js` مدعومًا [#svelte.config.js-is-no-longer-supported]

بدلًا من كتابة إعدادات المشروع في `svelte.config.js`، يجب الآن تمريرها إلى الـ plugin المسمّى `sveltekit` في ملف `vite.config.js`. والخيارات التي كانت تحت `config.kit.*` أصبحت الآن خيارات من المستوى الأعلى في الـ plugin، إلى جانب أمور مثل `compilerOptions`:

```js
// @errors: 2307 ignore adapter auto types missing
/// file: vite.config.js
import { defineConfig } from 'vite';
import { sveltekit } from '@sveltejs/kit/vite';
import adapter from '@sveltejs/adapter-auto';

export default defineConfig({
	plugins: [
+++		sveltekit({
			compilerOptions: { experimental: { async: true }},
			adapter: adapter()
		})+++
	]
});
```

انظر [توثيق الإعدادات](@sveltejs-kit-vite) للمزيد من الأمثلة.

### الخيارات المحذوفة [#Removed-options]

الخيارات التالية لم تعد مستخدمة، ويجب حذفها من `vite.config.js`:

- `files.lib` ([التفاصيل](#$lib-is-now-lib))
- لم يعد `experimental.handleRenderingErrors` مطلوبًا ([التفاصيل](#Error-handling-Rendering-errors-are-now-handled))
- لم يعد `experimental.instrumentation` مطلوبًا ([التفاصيل](#Observability))
- أصبح `experimental.tracing` خيارًا مستقلًا من المستوى الأعلى باسم `tracing` ([التفاصيل](#Observability))
- حُذف `vitePlugin` — مرّر خيارات `vite-plugin-svelte` مثل `inspector` إلى الـ plugin مباشرةً
- حُذف `preloadStrategy` — فـ `modulepreload` مدعوم الآن في كل مكان، ولذلك يُستخدم دائمًا
- حُذف `prerender.origin` ويحل محله `paths.origin`
- حُذف `csrf.checkOrigin` ويحل محله `csrf.trustedOrigins`

### الخيارات المضافة [#Added-options]

- يحدد `output.linkHeaderPreload` ما إذا كانت الموارد مثل ملفات `.js` و`.css` سيُعمل لها preload عبر HTTP headers من النوع `Link`، بدلًا من حقن عناصر `<link>` في شيفرة HTML الناتجة. وقد يسبب ذلك مشكلات إذا كبر حجم الـ headers أكثر من اللازم، ولذلك يستخدم SvelteKit 3 عناصر `<link>` افتراضيًا.
- يتيح لك `csrf.trustedOrigins` تحديد أصول (origin) خارجية يُسمح لها بإرسال النماذج (form).
- يحل `paths.origin` محل `prerender.origin`، ويجب أن يعبّر عن الأصل العام لتطبيقك إذا تعذّر استنتاجه بشكل موثوق من الـ headers الخاصة بالطلب (كأن يكون التطبيق خلف reverse proxy). وسيُستخدم في فحوصات CSRF عند إرسال النماذج واستدعاء الـ remote functions. وعند استخدام `adapter-node` تكون له الأولوية على متغير البيئة `ORIGIN`.

### الخيارات المتغيّرة [#Changed-options]

- أصبحت القيمة الافتراضية للخيار `version.pollInterval` ساعة واحدة، أي أن SvelteKit سيفحص دوريًا وجود عمليات نشر جديدة، ويضبط [`updated.current`]($app-state#updated) على `true` عند اكتشافها. أما سابقًا فلم يكن هناك أي polling افتراضيًا.

## `$lib` أصبح `#lib` [#$lib-is-now-lib]

لم يعد SvelteKit يولّد الاسم البديل (alias) المسمّى `$lib` تلقائيًا. وحل محله اسم بديل هو `#lib` تصرّح عنه بنفسك في الحقل [`imports`](https://nodejs.org/api/packages.html#subpath-imports) في ملف `package.json`، مستفيدًا من الـ subpath imports المدمجة في Node (التي يحلّها Vite وTypeScript بصورة أصلية). أضف هذا إلى `package.json`...

```json
/// file: package.json
{
	"imports": {
		"#lib": "./src/lib/index.js",
		"#lib/*": "./src/lib/*"
	}
}
```

...ثم استبدل `$lib` بـ `#lib` في أنحاء مشروعك. لاحظ أنه سيتعين عليك أيضًا إضافة امتدادات الـ modules (مثل `.js` أو `.ts`) إلى هذه الـ imports.

```js
// @errors: 2307 imported module has no types
---import { foo } from '$lib/foo';---
+++import { foo } from '#lib/foo.js';+++
```

## `$app/environment` (تغيّر اسمه) [#$app-environment-(renamed)]

تغيّر اسم الـ module المسمّى `$app/environment` إلى [`$app/env`]($app-env). ويمكنك الآن استيراده داخل الـ service worker، بينما كنت سابقًا تستخدم للوصول إلى `version` الـ module المسمّى [`$service-worker`](<#$service-worker-(removed)>) الذي حُذف الآن.

## `$app/forms`

النماذج (form) التي تستخدم [`enhance`]($app-forms#enhance) وتحدد `action` يشير إلى صفحة أخرى ستنتقل إلى تلك الصفحة عند الإرسال، بدلًا من البقاء في الصفحة الحالية. وبذلك يصبح السلوك المحسَّن أقرب إلى السلوك الأصلي دون enhance.

## `$app/manifest`

يمنحك الـ module الجديد [`$app/manifest`]($app-manifest) وصولًا إلى البيانات الوصفية عن تطبيقك. يمكنك استيراده في أي مكان من تطبيقك، بما في ذلك الـ service workers لأغراض الـ cache دون اتصال، وهو ما كنت تستخدم له سابقًا الـ module المسمّى [`$service-worker`](<#$service-worker-(removed)>) الذي حُذف الآن.

## `$app/navigation`

### تغييرات في الـ shallow routing [#Changes-to-shallow-routing]

بالنسبة إلى [الـ shallow routing](shallow-routing)، أُهمل كل من `pushState/replaceState` لصالح [`goto`]($app-navigation#goto):

```js
const state = {};
import { goto } from '$app/navigation';
// ---cut---
// instead of this...
---pushState('/foo', state);---
---replaceState('/bar', state);---

// ...do this:
+++goto('/foo', { shallow: true, state });+++
+++goto('/bar', { shallow: true, replace: true, state });+++
```

سيؤدي الخيار الجديد `persistState: true` إلى إعادة تطبيق `page.state` بعد إعادة تحميل الصفحة.

أصبح الـ shallow routing يشغّل الـ hooks الخاصة بالتنقّل ([`beforeNavigate`]($app-navigation#beforeNavigate) و[`onNavigate`]($app-navigation#onNavigate) و[`afterNavigate`]($app-navigation#afterNavigate)). ويمكنك استبعادها بفحص الخاصية (property) `shallow` في الكائن (object) الممرَّر إلى هذه الـ hooks.

### أُهملت `invalidateAll` لصالح `refreshAll` [#invalidateAll-is-deprecated-in-favour-of-refreshAll]

أُهملت `invalidateAll` لصالح [`refreshAll`]($app-navigation#refreshAll). والفرق أن `refreshAll` _لا_ تعيد `page.state` إلى كائن (object) فارغ، وهو في الغالب ما تريده عند استخدام [الـ shallow routing](shallow-routing).

وإضافةً إلى ذلك، لم يعد استدعاء `invalidateAll()` أو `invalidate(...)` أثناء تنقّل جارٍ يُلغي ذلك التنقّل.

### تحديث خيارات `goto` [#goto-options-are-updated]

إضافةً إلى الخيار الجديد `shallow` الموضَّح [أعلاه](#$app-navigation-Changes-to-shallow-routing)، تغيّرت عدة خيارات في [`goto`]($app-navigation#goto):

- أصبح `invalidateAll` هو `refreshAll`، ليتوافق مع [التغيير أعلاه](#$app-navigation-invalidateAll-is-deprecated-in-favour-of-refreshAll)
- دُمج `keepFocus: true` و`noScroll: true` في خيار واحد هو `reset: false`
- أصبح `replaceState` هو `replace`

### ترفض `goto` الـ URLs التي لا تطابق أي route [#goto-rejects-for-URLs-that-don't-resolve-to-a-route]

أصبح الـ promise الذي تُرجعه `goto(...)` يفشل عند استدعائها بـ URL لا يطابق أي route داخل التطبيق، كما كان يحدث أصلًا مع الـ URLs الخارجية. وللانتقال إلى URL خارجي استخدم `window.location.href = url`.

### الخاصية `delta` موجودة فقط في تنقّلات `popstate` [#delta-only-exists-for-popstate-navigations]

لم تعد الخاصية `delta` في أحداث (event) التنقّل ([`beforeNavigate`]($app-navigation#beforeNavigate) و[`onNavigate`]($app-navigation#onNavigate) و[`afterNavigate`]($app-navigation#afterNavigate)) موجودة إلا في تنقّلات `popstate` (الرجوع والتقدّم)، وقيمتها `undefined` في كل أنواع التنقّل الأخرى.

### يمكن أن تُرجع `preloadData` نتيجة من النوع `error` [#preloadData-can-return-an-error-result]

أصبحت `preloadData(...)` تُرجع `{ type: 'error', status, error }` عند فشل تحميل الصفحة المستهدفة، بدلًا من إرجاع `{ type: 'loaded' }` مع رمز الحالة (status) 200. كما أصبحت نتيجة `'redirect'` تتضمن `status` الصحيحة. أضف فرعًا للتعامل مع `error` في أي شيفرة تستهلك هذه النتيجة:

```js
import { preloadData } from '$app/navigation';
const url = '/somewhere';
// ---cut---
const result = await preloadData(url);

if (result.type === 'loaded') {
	// ...
+++} else if (result.type === 'error') {
	// do something in case of an error
}+++
```

## `$app/paths`

### حُذفت `base` و`assets` و`resolveRoute` [#base-assets-and-resolveRoute-removed]

حُذفت من [`$app/paths`]($app-paths) الـ exports المهملة `base` و`assets` و`resolveRoute`. استخدم بدلًا منها [`asset`]($app-paths#asset) و[`resolve`]($app-paths#resolve):

```js
let base = '';
let assets = '';
let slug = '';
import { asset, resolve } from '$app/paths';
// ---cut---
// instead of this...
---const pathname = base + resolveRoute('/blog/[slug]', { slug });---
---const file = assets + '/foo.png';---

// ...do this:
+++const pathname = resolve('/blog/[slug]', { slug });+++
+++const file = asset('foo.png');+++
```

كما تغيّر اسما النوعين `Pathname` و`Asset` إلى `Path` و`AssetPath`، وحُذفت الشرطة المائلة `/` من بداية هذين النوعين — فيصبح `asset('/foo.png')` هو `asset('foo.png')`، ولم تعد المسارات الممرَّرة إلى `resolve` تبدأ بـ `/` (مثل `resolve('blog/hello-world')`). والذي يبدأ بـ `/` الآن هو معرّفات الـ routes فقط.

### يمكن للـ service workers الآن استيراد `$app/paths` [#Service-workers-can-now-import-$app-paths]

كنت سابقًا تحتاج إلى استيراد `base` من الـ module المسمّى [`$service-worker`](<#$service-worker-(removed)>) الذي حُذف الآن. أما الآن فيمكنك استخدام [`asset(...)`]($app-paths#asset) و[`resolve(...)`]($app-paths#resolve) من `$app/paths`.

## `$app/service-worker`

يوفّر الـ module الجديد [`$app/service-worker`]($app-service-worker) وصولًا يضمن أمان الأنواع (type safety) إلى بيئة تنفيذ الـ service worker في الملف `src/service-worker/index.ts`، بشرط أن يوجد لديك ملف `src/service-worker/tsconfig.json` يمتد من [`$app/tsconfig/service-worker`](#$app-tsconfig-service-worker).

## `$app/state`

### أصبحت `page.url` للقراءة فقط [#page.url-is-now-readonly]

أصبح نوع `page.url` هو `ReadonlyURL` مع `ReadonlyURLSearchParams`، وبذلك يصبح تعديله — مثل `page.url.searchParams.set(...)` أو الإسناد إلى `page.url.pathname` — خطأً في الأنواع. وإن احتجت إلى URL قابل للتعديل فانسخه أولًا:

```js
const url = +++new URL(page.url.href);+++
url.searchParams.set('q', 'svelte');
```

### يتحدّث `updated` تلقائيًا [#updated-updates-automatically]

تصبح قيمة الخاصية `updated.current` هي `true` عندما يكتشف SvelteKit أن إصدارًا جديدًا من التطبيق قد نُشر. وكان ذلك يحدث سابقًا فقط بعد استدعاء `updated.check()` يدويًا، أو بعد فشل تنقّل. أما في SvelteKit 3 فيحدث بوتيرة أكبر:

- عند أي تنقّل يؤدي إلى جلب بيانات من الخادم
- عند أي استدعاء لـ remote function
- عند ظهور النافذة أو حصولها على التركيز (focus)، مثل العودة من تبويب آخر
- بعد انقضاء فترة الـ polling (التي أصبحت ساعة واحدة افتراضيًا)

لاحظ أنك إن استخدمت ميزة مثل [skew protection](adapter-vercel#Skew-protection) من Vercel، فقد يُعطي الاكتشاف السلبي عند التنقّل وفي الـ remote functions نتائج سلبية خاطئة، لأن الطلب سيعالجه الإصدار السابق من النشر. أما الفحص بالـ polling والفحص المعتمد على الأحداث (event) فسيعملان كالمعتاد، لأنهما يتجاوزان skew protection.

## `$app/stores` (حُذف) [#$app-stores-(removed)]

حُذف الـ module المسمّى `$app/stores` (الذي يصدّر الـ stores المسمّاة `$page` و`$navigating` و`$updated`). استخدم بدلًا منه [`$app/state`]($app-state) الذي يوفّر [حالة (state)](../svelte/$state) دقيقة المستوى (fine-grained) في Svelte 5، واحذف البادئة `$` عند قراءة القيم (أي `page` بدلًا من `$page`):

```svelte
<script>
	import { page } from +++'$app/state'+++;
</script>

<p>current pathname: {page.url.pathname}</p>
```

## `$app/tsconfig`

يجب أن يمتد ملف `tsconfig.json` في مشروعك الآن من `$app/tsconfig` بدلًا من `./.svelte-kit/tsconfig.json`. ويجب أن تحدد فيه أيضًا المصفوفتين `include` و`exclude`، لأن `$app/tsconfig` لا يحددهما:

```json
/// file: tsconfig.json
{
	"extends": "$app/tsconfig",
	"include": ["src", "test", "*"],
	"exclude": ["src/service-worker"]
}
```

يتضمن `$app/tsconfig` بعض الخيارات الأساسية في `compilerOptions` (وهي `isolatedModules` و`verbatimModuleSyntax`)، إلى جانب خيارات أخرى موصى بها بشدة ويمكنك تجاوزها في إعداداتك.

## `$app/tsconfig/service-worker`

يجب أن يكون الـ service worker جزءًا من مشروع TypeScript منفصل، وإلا فستكون الأنواع الخاصة بأمور مثل أحداث `fetch` خاطئة. ولتحقيق ذلك، استبعد الـ service worker من ملف `tsconfig.json` الجذري لمشروعك، وأضف ملف `src/service-worker/tsconfig.json` يمتد من `$app/tsconfig/service-worker`:

```json
/// file: src/service-worker/tsconfig.json
{
	"extends": "$app/tsconfig/service-worker"
}
```

## `$env/...` (مهمل) [#$env-(deprecated)]

أُهملت الـ modules المختلفة `$env/...` لصالح `$app/env/private` و`$app/env/public` — انظر [متغيرات البيئة](environment-variables) للمزيد من التفاصيل.

## `$service-worker` (حُذف) [#$service-worker-(removed)]

حُذف الـ module المسمّى `$service-worker`. استورد `version` من [`$app/env`]($app-env)، و`assets` و`immutable` و`prerendered` من [`$app/manifest`]($app-manifest)، و`resolved` من [`$app/paths`]($app-paths) بدلًا منه.

## `@sveltejs/kit`

### تشير `error` و`isHttpError` و`redirect` و`isRedirect` إلى الأنواع العامة [#error-isHttpError-redirect-and-isRedirect-refer-to-public-types]

أصبحت `error` و`isHttpError` و`redirect` و`isRedirect` تشير إلى الأنواع العامة (public) بدلًا من الأصناف (class) الداخلية. وإن كنت تستورد الصنفين الداخليين `HttpError` و`Redirect` من `@sveltejs/kit/internal`، أو تجري فحوصات `instanceof` عليهما، فاستخدم `isHttpError` و`isRedirect` من `@sveltejs/kit` بدلًا من ذلك.

### أُهملت `json` و`text` [#json-and-text-are-deprecated]

أُهملت الـ helpers المسمّاة `json(...)` و`text(...)` المخصصة لإنشاء الاستجابات. استخدم `Response.json(...)` و`new Response(text)` بدلًا منهما.

### انتقلت `defineParams` إلى `@sveltejs/kit/params` [#defineParams-moved-to-sveltejs-kit-params]

أصبحت الدالة `defineParams`، المستخدمة لإنشاء [param matchers](advanced-routing#Matching)، مع الأنواع المرتبطة بها، في [`@sveltejs/kit/params`](@sveltejs-kit-params).

### انتقلت الأنواع المتعلقة بالبيئة إلى `@sveltejs/kit/env` [#Env-related-types-moved-to-sveltejs-kit-env]

أصبحت أنواع مثل `EnvVarConfig`، المستخدمة مع الـ hook المسمّى [`defineEnvVars`](@sveltejs-kit-env#defineEnvVars)، في `@sveltejs/kit/env`.

### انتقلت الأنواع المتعلقة بالـ hooks إلى `@sveltejs/kit/hooks` [#Hooks-related-types-moved-to-sveltejs-kit-hooks]

أصبحت أنواع مثل `Handle`، الذي يحدد نوع الـ hook المسمّى [`handle`](hooks#handle) لديك، في `@sveltejs/kit/hooks`.

### انتقلت أنواع الـ remote functions إلى `$app/server` [#Remote-function-types-moved-to-$app-server]

أصبحت الأنواع التي تصف الـ remote functions، مثل `RemoteQuery` و`RemoteForm` و`RemoteCommand`، في `$app/server` إلى جانب الدوال (function) نفسها.

## `@sveltejs/kit/hooks`

انتقلت الدالة `defineEnvVars` من `@sveltejs/kit/hooks` إلى `@sveltejs/kit/env`.

## `@sveltejs/kit/node`

أصبحت الـ helpers المسمّاة [`getRequest`](@sveltejs-kit-node#getRequest) و[`setResponse`](@sveltejs-kit-node#setResponse) متزامنة (synchronous) ولم تعد تُرجع promises. احذف `await` من الاستدعاءات في خوادم Node المخصصة أو الـ adapters المخصصة.

## `@sveltejs/kit/node/polyfills` (حُذف) [#sveltejs-kit-node-polyfills-(removed)]

كان الـ module المسمّى `@sveltejs/kit/node/polyfills` (وكذلك الـ shims العامة الخاصة بـ Node في `adapter-node` و`adapter-netlify`) موجّهًا إلى إصدارات Node لم تعد مدعومة. احذف أي عبارة `import '@sveltejs/kit/node/polyfills'` من شيفرة الخادم المخصص لديك.

## الأمان [#Security]

### حلّ `csrf.trustedOrigins` محل `csrf.checkOrigin` [#csrf.checkOrigin-replaced-by-csrf.trustedOrigins]

حُذف الخيار المهمل `csrf.checkOrigin`. وحماية CSRF مفعّلة دائمًا؛ فبدلًا من تعطيلها بـ `checkOrigin: false`، اسمح للمضيفين الموثوقين من أصول مختلفة باستخدام `csrf.trustedOrigins`.

```js
/// file: vite.config.js
import { defineConfig } from 'vite';
import { sveltekit } from '@sveltejs/kit/vite';
// ---cut---
export default defineConfig({
	plugins: [
		sveltekit({
			csrf: {
				---checkOrigin: false---
				+++trustedOrigins: ['https://trusted-site.com']+++
			}
		})
	]
});
```

### تتطلب إرسالات النماذج من أصول مختلفة الـ header المسمّى `Content-Type` [#Cross-origin-form-submissions-require-a-Content-Type-header]

أصبحت الطلبات التي تعدّل البيانات (mutative) من أصول مختلفة وتخلو من الـ header المسمّى `Content-Type` تُرفض باعتبارها CSRF. تأكد من أن إرسالات النماذج (form) من أصول مختلفة تتضمن الـ header المسمّى `Content-Type`، أو أضف الأصل إلى `csrf.trustedOrigins`.

### يتولى Vite الـ CORS للـ assets الثابتة أثناء التطوير [#CORS-for-static-assets-in-development-is-handled-by-Vite]

لم يعد SvelteKit يضيف `access-control-allow-origin: *` إلى كل طلب لـ asset ثابت (static) أثناء التطوير، وصار الـ CORS من مسؤولية الـ middleware المدمج في Vite. فإن كنت تعتمد على الوصول من أصول مختلفة إلى الـ assets الثابتة أثناء التطوير، فاضبط ذلك في إعدادات Vite:

```js
/// file: vite.config.js
import { defineConfig } from 'vite';
// ---cut---
export default defineConfig({
	server: {
+++		cors: { origin: '*' }+++
	}
});
```

## الـ cookies [#Cookies]

### التحديث إلى `cookie` v2 [#Updated-to-cookie-v2]

يستخدم SvelteKit الآن الـ package المسمّى [`cookie`](https://npmx.dev/package/cookie) v2، وهذا يجلب بعض التغييرات:

- لا يمكن أن تحتوي أسماء الـ cookies إلا على محارف ASCII. وتُرفض المحارف غير ASCII (بما فيها محارف Latin-1 Supplement مثل `á`)
- تغيّر اسم النوع `CookieSerializeOptions` إلى `SerializeOptions`
- تغيّر اسم النوع `CookieParseOptions` إلى `ParseOptions`

### المسار الافتراضي هو `'/'` [#Paths-default-to-'-']

عند ضبط cookie دون تحديد `path` صريح (وكان ذلك ممنوعًا سابقًا)، يكون المسار `'/'` افتراضيًا بدلًا من مسار الطلب الحالي، أي أن الـ cookie ينطبق على الموقع كله. وهذا ما يتوقعه معظم المطورين. ويمكنك تمرير `path` صريح عند الحاجة:

```ts
declare const cookies: import('@sveltejs/kit').Cookies;
declare const name: string;
declare const value: string;
// ---cut---
cookies.set(name, value, +++{ path: '/some/path' }+++);
```

## معالجة الأخطاء [#Error-handling]

### يتضمن `App.Error` دائمًا `status` [#App.Error-always-includes-status]

يحتوي أي كائن (object) من النوع `App.Error`، مثل الـ prop المسمّى `error` في الـ component المسمّى `+error.svelte`، على خاصية (property) باسم `status` تعكس حالة HTTP للخطأ الذي تسبب فيه (مثل 404 لخطأ Not Found، أو 500 لخطأ داخلي عام)، إضافةً إلى `message` وأي خصائص تعرّفها في ملف [`app.d.ts`](types#app.d.ts).

### تغيّرت وسائط `error(...)` [#error()-arguments-changed]

كان الوسيط (argument) الثاني في [`error(...)`](@sveltejs-kit#error) سابقًا إما `message` على هيئة سلسلة نصية (string)، أو كائنًا (object) يحتوي على `message` إلى جانب أي خصائص (property) إضافية معرّفة في `app.d.ts` (مثل `code` للتتبّع).

أما الآن فيجب أن يكون الوسيط الثاني دائمًا سلسلة نصية. وإذا كانت هناك خصائص إضافية، فيجب تمريرها وسيطًا ثالثًا.

### حُذف `handleValidationError` [#handleValidationError-is-removed]

تُمرَّر أخطاء التحقّق (validation) الآن إلى [`handleError`](hooks#handleError) مع `kind: 'validation'`. وكائن (object) الخطأ العام `{ status, message }` آمن للإرجاع، بينما تُوفَّر `issues` الخاصة بالتحقّق بشكل منفصل لتسجيلها أو معالجتها بطريقة مخصصة.

### يستقبل `handleError` جميع الأخطاء [#handleError-receives-all-errors]

في SvelteKit 2 لم يكن `handleError` يُستدعى للأخطاء _المتوقعة_، أي التي تُنشأ بالـ helper المسمّى [`error(...)`](@sveltejs-kit#error). أما في SvelteKit 3 فتُمرَّر _كل_ الأخطاء إلى `handleError`. انظر [التوثيق](hooks#handleError) للمزيد من المعلومات.

### يمكن لـ `handleError` التأثير في رمز الحالة [#handleError-can-influence-the-status-code]

إذا أردت التحكم في رمز حالة HTTP المستخدم لعرض الصفحة عند حدوث خطأ، فيمكنك ذلك بإرجاع الخاصية `status` من `handleError` إلى جانب أي خصائص (property) أخرى مطلوبة في `App.Error`.

### أصبحت أخطاء العرض تُعالَج [#Rendering-errors-are-now-handled]

صارت الأخطاء التي تُرمى أثناء العرض تمر دائمًا عبر `handleError`، ثم تُمرَّر إلى أقرب [error boundary](../svelte/svelte-boundary). وتُنشأ الـ error boundaries تلقائيًا لكل واحد من الـ components المسمّاة `+error.svelte` لديك.

إذا كان لديك `handleError` غير متزامن (asynchronous) في الملف `hooks.client.ts`، ففعّل `compilerOptions.experimental.async` ضمن خيارات الـ plugin المسمّى `sveltekit(...)` في إعدادات Vite، ليتمكن SvelteKit من انتظاره (await) أثناء العرض.

### تستخدم استجابات الـ form actions رمز الحالة الممرَّر إلى `fail` [#Form-action-responses-use-the-fail-status-code]

أصبحت استجابات الـ form actions المحسَّنة تستخدم رمز حالة HTTP الممرَّر إلى `fail(...)` بدلًا من إرجاع `200` دائمًا. فإن كنت تفحص رموز الحالة في إرسالات النماذج (form) المحسَّنة (مثلًا داخل الـ callback الخاص بـ `enhance` أو في الاختبارات)، فستعكس الآن القيمة الممرَّرة إلى `fail`.

### تُطبَّق الـ source maps [#Sourcemaps-are-applied]

تُولَّد الـ source maps افتراضيًا، وتُطبَّق على تتبّع المكدّس (stack trace) عند حدوث الأخطاء. ولكي يعمل ذلك في الإنتاج (وليس في `vite preview` فقط)، يجب أن تتجنب الـ adapters أي تغييرات هدّامة (مثل إعادة عمل bundling دون توليد source maps إضافية صحيحة). وهذا العمل لا يزال جاريًا في الـ adapters الرسمية.

## الـ params [#Params]

لم تعد [param matchers](advanced-routing#Matching) ملفات داخل المجلد `src/params`. صرّح عن كل الـ matchers في ملف واحد هو `src/params.ts` (أو `src/params.js`) باستخدام الـ helper المسمّى `defineParams`. ويمكن أن يكون الـ matcher دالة (function) تُرجع قيمة بعد تحليلها (أو `undefined` إذا لم يطابق الـ param)، أو [Standard Schema](https://standardschema.dev).

```js
/// file: src/params.js
import { defineParams } from '@sveltejs/kit/params';
import * as v from 'valibot';

export const params = defineParams({
	// schema variant
	integer: v.pipe(v.string(), v.toNumber()),

	// function variant
	fruit: (param) => {
		if (param === 'apple' || param === 'orange') {
			return param;
		}
	}
});
```

## المراقبة [#Observability]

يعمل [الـ instrumentation](observability) على جانب الخادم تلقائيًا إذا وُجد الملف `src/instrumentation.server.js`.

ولتفعيل الـ tracing عبر [OpenTelemetry](https://opentelemetry.io/) صراحةً، أضف الإعداد `tracing.server`:

```js
import { defineConfig } from 'vite';
import { sveltekit } from '@sveltejs/kit/vite';
/// file: vite.config.js
// ---cut---
export default defineConfig({
	plugins: [
		sveltekit({
			+++tracing: { server: true }+++
		})
	]
});
```

## الـ adapters [#Adapters]

تتطلب جميع الـ adapters الرسمية SvelteKit 3، إضافةً إلى التغييرات الخاصة بكل adapter:

### `adapter-cloudflare`

لم تعد الـ APIs الخاصة بـ Cloudflare متاحة في `platform`. وبدلًا من ذلك ستجدها في أماكنها المتوقعة في Cloudflare worker:

- يجب استيراد `env` و`ctx.waitUntil` وغيرها من خصائص `ctx` من `cloudflare:workers`:
```js
// @filename: ambient.d.ts
declare module 'cloudflare:workers' {
	export const env: { KV: { get(): Promise<unknown> } };
	export function waitUntil(promise: Promise<any>): void;
}
// ---cut---
import { env, waitUntil } from 'cloudflare:workers';

const value = await env.KV.get('key');
```
- أصبحت `cf` خاصية (property) في الكائن (object) `Request`:
```js
/// file: src/routes/cf/+server.js
// @filename: ambient.d.ts
interface Request {
  cf: import('@cloudflare/workers-types').IncomingRequestCfProperties;
}
// @filename: index.js
// @errors: 7031
// ---cut---
export async function GET({ request }) {
	const { country } = request.cf;
}
```
- أصبحت `caches` متغيرًا عامًا (global variable):
```js
/// file: src/routes/cache/+server.js
let request = new Request('');
// ---cut---
const myCache = await caches.open('foo');
await myCache.match(request);
```

- لإتاحة هذه الأنواع في تطبيقك، ثبّت [`wrangler`](https://www.npmjs.com/package/wrangler) وشغّل [`wrangler types`](https://developers.cloudflare.com/workers/languages/typescript/).

- أصبح الحد الأدنى لـ `wrangler` هو `^4.67.0`
- رُقّيت `@cloudflare/workers-types`

### `adapter-node`

- يجري الـ bundling الآن باستخدام `rolldown`
- تُقدَّم الـ assets الثابتة (static) من قائمة تُسجَّل وقت البناء (build time)؛ فالملفات التي تُضاف إلى مجلد المخرجات بعد ذلك لا تُقدَّم، والملفات المستبدلة تحتفظ بحجمها القديم وقيمة `ETag` القديمة — استخدم متغيرات البيئة للإعدادات وقت التشغيل (runtime)
- أصبحت قيم `ETag` للـ assets الثابتة هي hashes للمحتوى، ولم يعد `Last-Modified` يُرسل
- لا تُقدَّم الـ assets الثابتة إلا لطلبات `GET` و`HEAD`؛ أما طرق HTTP الأخرى (HTTP method) فتنتج استجابة 405

### `adapter-netlify`

- أصبح الناتج يتوافق مع [Netlify Frameworks API](https://docs.netlify.com/build/frameworks/frameworks-api/) المستقر
- يتطلب النشر أو المعاينة بواسطة Netlify CLI الإصدار `v17.31.0` أو أحدث (`npm i -g netlify-cli@latest`)
- هدف بناء الـ edge function هو `es2022`
- أصبح مجلد النشر (publish) خيارًا في الـ adapter بدلًا من قراءته من الملف `netlify.toml`

### `adapter-vercel`

- لم تعد بيئة تشغيل `edge` مدعومة

### تغييرات الـ API الخاصة بالـ adapters [#Adapter-API-changes]

هناك تغييرات إضافية لمن يكتبون الـ adapters:

- يمكن للـ adapters توسيع إعدادات Vite بإضافة plugins
- لم تعد `builder.config.kit` موجودة — أصبحت الإعدادات في المستوى الأعلى
- حُذفت `builder.createEntries` — استخدم `builder.writeClient` و`builder.writeServer` و`builder.writePrerendered` مباشرةً
- تُرجع `builder.compress` قائمة بالملفات المضغوطة
- أُهملت `builder.mkdirp` و`builder.rimraf` لصالح دوال `node:fs`
- حُذفت `builder.generateManifest` — استخدم `builder.generateServerInstance` بدلًا منها، واستخدم `builder.manifest` للوصول إلى الـ manifest
- أُهمل الصنف `Server` المصدَّر من مخرجات الخادم — استخدم الكائن `server` الذي تكتبه `builder.generateServerInstance`

#### الـ instrumentation على الخادم [#Server-instrumentation]

يجب على الـ adapters التي تستخدم `builder.instrument` أن تولّد الآن module لضبط البيئة (environment initializer) قبل أي خطوة bundling، وأن تضمّن الـ module المُرجَع كـ entrypoint في تلك الخطوة، وأن تمرّر مساره النهائي إلى `builder.instrument`:

```js
// @filename: ambient.d.ts
import { Builder } from '@sveltejs/kit';

declare global {
	const builder: Builder;
	const temporary_directory: string;
	const entrypoint: string;
	const instrumentation: string;
}

export {};

// @filename: index.js
// ---cut---
const initializer = builder.createInstrumentationInitializer({ outputDirectory: temporary_directory });

// Include `initializer` in any bundling or file tracing here

builder.instrument({
	entrypoint,
	instrumentation,
	initializer
});
```

أما بيئات التشغيل (runtime) التي لا تتيح متغيرات البيئة عبر `process.env`، فمرّر محتوى module يكون تصديره الافتراضي هو بيئة المنصة:

```js
// @filename: ambient.d.ts
import { Builder } from '@sveltejs/kit';

declare global {
	const builder: Builder;
	const temporary_directory: string;
}

export {};

// @filename: index.js
// ---cut---
const initializer = builder.createInstrumentationInitializer({
	outputDirectory: temporary_directory,
	environment: `import { env } from 'cloudflare:workers';\nexport default env;`
});
```

## الاستجابات [#Responses]

### لا تُرجع استجابات 204 أي محتوى [#204-responses-return-no-content]

أصبح إرجاع استجابة `204` (أو أي استجابة `2xx` فارغة) من معالج `+server.js` ينتج استجابة بلا جسم (body)، وفق مواصفة HTTP، بدلًا من غلاف (envelope) خاص بـ SvelteKit. ويجب أن تتعامل الشيفرة التي كانت تستهلك جسم هذه الاستجابات مع الجسم الفارغ.

### تُرجع `resolve` دائمًا `Promise` [#resolve-always-returns-a-Promise]

أصبح نوع الدالة `resolve` الممرَّرة إلى [`handle`](hooks#handle) هو دائمًا `Promise<Response>` بدلًا من `MaybePromise<Response>`.

## الـ modules الخاصة بالخادم [#Server-only-modules]

### الملفات [#Files]

أصبحت الـ modules الخاصة بالخادم تُحدَّد باسم ملف يحتوي على مقطع `server`، بدلًا من وجود `.server.` في وسط الاسم — أي أن `stuff.server.ts` و`stuff.server.test.ts` و`server.ts` كلها تُعامَل على أنها modules خاصة بالخادم، بينما لم يكن `server.ts` كذلك سابقًا.

### المجلدات [#Directories]

كان أي module داخل `src/lib/server` يُعامَل سابقًا على أنه خاص بالخادم. أما الآن فتنطبق هذه المعاملة على _أي_ مجلد باسم `server` في المشروع، باستثناء `src/routes` ومجلد `static`.

## الـ remote functions [#Remote-functions]

لا تزال الـ remote functions تجريبية (experimental) — فعّلها صراحةً بالخيار `experimental.remoteFunctions` إلى جانب `compilerOptions.experimental.async`:

```js
/// file: vite.config.js
import { defineConfig } from 'vite';
import { sveltekit } from '@sveltejs/kit/vite';
// ---cut---
export default defineConfig({
	plugins: [
		sveltekit({
			compilerOptions: {
				experimental: {
					+++async: true+++
				}
			},
			experimental: {
				+++remoteFunctions: true+++
			}
		})
	]
});
```

### أسماء ملفات الـ remote modules [#Remote-module-filenames]

كما في الـ modules الخاصة بالخادم، يحدد وجود مقطع `remote` في اسم الملف أنه remote module — فـ `stuff.remote.ts` و`stuff.remote.test.ts` و`remote.ts` كلها remote modules.

وإذا لم يكن `experimental.remoteFunctions` مفعّلًا، فسيؤدي وجود هذه الملفات إلى خطأ.

### لا يمكن الوصول إلى `event.url` و`event.params` و`event.route` داخل الـ queries [#event.url-event.params-and-event.route-cannot-be-accessed-inside-queries]

يؤدي الوصول إلى `event.url` أو `event.params` أو `event.route` داخل دالة `query` من النوع remote إلى رمي خطأ. فهذه الخصائص (property) لا معنى لها في سياق الـ remote function (التي يمكن استدعاؤها من أي مكان). مرّر القيم التي تحتاجها صراحةً وسائط (argument) إلى الدالة (function).

### نوع الأخطاء هو `App.Error | undefined` [#Errors-are-typed-as-App.Error-undefined]

أصبح نوع الخاصية `error` في موارد الـ remote functions — الـ queries والـ live queries والنماذج (form) ودوال (function) الـ prerender — هو `App.Error | undefined` بدلًا من `any`، لأن الخطأ يمر دائمًا عبر `handleError` ويُحوَّل.

### تتطلب إرسالات النماذج استخدام `field.as(...)` [#Form-submissions-require-field.as()]

يجب أن يستخدم عنصر التحكم في النموذج سمات (attribute) من حقل مرتبط بكائن `form` الحالي:

```svelte
<input {...myform.fields.message.as('text')}>
```

وتحديد الاسم يدويًا (`<input name="message">`) سيؤدي إلى رفض الإرسال.

## متفرقات [#Miscellaneous]

### الروابط إلى الصفحة الحالية تُحدث refresh [#Links-to-the-current-page-cause-a-refresh]

إذا نقر المستخدم رابطًا يشير إلى الموقع الحالي، فسينفّذ SvelteKit الدالة `refreshAll()` بدلًا من عدم فعل شيء.

### تستخدم `data-sveltekit-*` القيمة `false` بدلًا من `'off'` [#data-sveltekit-uses-false-instead-of-'off']

حُذفت القيمة `'off'` من سمات (attribute) الروابط `data-sveltekit-*` لصالح `false`.

```svelte
---<a href="..." data-sveltekit-preload-data="off">---
+++<a href="..." data-sveltekit-preload-data="false">+++
```

### يجب تفعيل إعادة التوجيه الخارجية صراحةً [#External-redirects-must-be-opted-into]

لإجراء [`redirect`](@sveltejs-kit#redirect) إلى URL خارجي يجب الآن تمرير الخيار `external` — إما `true` للسماح بأي URL خارجي (عدا الـ URLs من النوع `javascript:` التي تبقى محظورة)، أو مصفوفة (array) بالأصول المسموح بها (والتي _يمكن_ أن تتضمن URLs من النوع `javascript:`).

```js
import { redirect } from '@sveltejs/kit';
// ---cut---
redirect(307, 'https://example.com', +++{ external: true }+++);
```

### للـ `config` العام الأولوية على `config` الخادم [#Universal-config-takes-precedence-over-server-config]

أصبح الـ `config` الخاص بالـ route المصدَّر من `+page.js` أو `+layout.js` (العامين) له الأولوية على الـ `config` المصدَّر من `+page.server.js` أو `+layout.server.js` المقابل، بما يتوافق مع طريقة حل بقية خيارات الصفحة. وإذا صدّرت `config` من الاثنين، فانقل التصدير المعتمد إلى الملف العام، أو ادمجهما.

### تسجيلات الـ service worker تستخدم `type: 'module'` [#Service-worker-registrations-use-type:-'module']

أصبحت الـ service workers من نوع module مدعومة على نطاق واسع. ولذلك سيعمل SvelteKit bundle للـ service worker الخاص بك ويسجّله على أنه module بدلًا من script.
