---
title: @sveltejs/kit/vite
---

## sveltekit

هذا هو الـ plugin الخاص بـ SvelteKit في Vite، ويجب إضافته إلى ملف `vite.config.js` مع إعدادات مشروعك:

```js
// @errors: 7031
/// file: vite.config.js
import adapter from '@sveltejs/adapter-auto';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		sveltekit({
			adapter: adapter(),
			compilerOptions: {
				experimental: {
					async: true
				}
			},
			experimental: {
				remoteFunctions: true
			}
		})
	]
});
```

إلى جانب SvelteKit نفسه، تستخدم أدوات أخرى تتكامل مع Svelte، مثل إضافات المحررات، خيارات هذا الـ plugin.

أي خيارات لا تخص SvelteKit تُمرَّر كما هي إلى [`vite-plugin-svelte`](https://github.com/sveltejs/vite-plugin-svelte/blob/main/docs/config.md)، لذلك يمكنك هنا أيضًا ضبط خيارات مثل `inspector`. ويُشارَك الكائن `experimental` بين الاثنين: يقرأ SvelteKit الخيارات الخاصة به ويمرّر الباقي.

> [!LEGACY]
> قبل SvelteKit 3 كانت الإعدادات توضع في ملف `svelte.config.js`، وهذا لم يعد مدعومًا. أُضيفت إمكانية ضبط SvelteKit عبر `vite.config.js` في الإصدار 2.62.

<div class="ts-block">

```dts
function sveltekit(config?: Config): Promise<Plugin[]>;
```

</div>



## Config

امتداد لـ [خيارات `vite-plugin-svelte`](https://github.com/sveltejs/vite-plugin-svelte/blob/main/docs/config.md#svelte-options).

## adapter

<div class="ts-block-property-bullets">

- <span class="tag">افتراضي</span> `undefined`

</div>

يُشغَّل الـ [adapter](/docs/kit/adapters) الخاص بك عند تنفيذ `vite build`، وهو يحدد كيفية تحويل ناتج البناء ليناسب المنصات المختلفة.

<div class="ts-block-property-children">



</div>

## alias

<div class="ts-block-property-bullets">

- <span class="tag deprecated">مهمل</span> 
- <span class="tag">افتراضي</span> `{}`

</div>

كائن (object) يضم صفرًا أو أكثر من الأسماء البديلة (alias) التي تُستخدم لاستبدال القيم في عبارات `import`. تُمرَّر هذه الأسماء تلقائيًا إلى Vite وTypeScript.

هذا الخيار مهمل. استخدم بدلًا منه [subpath imports](/docs/kit/$lib).

> [!NOTE] ستحتاج إلى تشغيل `npm run dev` ليولّد SvelteKit تلقائيًا إعدادات الأسماء البديلة المطلوبة في `jsconfig.json` أو `tsconfig.json`.

<div class="ts-block-property-children">



</div>

## appDir

<div class="ts-block-property-bullets">

- <span class="tag">افتراضي</span> `"_app"`

</div>

المجلد الذي يحتفظ فيه SvelteKit بملفاته، ومنها الـ assets الثابتة (static)، مثل JS وCSS، والـ routes المستخدمة داخليًا.

إذا حُدّد `paths.assets` فسيكون هناك مجلدا تطبيق: `${paths.assets}/${appDir}` و`${paths.base}/${appDir}`.

<div class="ts-block-property-children">



</div>

## csp

<div class="ts-block-property-bullets">



</div>

إعدادات [Content Security Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Content-Security-Policy). تحمي CSP مستخدميك من هجمات البرمجة النصية عبر المواقع (XSS) بتقييد الأماكن التي يمكن تحميل الموارد منها. فمثلًا، إعدادات كهذه...

```js
// @errors: 7031
/// file: vite.config.js
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		sveltekit({
			csp: {
				directives: {
					'script-src': ['self']
				},
				// must be specified with either the `report-uri` or `report-to` directives, or both
				reportOnly: {
					'script-src': ['self'],
					'report-uri': ['/']
				}
			}
		})
	]
});
```

...تمنع تحميل السكربتات من المواقع الخارجية. ويضيف SvelteKit إلى التوجيهات (directive) التي حددتها قيم nonce أو hashes (بحسب `mode`) لكل الأنماط والسكربتات المضمّنة (inline) التي يولّدها.

لإضافة nonce إلى السكربتات والروابط التي تكتبها بنفسك في `src/app.html`، استخدم العنصر النائب (placeholder) `%sveltekit.nonce%`، مثل `<script nonce="%sveltekit.nonce%">`.

عند عمل prerender للصفحات، يُضاف header الـ CSP عبر الوسم `<meta http-equiv>` (لاحظ أن التوجيهات `frame-ancestors` و`report-uri` و`sandbox` تُتجاهل في هذه الحالة).

> [!NOTE] عندما تكون قيمة `mode` هي `'auto'`، يستخدم SvelteKit قيم nonce للصفحات التي تُعرض ديناميكيًا، وقيم hashes للصفحات التي عُمل لها prerender. أما استخدام nonce مع الصفحات التي عُمل لها prerender فغير آمن، ولذلك هو ممنوع.

إذا لم يكفِ هذا المستوى من الإعدادات وكانت لديك متطلبات ديناميكية أكثر، فيمكنك استخدام [الـ hook المسمّى `handle`](/docs/kit/hooks#handle) لبناء CSP خاص بك.

<div class="ts-block-property-children">

<div class="ts-block-property">

```ts
// @noErrors
mode?: 'hash' | 'nonce' | 'auto';
```

<div class="ts-block-property-details">

يحدد ما إذا كان سيُستخدم hashes أو nonces لتقييد العناصر `<script>` و`<style>`. القيمة `'auto'` تستخدم hashes للصفحات التي عُمل لها prerender، وnonces للصفحات التي تُعرض ديناميكيًا.

</div>
</div>
<div class="ts-block-property">

```ts
// @noErrors
directives?: CspDirectives;
```

<div class="ts-block-property-details">

التوجيهات التي ستُضاف إلى headers الـ `Content-Security-Policy`.

</div>
</div>
<div class="ts-block-property">

```ts
// @noErrors
reportOnly?: CspDirectives;
```

<div class="ts-block-property-details">

التوجيهات التي ستُضاف إلى headers الـ `Content-Security-Policy-Report-Only`.

</div>
</div>

</div>

## csrf

<div class="ts-block-property-bullets">



</div>

حماية من هجمات [تزوير الطلبات عبر المواقع (CSRF)](https://owasp.org/www-community/attacks/csrf).

<div class="ts-block-property-children">

<div class="ts-block-property">

```ts
// @noErrors
checkOrigin?: boolean;
```

<div class="ts-block-property-details">

<div class="ts-block-property-bullets">

- <span class="tag">افتراضي</span> `true`
- <span class="tag deprecated">مهمل</span> يُزال في الإصدار 3.0. استخدم `trustedOrigins: ['*']` بدلًا منه

</div>

يحدد ما إذا كان سيُفحص الـ header الوارد المسمّى `origin` في طلبات إرسال النماذج (form) من نوع `POST` أو `PUT` أو `PATCH` أو `DELETE` للتحقق من أنه يطابق أصل (origin) الخادم.

للسماح للناس بإرسال طلبات `POST` أو `PUT` أو `PATCH` أو `DELETE` بنوع محتوى `Content-Type` هو `application/x-www-form-urlencoded` أو `multipart/form-data` أو `text/plain` إلى تطبيقك من أصول أخرى، عليك تعطيل هذا الخيار. كن حذرًا!

</div>
</div>
<div class="ts-block-property">

```ts
// @noErrors
trustedOrigins?: string[];
```

<div class="ts-block-property-details">

<div class="ts-block-property-bullets">

- <span class="tag">افتراضي</span> `[]`

</div>

مصفوفة (array) بالأصول المسموح لها بإرسال نماذج من أصول مختلفة (cross-origin) إلى تطبيقك.

يجب أن يكون كل أصل كاملًا ويتضمن البروتوكول (مثل `https://payment-gateway.com`).
هذا مفيد للسماح لخدمات خارجية موثوقة، مثل بوابات الدفع أو مزودي المصادقة، بإرسال النماذج إلى تطبيقك.

إذا احتوت المصفوفة على `'*'` فستُعدّ كل الأصول موثوقة. ولا يُنصح بهذا عمومًا!

> [!NOTE] لا تضف إلا أصولًا تثق بها تمامًا، لأن هذا يتجاوز حماية CSRF لتلك الأصول.

لا تُطبَّق فحوص CSRF إلا في الإنتاج، لا في التطوير المحلي.

</div>
</div>

</div>

## embedded

<div class="ts-block-property-bullets">

- <span class="tag">افتراضي</span> `false`

</div>

يحدد ما إذا كان التطبيق مضمّنًا داخل تطبيق أكبر. إذا كانت القيمة `true`، فسيضيف SvelteKit مستمعي الأحداث (event listener) الخاصة بالتنقّل وغيره إلى أب (parent) العنصر `%sveltekit.body%` بدلًا من `window`، وسيمرّر `params` من الخادم بدلًا من استنتاجها من `location.pathname`.
لاحظ أن تضمين عدة تطبيقات SvelteKit في الصفحة نفسها واستخدام ميزات SvelteKit الخاصة بالعميل داخلها غير مدعوم عمومًا (فأشياء مثل الإضافة إلى حالة السجل تفترض وجود نسخة واحدة).

<div class="ts-block-property-children">



</div>

## env

<div class="ts-block-property-bullets">



</div>

إعدادات متغيرات البيئة

<div class="ts-block-property-children">

<div class="ts-block-property">

```ts
// @noErrors
dir?: string;
```

<div class="ts-block-property-details">

<div class="ts-block-property-bullets">

- <span class="tag">افتراضي</span> `"."`

</div>

المجلد الذي يُبحث فيه عن ملفات `.env`.

</div>
</div>

</div>

## experimental

<div class="ts-block-property-bullets">



</div>

ميزات تجريبية. احذر، فقد تواجه مفاجآت. هذه الميزات لا تخضع للإصدارات الدلالية (semantic versioning)، لذا قد تحدث تغييرات كاسرة (breaking change) أو إزالة في أي إصدار.

<div class="ts-block-property-children">

<div class="ts-block-property">

```ts
// @noErrors
remoteFunctions?: boolean;
```

<div class="ts-block-property-details">

<div class="ts-block-property-bullets">

- <span class="tag">افتراضي</span> `false`

</div>

يحدد ما إذا كانت ميزة الـ remote functions التجريبية مفعّلة. هذه الميزة غير مستقرة بعد وقد تتغير أو تُزال في أي وقت.

</div>
</div>
<div class="ts-block-property">

```ts
// @noErrors
forkPreloads?: boolean;
```

<div class="ts-block-property-details">

<div class="ts-block-property-bullets">

- <span class="tag">افتراضي</span> `false`

</div>

يحدد ما إذا كانت ميزة الـ preloading عبر fork التجريبية مفعّلة، وهي تستخدم الـ fork API الخاص بـ Svelte.

</div>
</div>

</div>

## files

<div class="ts-block-property-bullets">

- <span class="tag deprecated">مهمل</span> هذه الميزة ما زالت مدعومة، لكن يُنصح عمومًا باستخدام [monorepos](https://levelup.video/tutorials/monorepos-with-pnpm) بدلًا منها

</div>

أماكن وجود الملفات المختلفة داخل مشروعك.

<div class="ts-block-property-children">

<div class="ts-block-property">

```ts
// @noErrors
src?: string;
```

<div class="ts-block-property-details">

<div class="ts-block-property-bullets">

- <span class="tag deprecated">مهمل</span> هذه الميزة ما زالت مدعومة، لكن يُنصح عمومًا باستخدام [monorepos](https://levelup.video/tutorials/monorepos-with-pnpm) بدلًا منها
- <span class="tag">افتراضي</span> `"src"`
- <span class="tag since">متاح منذ الإصدار</span> 2.28

</div>

مكان الشيفرة المصدرية.

</div>
</div>
<div class="ts-block-property">

```ts
// @noErrors
assets?: string;
```

<div class="ts-block-property-details">

<div class="ts-block-property-bullets">

- <span class="tag deprecated">مهمل</span> هذه الميزة ما زالت مدعومة، لكن يُنصح عمومًا باستخدام [monorepos](https://levelup.video/tutorials/monorepos-with-pnpm) بدلًا منها
- <span class="tag">افتراضي</span> `"static"`

</div>

مكان لوضع الملفات الثابتة التي يجب أن تبقى عناوين URL الخاصة بها ثابتة وألا تخضع لأي معالجة، مثل `favicon.ico` أو `manifest.json`.

</div>
</div>
<div class="ts-block-property">

```ts
// @noErrors
hooks?: {/*…*/};
```

<div class="ts-block-property-details">

<div class="ts-block-property-children"><div class="ts-block-property">

```ts
// @noErrors
client?: string;
```

<div class="ts-block-property-details">

<div class="ts-block-property-bullets">

- <span class="tag deprecated">مهمل</span> هذه الميزة ما زالت مدعومة، لكن يُنصح عمومًا باستخدام [monorepos](https://levelup.video/tutorials/monorepos-with-pnpm) بدلًا منها
- <span class="tag">افتراضي</span> `"src/hooks.client"`

</div>

مكان الـ [hooks](/docs/kit/hooks) الخاصة بالعميل.

</div>
</div>
<div class="ts-block-property">

```ts
// @noErrors
server?: string;
```

<div class="ts-block-property-details">

<div class="ts-block-property-bullets">

- <span class="tag deprecated">مهمل</span> هذه الميزة ما زالت مدعومة، لكن يُنصح عمومًا باستخدام [monorepos](https://levelup.video/tutorials/monorepos-with-pnpm) بدلًا منها
- <span class="tag">افتراضي</span> `"src/hooks.server"`

</div>

مكان الـ [hooks](/docs/kit/hooks) الخاصة بالخادم.

</div>
</div>
<div class="ts-block-property">

```ts
// @noErrors
universal?: string;
```

<div class="ts-block-property-details">

<div class="ts-block-property-bullets">

- <span class="tag deprecated">مهمل</span> هذه الميزة ما زالت مدعومة، لكن يُنصح عمومًا باستخدام [monorepos](https://levelup.video/tutorials/monorepos-with-pnpm) بدلًا منها
- <span class="tag">افتراضي</span> `"src/hooks"`
- <span class="tag since">متاح منذ الإصدار</span> 2.3.0

</div>

مكان الـ [hooks](/docs/kit/hooks) العامة (universal).

</div>
</div></div>

</div>
</div>
<div class="ts-block-property">

```ts
// @noErrors
params?: string;
```

<div class="ts-block-property-details">

<div class="ts-block-property-bullets">

- <span class="tag deprecated">مهمل</span> هذه الميزة ما زالت مدعومة، لكن يُنصح عمومًا باستخدام [monorepos](https://levelup.video/tutorials/monorepos-with-pnpm) بدلًا منها
- <span class="tag">افتراضي</span> `"src/params"`

</div>

مجلد يحتوي على [الـ matchers الخاصة بالـ params](/docs/kit/advanced-routing#Matching).

</div>
</div>
<div class="ts-block-property">

```ts
// @noErrors
routes?: string;
```

<div class="ts-block-property-details">

<div class="ts-block-property-bullets">

- <span class="tag deprecated">مهمل</span> هذه الميزة ما زالت مدعومة، لكن يُنصح عمومًا باستخدام [monorepos](https://levelup.video/tutorials/monorepos-with-pnpm) بدلًا منها
- <span class="tag">افتراضي</span> `"src/routes"`

</div>

الملفات التي تحدد بنية تطبيقك (انظر [الـ routing](/docs/kit/routing)).

</div>
</div>
<div class="ts-block-property">

```ts
// @noErrors
serviceWorker?: string;
```

<div class="ts-block-property-details">

<div class="ts-block-property-bullets">

- <span class="tag deprecated">مهمل</span> هذه الميزة ما زالت مدعومة، لكن يُنصح عمومًا باستخدام [monorepos](https://levelup.video/tutorials/monorepos-with-pnpm) بدلًا منها
- <span class="tag">افتراضي</span> `"src/service-worker"`

</div>

مكان نقطة دخول الـ service worker الخاص بك (انظر [الـ service workers](/docs/kit/service-workers)).

</div>
</div>
<div class="ts-block-property">

```ts
// @noErrors
appTemplate?: string;
```

<div class="ts-block-property-details">

<div class="ts-block-property-bullets">

- <span class="tag deprecated">مهمل</span> هذه الميزة ما زالت مدعومة، لكن يُنصح عمومًا باستخدام [monorepos](https://levelup.video/tutorials/monorepos-with-pnpm) بدلًا منها
- <span class="tag">افتراضي</span> `"src/app.html"`

</div>

مكان الـ template الخاص باستجابات HTML.

</div>
</div>
<div class="ts-block-property">

```ts
// @noErrors
errorTemplate?: string;
```

<div class="ts-block-property-details">

<div class="ts-block-property-bullets">

- <span class="tag deprecated">مهمل</span> هذه الميزة ما زالت مدعومة، لكن يُنصح عمومًا باستخدام [monorepos](https://levelup.video/tutorials/monorepos-with-pnpm) بدلًا منها
- <span class="tag">افتراضي</span> `"src/error.html"`

</div>

مكان الـ template الخاص باستجابات الأخطاء الاحتياطية.

</div>
</div>

</div>

## inlineStyleThreshold

<div class="ts-block-property-bullets">

- <span class="tag">افتراضي</span> `0`

</div>

يضمّن الـ CSS داخل كتلة `<style>` في رأس ملف HTML. هذا الخيار رقم يحدد الحد الأقصى لطول ملف CSS يُضمَّن، مقاسًا بعدد code units في UTF-16 كما تحدده الخاصية (property) [String.length](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/length). وتُدمج كل ملفات CSS التي تحتاجها الصفحة والأصغر من هذه القيمة وتُضمَّن في كتلة `<style>`.

> [!NOTE] يقلل هذا عدد الطلبات الأولية وقد يحسّن درجة [First Contentful Paint](https://web.dev/first-contentful-paint)، لكنه يولّد ملف HTML أكبر ويضعف فاعلية الـ cache في المتصفح. فاستخدمه بحكمة.

<div class="ts-block-property-children">



</div>

## moduleExtensions

<div class="ts-block-property-bullets">

- <span class="tag">افتراضي</span> `[".js", ".ts"]`

</div>

مصفوفة (array) بامتدادات الملفات التي يعاملها SvelteKit على أنها modules. أما الملفات التي لا يطابق امتدادها `config.extensions` ولا `config.moduleExtensions` فتُتجاهل.

<div class="ts-block-property-children">



</div>

## outDir

<div class="ts-block-property-bullets">

- <span class="tag">افتراضي</span> `".svelte-kit"`

</div>

المجلد الذي يكتب فيه SvelteKit ملفاته أثناء `dev` و`build`. يجب أن تستثني هذا المجلد من التحكم في الإصدارات (version control).

<div class="ts-block-property-children">



</div>

## output

<div class="ts-block-property-bullets">



</div>

خيارات تتعلق بصيغة ناتج البناء

<div class="ts-block-property-children">

<div class="ts-block-property">

```ts
// @noErrors
linkHeaderPreload?: boolean;
```

<div class="ts-block-property-details">

<div class="ts-block-property-bullets">

- <span class="tag">افتراضي</span> `false`
- <span class="tag since">متاح منذ الإصدار</span> 3.0.0

</div>

يحدد ما إذا كان سيُستخدم [الـ header المسمّى `Link` في HTTP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Link) لعمل preload للـ assets بدلًا من [عنصر (element) HTML المسمّى `<link>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/link)، وذلك للصفحات التي لا يُعمل لها prerender.

لاحظ أن بعض خوادم الويب، مثل Nginx وApache، لها حد افتراضي لحجم الـ header قد يسهل تجاوزه.
وإن كنت تستخدم أحد هذه الخوادم، فقد تفضّل إبقاء القيمة `false` أو ضبط حد أعلى.

</div>
</div>
<div class="ts-block-property">

```ts
// @noErrors
preloadStrategy?: 'modulepreload' | 'preload-js' | 'preload-mjs';
```

<div class="ts-block-property-details">

<div class="ts-block-property-bullets">

- <span class="tag">افتراضي</span> `"modulepreload"`
- <span class="tag since">متاح منذ الإصدار</span> 1.8.4
- <span class="tag deprecated">مهمل</span> يُزال في الإصدار 3.0

</div>

يعمل SvelteKit preload للـ modules المكتوبة بـ JavaScript والتي تحتاجها الصفحة الأولى، لتجنب الـ waterfalls في عمليات الـ import، فيبدأ التطبيق بسرعة أكبر. هناك ثلاث استراتيجيات لكل منها مقايضات (trade-off) مختلفة:
- `modulepreload` - تستخدم `<link rel="modulepreload">`. تعطي أفضل النتائج في المتصفحات المبنية على Chromium وفي Firefox 115+ وSafari 17+، وتُتجاهل في المتصفحات الأقدم.
- `preload-js` - تستخدم `<link rel="preload">`. تمنع الـ waterfalls في Chromium وSafari، لكن Chromium سيحلّل كل module مرتين (مرة كسكربت ومرة كـ module)، وفي Firefox تُطلب الـ modules مرتين. هذا إعداد جيد إن أردت أفضل أداء لمستخدمي أجهزة iOS على حساب تراجع طفيف جدًا لدى مستخدمي Chromium.
- `preload-mjs` - تستخدم `<link rel="preload">` لكن بالامتداد `.mjs`، مما يمنع التحليل المزدوج في Chromium. بعض خوادم الويب الثابتة لا تخدم ملفات .mjs بالـ header المسمّى `Content-Type: application/javascript`، وهذا سيعطّل تطبيقك. فإن لم ينطبق هذا عليك، فهذا الخيار هو الذي يعطي أفضل أداء لأكبر عدد من المستخدمين، إلى أن يصبح `modulepreload` مدعومًا على نطاق أوسع.

</div>
</div>
<div class="ts-block-property">

```ts
// @noErrors
bundleStrategy?: 'split' | 'single' | 'inline';
```

<div class="ts-block-property-details">

<div class="ts-block-property-bullets">

- <span class="tag">افتراضي</span> `'split'`
- <span class="tag since">متاح منذ الإصدار</span> 2.13.0

</div>

تؤثر استراتيجية الـ bundle في كيفية تحميل ملفات JavaScript وCSS الخاصة بتطبيقك.
- إذا كانت `'split'`، يقسّم SvelteKit التطبيق إلى عدة ملفات .js/.css لتُحمَّل lazy أثناء تنقّل المستخدم في التطبيق. وهذه هي الاستراتيجية الافتراضية والموصى بها في معظم الحالات.
- إذا كانت `'single'`، ينشئ ملف .js واحدًا وملف .css واحدًا يحتويان شيفرة التطبيق كله.
- إذا كانت `'inline'`، يضمّن كل JavaScript وCSS الخاصين بالتطبيق كله داخل ملف HTML. والناتج صالح للاستخدام دون خادم (أي يمكنك فتح الملف في المتصفح مباشرةً).

عند استخدام `'split'` يمكنك أيضًا ضبط سلوك الـ bundling بتعيين [`output.codeSplitting`](https://rolldown.rs/reference/OutputOptions.codeSplitting) داخل [`build.rolldownOptions`](https://vite.dev/config/build-options#build-rolldownoptions) في إعدادات Vite لديك.

إذا أردت تضمين الـ assets الخاصة بك، فعليك ضبط الخيار [`build.assetsInlineLimit`](https://vite.dev/config/build-options.html#build-assetsinlinelimit) في Vite على حجم مناسب، ثم استيراد الـ assets عبر Vite.

```js
// @errors: 7031
/// file: vite.config.js
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [sveltekit()],
	build: {
		// inline all imported assets
		assetsInlineLimit: Infinity
	}
});
```

```svelte
/// file: src/routes/+layout.svelte
<script>
	// import the asset through Vite
	import favicon from './favicon.png';
</script>

<svelte:head>
	<!-- this asset will be inlined as a base64 URL -->
	<link rel="icon" href={favicon} />
</svelte:head>
```

</div>
</div>

</div>

## paths

<div class="ts-block-property-bullets">



</div>



<div class="ts-block-property-children">

<div class="ts-block-property">

```ts
// @noErrors
assets?: '' | `http://${string}` | `https://${string}`;
```

<div class="ts-block-property-details">

<div class="ts-block-property-bullets">

- <span class="tag">افتراضي</span> `""`

</div>

مسار مطلق (absolute) تُخدَم منه ملفات تطبيقك. هذا مفيد إن كانت ملفاتك تُخدَم من مستودع تخزين سحابي (storage bucket) أو ما يشبهه.

</div>
</div>
<div class="ts-block-property">

```ts
// @noErrors
base?: '' | `/${string}`;
```

<div class="ts-block-property-details">

<div class="ts-block-property-bullets">

- <span class="tag">افتراضي</span> `""`

</div>

مسار نسبي إلى الجذر (root-relative) يجب أن يبدأ بالرمز `/` ولا ينتهي به (مثل `/base-path`)، إلا إذا كان سلسلة نصية (string) فارغة. يحدد هذا المسار المكان الذي يُخدَم منه تطبيقك، ويتيح للتطبيق أن يعمل على مسار غير الجذر. لاحظ أن عليك إضافة قيمة base في بداية كل روابطك النسبية إلى الجذر، وإلا فستشير إلى جذر نطاقك لا إلى `base` (هكذا يعمل المتصفح). يمكنك استخدام [`resolve(...)` من `$app/paths`](/docs/kit/$app-paths#resolve) لذلك: `<a href="{resolve('/your-page')}">Link</a>`. وإن وجدت نفسك تكتب هذا كثيرًا، فقد يكون من المناسب استخراجه إلى component قابل لإعادة الاستخدام.

</div>
</div>
<div class="ts-block-property">

```ts
// @noErrors
origin?: string;
```

<div class="ts-block-property-details">

<div class="ts-block-property-bullets">

- <span class="tag">افتراضي</span> `undefined`
- <span class="tag since">متاح منذ الإصدار</span> 3.0

</div>

أصل (origin) تطبيقك، ويُستخدم في حماية CSRF وفي الـ prerendering.

القيمة الافتراضية هي `undefined`، أي أن SvelteKit يشتق الأصل من `request.url` (التي يحددها الـ adapter، وفي النهاية المنصة).

إذا كان تطبيقك يُخدَم من أصل غير معروف وقت الطلب، مثلًا لأنه منشور في نشر تجريبي (preview deployment) لا يُعرف عنوانه وقت البناء، أو لأنه خلف reverse proxy لا يمرّر الـ header المسمّى `host`، فيمكنك تعيين هذا الخيار إلى سلسلة نصية مثل `https://my-site.com`.

ويُستخدم أيضًا قيمةً للخاصية `url.origin` أثناء الـ prerendering (وإذا لم يُعيَّن فقيمتها `http://sveltekit-prerender`)، وكأصل موثوق في فحوص CSRF الخاصة بإرسال النماذج (form) واستدعاءات الـ remote functions.

</div>
</div>
<div class="ts-block-property">

```ts
// @noErrors
relative?: boolean;
```

<div class="ts-block-property-details">

<div class="ts-block-property-bullets">

- <span class="tag">افتراضي</span> `true`
- <span class="tag since">متاح منذ الإصدار</span> 1.9.0

</div>

يحدد ما إذا كانت ستُستخدم مسارات نسبية للـ assets.

إذا كانت القيمة `true`، فإن المسارات المنشأة بالدالتين `resolve()` و`asset()` المستوردتين من `$app/paths` ستُستبدل بمسارات assets نسبية أثناء الـ SSR، فينتج HTML أكثر قابلية للنقل.
وإذا كانت `false`، فستكون `%sveltekit.assets%` والإشارات إلى ملفات البناء دائمًا مسارات نسبية إلى الجذر، ما لم تكن `paths.assets` عنوان URL خارجيًا.

أما الصفحات الاحتياطية (fallback) الخاصة بتطبيقات [الصفحة الواحدة](/docs/kit/single-page-apps) فتستخدم دائمًا مسارات مطلقة، بغض النظر عن هذا الخيار.

إذا كان تطبيقك يستخدم العنصر `<base>`، فيجب أن تضبط هذا الخيار على `false`، وإلا فستُحلّ عناوين URL الخاصة بالـ assets خطأً بالنسبة إلى عنوان `<base>` لا إلى الصفحة الحالية.

في الإصدار 1.0 كانت `undefined` قيمة صالحة وكانت هي الافتراضية. وفي هذه الحالة، إذا لم تكن `paths.assets` خارجية، فكان SvelteKit يستبدل `%sveltekit.assets%` بمسار نسبي ويستخدم مسارات نسبية للإشارة إلى ملفات البناء، أما `base` و`assets` المستوردتان من `$app/paths` فكانتا تبقيان كما حددتهما في إعداداتك.

</div>
</div>

</div>

## prerender

<div class="ts-block-property-bullets">



</div>

انظر [الـ Prerendering](/docs/kit/page-options#prerender).

<div class="ts-block-property-children">

<div class="ts-block-property">

```ts
// @noErrors
concurrency?: number;
```

<div class="ts-block-property-details">

<div class="ts-block-property-bullets">

- <span class="tag">افتراضي</span> `1`

</div>

عدد الصفحات التي يمكن عمل prerender لها في الوقت نفسه (concurrent). لغة JavaScript أحادية الخيط (single-threaded)، لكن إذا كان أداء الـ prerendering مرتبطًا بالشبكة (مثلًا عند تحميل المحتوى من CMS بعيد)، فقد يسرّع هذا الخيار العمل بمعالجة مهام أخرى أثناء انتظار استجابة الشبكة.

</div>
</div>
<div class="ts-block-property">

```ts
// @noErrors
crawl?: boolean;
```

<div class="ts-block-property-details">

<div class="ts-block-property-bullets">

- <span class="tag">افتراضي</span> `true`

</div>

يحدد ما إذا كان على SvelteKit أن يجد الصفحات التي سيعمل لها prerender باتباع الروابط الموجودة في `entries`.

</div>
</div>
<div class="ts-block-property">

```ts
// @noErrors
entries?: Array<'*' | `/${string}`>;
```

<div class="ts-block-property-details">

<div class="ts-block-property-bullets">

- <span class="tag">افتراضي</span> `["*"]`

</div>

مصفوفة (array) بالصفحات التي سيُعمل لها prerender، أو التي يبدأ منها الـ crawling (إذا كانت `crawl: true`). السلسلة `*` تشمل كل الـ routes التي لا تحتوي على أي `[parameters]` إلزامية، وتُعدّ الـ optional parameters فيها فارغة (لأن SvelteKit لا يعرف أي قيمة ينبغي أن تأخذها الـ params).

</div>
</div>
<div class="ts-block-property">

```ts
// @noErrors
handleHttpError?: PrerenderHttpErrorHandlerValue;
```

<div class="ts-block-property-details">

<div class="ts-block-property-bullets">

- <span class="tag">افتراضي</span> `"fail"`
- <span class="tag since">متاح منذ الإصدار</span> 1.15.7

</div>

كيفية الاستجابة لأخطاء HTTP التي تُصادَف أثناء عمل prerender للتطبيق.

- `'fail'` — يفشل البناء
- `'ignore'` - يتجاهل الفشل بصمت ويواصل
- `'warn'` — يواصل لكن يطبع تحذيرًا
- `(details) => void` — معالج أخطاء مخصص يستقبل كائنًا `details` فيه الخصائص `status` و`path` و`referrer` و`referenceType` و`message`. وإذا رميت (`throw`) خطأً من هذه الدالة (function) فسيفشل البناء

```js
// @errors: 7031
/// file: vite.config.js
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		sveltekit({
 		prerender: {
 			handleHttpError: ({ path, referrer, message }) => {
					// ignore deliberate link to shiny 404 page
					if (path === '/not-found' && referrer === '/blog/how-we-built-our-404-page') {
						return;
					}

					// otherwise fail the build
					throw new Error(message);
				}
			}
		})
	]
});
```

</div>
</div>
<div class="ts-block-property">

```ts
// @noErrors
handleMissingId?: PrerenderMissingIdHandlerValue;
```

<div class="ts-block-property-details">

<div class="ts-block-property-bullets">

- <span class="tag">افتراضي</span> `"fail"`
- <span class="tag since">متاح منذ الإصدار</span> 1.15.7

</div>

كيفية الاستجابة عندما لا تطابق روابط الـ hash من صفحة عُمل لها prerender إلى أخرى أي `id` في الصفحة الوجهة.

- `'fail'` — يفشل البناء
- `'ignore'` - يتجاهل الفشل بصمت ويواصل
- `'warn'` — يواصل لكن يطبع تحذيرًا
- `(details) => void` — معالج أخطاء مخصص يستقبل كائنًا `details` فيه الخصائص `path` و`id` و`referrers` و`message`. وإذا رميت (`throw`) خطأً من هذه الدالة فسيفشل البناء

</div>
</div>
<div class="ts-block-property">

```ts
// @noErrors
handleEntryGeneratorMismatch?: PrerenderEntryGeneratorMismatchHandlerValue;
```

<div class="ts-block-property-details">

<div class="ts-block-property-bullets">

- <span class="tag">افتراضي</span> `"fail"`
- <span class="tag since">متاح منذ الإصدار</span> 1.16.0

</div>

كيفية الاستجابة عندما لا يطابق مدخل (entry) ولّده التصدير `entries` الـ route الذي وُلّد منه.

- `'fail'` — يفشل البناء
- `'ignore'` - يتجاهل الفشل بصمت ويواصل
- `'warn'` — يواصل لكن يطبع تحذيرًا
- `(details) => void` — معالج أخطاء مخصص يستقبل كائنًا `details` فيه الخصائص `generatedFromId` و`entry` و`matchedId` و`message`. وإذا رميت (`throw`) خطأً من هذه الدالة فسيفشل البناء

</div>
</div>
<div class="ts-block-property">

```ts
// @noErrors
handleUnseenRoutes?: PrerenderUnseenRoutesHandlerValue;
```

<div class="ts-block-property-details">

<div class="ts-block-property-bullets">

- <span class="tag">افتراضي</span> `"fail"`
- <span class="tag since">متاح منذ الإصدار</span> 2.16.0

</div>

كيفية الاستجابة عندما يُعلَّم route على أنه prerenderable لكن لم يُعمل له prerender.

- `'fail'` — يفشل البناء
- `'ignore'` - يتجاهل الفشل بصمت ويواصل
- `'warn'` — يواصل لكن يطبع تحذيرًا
- `(details) => void` — معالج أخطاء مخصص يستقبل كائنًا `details` فيه الخاصية `routes` التي تحتوي على كل الـ routes التي لم يُعمل لها prerender. وإذا رميت (`throw`) خطأً من هذه الدالة فسيفشل البناء

السلوك الافتراضي هو إفشال البناء. وقد لا يكون هذا مرغوبًا حين تعلم أن بعض الـ routes قد لا يُوصَل إليها أبدًا في ظروف معينة،
كأن يعجز CMS عن إرجاع بيانات لقسم محدد فلا يُوصَل إلى بعض الـ routes.

</div>
</div>
<div class="ts-block-property">

```ts
// @noErrors
handleInvalidUrl?: PrerenderInvalidUrlHandlerValue;
```

<div class="ts-block-property-details">

<div class="ts-block-property-bullets">

- <span class="tag">افتراضي</span> `"fail"`
- <span class="tag since">متاح منذ الإصدار</span> 2.67.0

</div>

كيفية الاستجابة عندما يصادف SvelteKit عنوان URL لا يستطيع تحليله أثناء الـ crawling لملفات HTML التي عُمل لها prerender (مثل عنوان AT Protocol من الشكل `at://did:plc:...`).

- `'fail'` — يفشل البناء
- `'ignore'` - يتجاهل الفشل بصمت ويواصل
- `'warn'` — يواصل لكن يطبع تحذيرًا
- `(details) => void` — معالج أخطاء مخصص يستقبل كائنًا `details` فيه الخصائص `href` و`referrer` و`message`. وإذا رميت (`throw`) خطأً من هذه الدالة فسيفشل البناء

</div>
</div>

</div>

## router

<div class="ts-block-property-bullets">



</div>



<div class="ts-block-property-children">

<div class="ts-block-property">

```ts
// @noErrors
type?: 'pathname' | 'hash';
```

<div class="ts-block-property-details">

<div class="ts-block-property-bullets">

- <span class="tag">افتراضي</span> `"pathname"`
- <span class="tag since">متاح منذ الإصدار</span> 2.14.0

</div>

نوع الـ router الذي يعمل على العميل.
- `'pathname'` هو الافتراضي، ويعني أن مسار عنوان URL الحالي (pathname) هو الذي يحدد الـ route
- `'hash'` يعني أن الـ route يتحدد من `location.hash`. وفي هذه الحالة يُعطَّل الـ SSR والـ prerendering. ولا يُنصح بهذا إلا إذا لم يكن `pathname` متاحًا، كأن لا تتحكم في خادم الويب الذي يُنشر عليه تطبيقك.
	ويأتي مع بعض المحاذير: لا يمكنك استخدام الـ SSR (ولا أي منطق على الخادم عمومًا)، ويجب أن تتأكد أن كل الروابط في تطبيقك تبدأ بـ #/ ، وإلا لن تعمل. وما عدا ذلك، يعمل كل شيء تمامًا كما في تطبيق SvelteKit عادي.

</div>
</div>
<div class="ts-block-property">

```ts
// @noErrors
resolution?: 'client' | 'server';
```

<div class="ts-block-property-details">

<div class="ts-block-property-bullets">

- <span class="tag">افتراضي</span> `"client"`
- <span class="tag since">متاح منذ الإصدار</span> 2.17.0

</div>

كيفية تحديد الـ route الذي سيُحمَّل عند الانتقال إلى صفحة جديدة.

افتراضيًا، يقدّم SvelteKit للمتصفح manifest بالـ routes.
وعند التنقّل، يُستخدم هذا الـ manifest (مع الـ hook المسمّى `reroute` إن وُجد) لتحديد الـ components التي ستُحمَّل والـ load functions التي ستعمل.
وبما أن كل شيء يحدث على العميل، يمكن اتخاذ هذا القرار فورًا. أما العيب فهو أن الـ manifest يجب أن يُحمَّل ويُحلَّل قبل أن يتمكن أول تنقّل من الحدوث، وقد يؤثر هذا إن كان تطبيقك يحتوي على routes كثيرة.

بدلًا من ذلك، يستطيع SvelteKit تحديد الـ route على الخادم. وهذا يعني أنه عند كل تنقّل إلى مسار لم تُزره بعد، سيُطلب من الخادم تحديد الـ route.
وللأمر عدة مزايا:
- لا يحتاج العميل إلى تحميل الـ routing manifest مسبقًا، مما قد يسرّع تحميل الصفحة الأولى
- تبقى قائمة الـ routes مخفية عن العموم
- تتاح للخادم فرصة اعتراض كل تنقّل (مثلًا عبر middleware أمام SvelteKit، كـ reverse proxy أو edge functions الخاصة بمنصتك)، مما يتيح مثلًا اختبارات A/B لا يراها SvelteKit

تُجاب طلبات تحديد الـ route فور البحث عنه، قبل استدعاء الـ hook المسمّى `handle`. ولاعتراضها داخل SvelteKit نفسه، استخدم الـ hook المسمّى `reroute`، فهو يعمل لهذه الطلبات أيضًا.

أما العيب فهو أن تحديد الـ route للمسارات التي لم تُزر بعد سيستغرق وقتًا أطول قليلًا (وإن كان [الـ preloading](/docs/kit/link-options#data-sveltekit-preload-data) يخفف من ذلك).

> [!NOTE] عند استخدام تحديد الـ route على الخادم مع الـ prerendering، يُعمل prerender لنتيجة التحديد مع الـ route نفسه.

</div>
</div>

</div>

## serviceWorker

<div class="ts-block-property-bullets">



</div>



<div class="ts-block-property-children">

<div class="ts-block-property">

```ts
// @noErrors
register: true;
```

<div class="ts-block-property-details">

<div class="ts-block-property-bullets">

- <span class="tag">افتراضي</span> `true`

</div>

يحدد ما إذا كان الـ service worker سيُسجَّل تلقائيًا، إن وُجد.

</div>
</div>
<div class="ts-block-property">

```ts
// @noErrors
options?: RegistrationOptions;
```

<div class="ts-block-property-details">

خيارات الاستدعاء serviceWorker.register("...", options)

</div>
</div>
<div class="ts-block-property">

```ts
// @noErrors
register?: false;
```

<div class="ts-block-property-details">

<div class="ts-block-property-bullets">

- <span class="tag">افتراضي</span> `true`

</div>

يحدد ما إذا كان الـ service worker سيُسجَّل تلقائيًا، إن وُجد.

</div>
</div>

</div>

## tracing

<div class="ts-block-property-bullets">

- <span class="tag">افتراضي</span> `{ server: false }`

</div>

خيارات لتفعيل الـ tracing عبر [OpenTelemetry](https://opentelemetry.io/) لعمليات SvelteKit.

<div class="ts-block-property-children">

<div class="ts-block-property">

```ts
// @noErrors
server?: boolean;
```

<div class="ts-block-property-details">

<div class="ts-block-property-bullets">

- <span class="tag">افتراضي</span> `false`

</div>

يفعّل إصدار الـ spans الخاصة بـ [OpenTelemetry](https://opentelemetry.io/) على الخادم لعمليات SvelteKit، ومنها [الـ hook المسمّى `handle`](/docs/kit/hooks#handle) و[الـ load functions](/docs/kit/load) و[الـ form actions](/docs/kit/form-actions) و[معالجات `+server`](/docs/kit/routing#server) و[الـ remote functions](/docs/kit/remote-functions). قد يسبب الـ tracing، والـ instrumentation الخاص بالمراقبة (observability) على وجه الخصوص، عبئًا إضافيًا (overhead) ملموسًا، فتأكد من حاجتك إليه فعلًا، أو من أن الأنسب تفعيله في بيئتي التطوير والمعاينة فقط.

</div>
</div>

</div>

## typescript

<div class="ts-block-property-bullets">

- <span class="tag deprecated">مهمل</span> أضف الإعدادات إلى `tsconfig.json` مباشرةً

</div>



<div class="ts-block-property-children">

<div class="ts-block-property">

```ts
// @noErrors
config?: (config: Record<string, any>) => Record<string, any> | void;
```

<div class="ts-block-property-details">

<div class="ts-block-property-bullets">

- <span class="tag since">متاح منذ الإصدار</span> 1.3.0

</div>

دالة (function) تتيح لك تعديل الملف `tsconfig.json` المولَّد. يمكنك تعديل الإعدادات مباشرةً (وهذا هو الموصى به) أو إرجاع إعدادات جديدة.
هذا مفيد مثلًا لتوسيع ملف `tsconfig.json` مشترك في جذر monorepo.

لاحظ أن أي مسارات تضبطها هنا يجب أن تكون نسبية إلى ملف الإعدادات المولَّد، الذي يُكتب في `node_modules/$app/tsconfig.json`.

</div>
</div>

</div>

## version

<div class="ts-block-property-bullets">



</div>

قد يصبح التنقّل على العميل عرضة للأخطاء إذا نشرت إصدارًا جديدًا من تطبيقك بينما الناس يستخدمونه. فإن كانت شيفرة الصفحة الجديدة محمّلة مسبقًا فقد يكون محتواها قديمًا، وإن لم تكن محمّلة فقد يشير الـ manifest الخاص بالـ routes في التطبيق إلى ملف JavaScript لم يعد موجودًا.
يساعدك SvelteKit على حل هذه المشكلة عبر إدارة الإصدارات. يُضمَّن الإصدار الحالي في استجابات البيانات والـ remote functions والـ form actions عبر الـ header المسمّى `x-sveltekit-version`، فيستطيع SvelteKit اكتشاف عمليات النشر الجديدة دون polling، مثلًا حين يؤدي تنقّل إلى تشغيل load function على الخادم، أو حين تُستدعى remote function. كما يفحص SvelteKit وجود إصدارات جديدة عندما تستعيد علامة التبويب التركيز أو تصبح مرئية.
وإذا صادف SvelteKit خطأً أثناء تحميل الصفحة واكتشف أن إصدارًا جديدًا نُشر (بالاعتماد على `name` المحدد هنا، وقيمته الافتراضية طابع زمني لوقت البناء)، فسيعود إلى التنقّل التقليدي بتحميل الصفحة كاملة.
لكن ليست كل عمليات التنقّل ستنتج خطأً، فمثلًا لا يحدث ذلك إن كانت شيفرة JavaScript الخاصة بالصفحة التالية محمّلة مسبقًا. وإذا أردت مع ذلك فرض التنقّل بتحميل الصفحة كاملة في هذه الحالات، فاستخدم `beforeNavigate`:
```html
/// file: +layout.svelte
<script>
	import { beforeNavigate } from '$app/navigation';
	import { updated } from '$app/state';

	beforeNavigate(({ willUnload, to }) => {
		if (updated.current && !willUnload && to?.url) {
			location.href = to.url.href;
		}
	});
</script>
```

وإضافةً إلى هذه الفحوص، يجري SvelteKit polling بحثًا عن إصدارات جديدة على فترات زمنية، ويضبط [`updated.current`](/docs/kit/$app-state#updated) على `true` عندما يكتشف إصدارًا. اضبط `pollInterval` على `0` لتعطيل الـ polling، وستبقى الفحوص المعتمدة على الـ header وعلى الأحداث (event) تعمل.

<div class="ts-block-property-children">

<div class="ts-block-property">

```ts
// @noErrors
name?: string;
```

<div class="ts-block-property-details">

سلسلة نصية (string) تمثل الإصدار الحالي للتطبيق. إذا حددتها فيجب أن تكون حتمية (deterministic)، كأن تكون مرجع commit لا `Math.random()` ولا `Date.now().toString()`، وإلا فستكون قيمتها الافتراضية طابعًا زمنيًا لوقت البناء.

مثلًا، لاستخدام hash الـ commit الحالي يمكنك الاعتماد على الأمر `git rev-parse HEAD`:

```js
// @errors: 7031
/// file: vite.config.js
import * as child_process from 'node:child_process';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		sveltekit({
 		version: {
				name: child_process.execSync('git rev-parse HEAD').toString().trim()
			}
		})
	]
});
```

</div>
</div>
<div class="ts-block-property">

```ts
// @noErrors
pollInterval?: number;
```

<div class="ts-block-property-details">

<div class="ts-block-property-bullets">

- <span class="tag">افتراضي</span> `3600000`

</div>

الفترة الزمنية بالميلي ثانية بين كل عملية polling للتحقق من تغيّر الإصدار. إذا كانت `0` فلا يحدث polling. ويفحص SvelteKit أيضًا وجود إصدارات جديدة عند استجابات الخادم (عبر الـ header المسمّى `x-sveltekit-version`) وعندما تستعيد علامة التبويب التركيز أو تصبح مرئية، لذلك لا حاجة إلى الـ polling إلا للجلسات الطويلة على صفحة واحدة.

</div>
</div>

</div>
