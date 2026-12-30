---
title: Cloudflare
---

للنشر على [Cloudflare Workers](https://workers.cloudflare.com/)، استخدم [`adapter-cloudflare`](https://github.com/sveltejs/kit/tree/main/packages/adapter-cloudflare).

يُثبَّت هذا الـ adapter افتراضيًا عند استخدام [`adapter-auto`](adapter-auto). وإذا كنت ستبقى مع Cloudflare، فيمكنك الانتقال من [`adapter-auto`](adapter-auto) إلى استخدام هذا الـ adapter مباشرةً، فتحصل على محاكاة `cloudflare:workers` أثناء التطوير المحلي، وتُطبَّق تعريفات الأنواع (type definitions) تلقائيًا، ويتاح لك ضبط الخيارات الخاصة بـ Cloudflare.

## المقارنات [#Comparisons]

- `adapter-cloudflare`: يدعم جميع ميزات SvelteKit، ويبني التطبيق لـ Cloudflare Workers Static Assets
- `adapter-cloudflare-workers`: مهمل (deprecated). يدعم جميع ميزات SvelteKit، ويبني التطبيق لـ Cloudflare Workers Sites
- `adapter-static`: يُخرج الـ assets الثابتة (static) الخاصة بالعميل (client) فقط، ويتوافق مع Cloudflare Workers Static Assets ومع Cloudflare Pages

## الاستخدام [#Usage]

شغّل [`npx sv add sveltekit-adapter="adapter:cloudflare"`](/docs/cli/sveltekit-adapter)، أو ثبّت الـ package بالأمر `npm i -D @sveltejs/adapter-cloudflare` ثم أضف الـ adapter إلى ملف `vite.config.js`:

```js
// @errors: 2307
/// file: vite.config.js
import adapter from '@sveltejs/adapter-cloudflare';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		sveltekit({
			adapter: adapter({
				// See below for an explanation of these options
				persistState: true,
				remoteBindings: true,
				inspectorPort: 9229,
				worker: true
			})
		})
	]
});
```

## الخيارات [#Options]

### persistState

انظر `persistState` في [توثيق الـ plugin الخاص بـ Vite](https://developers.cloudflare.com/workers/vite-plugin/reference/api/#interface-pluginconfig) لدى Cloudflare.

### remoteBindings

انظر `remoteBindings` في [توثيق الـ plugin الخاص بـ Vite](https://developers.cloudflare.com/workers/vite-plugin/reference/api/#interface-pluginconfig) لدى Cloudflare.

### inspectorPort

انظر `inspectorPort` في [توثيق الـ plugin الخاص بـ Vite](https://developers.cloudflare.com/workers/vite-plugin/reference/api/#interface-pluginconfig) لدى Cloudflare.

### worker

يحدد ما إذا كان سيُبنى Worker. قيمته الافتراضية `true`. اضبطه على `false` إذا كنت تريد نشر الـ assets الثابتة (static) فقط. وفي هذه الحالة، تُضبط [`assets.notFoundHandling`](https://developers.cloudflare.com/workers/static-assets/#routing-behavior) على `"404-page"` إن لم تكن مضبوطة من قبل.

## النشر [#Deployment]

يمكنك استخدام Cloudflare CLI لنشر تطبيقك بتشغيل `npx cf deploy`، أو استخدام [تكامل Cloudflare مع Git](https://developers.cloudflare.com/workers/ci-cd/builds/) لتفعيل البناء والنشر تلقائيًا عند كل push.

## الـ APIs الخاصة ببيئة التشغيل [#Runtime-APIs]

يحتوي الكائن (object) [`env`](https://developers.cloudflare.com/workers/runtime-apis/fetch-event#parameters) على الـ [bindings](https://developers.cloudflare.com/workers/runtime-apis/bindings/) الخاصة بمشروعك، وهي تشمل KV/DO namespaces وغيرها. وهو متاح من الـ module المسمّى [`cloudflare:workers`](https://developers.cloudflare.com/workers/runtime-apis/bindings/#importing-env-as-a-global).

```js
/// file: +server.js
// @filename: ambient.d.ts
declare module 'cloudflare:workers' {
	export const env: {
		YOUR_DURABLE_OBJECT_NAMESPACE: import('@cloudflare/workers-types').DurableObjectNamespace;
	};
}
// @filename: +server.js
// ---cut---
// @errors: 2355 2322
import { env } from 'cloudflare:workers';

/** @type {import('./$types').RequestHandler} */
export async function POST() {
	const x = env.YOUR_DURABLE_OBJECT_NAMESPACE.idFromName('x');
}
```

> [!NOTE] يُفضَّل استخدام [الـ modules المدمجة `$app/env/*`](environment-variables) في SvelteKit لمتغيرات البيئة (environment variable).

ولإتاحة هذه الأنواع (type) في تطبيقك، انظر توثيق [الأنواع المولَّدة](https://developers.cloudflare.com/workers/vite-plugin/v2-beta/#generated-types) لدى Cloudflare.

### الاختبار محليًا [#Testing-locally]

تُحاكى القيم الخاصة بـ Cloudflare أثناء التطوير. وتُنشأ [bindings](https://developers.cloudflare.com/workers/runtime-apis/bindings/) محلية بناءً على ملف `cloudflare.config.ts`، وتُستخدم لملء `env` أثناء التطوير وأثناء المعاينة (preview).

بعد بناء موقعك، شغّل `vite preview` لاختبار الـ Worker المبني في بيئة التشغيل (runtime) المحلية `workerd` من Cloudflare.

> [!NOTE] [Durable Objects](https://developers.cloudflare.com/durable-objects/) و[Workflows](https://developers.cloudflare.com/workflows/) غير مدعومتين حاليًا، لأنهما تتطلبان تصدير أصناف (class) مخصصة من الـ worker.

> [!LEGACY] إذا كنت تستخدم `wrangler dev` سابقًا، فقد يفيدك الاطلاع على [دليل الـ migration](https://developers.cloudflare.com/workers/vite-plugin/reference/migrating-from-wrangler-dev/).

## الـ headers وإعادة التوجيه [#Headers-and-redirects]

يمكن استخدام ملفَّي [`_headers`](https://developers.cloudflare.com/workers/static-assets/headers/) و[`_redirects`](https://developers.cloudflare.com/workers/static-assets/redirects/) الخاصين بـ Cloudflare مع استجابات (response) الـ assets الثابتة (static)، مثل الصور، بوضعهما في المجلد الجذر للمشروع.

لكن لن يكون لهما أي أثر في الاستجابات التي يعرضها SvelteKit ديناميكيًا (dynamic). فهذه يجب أن تُرجع الـ headers المخصصة أو استجابات إعادة التوجيه (redirect) من [الـ endpoints الخاصة بالخادم (server)](routing#server) أو بواسطة الـ hook المسمّى [`handle`](hooks#handle).

## استكشاف الأخطاء وإصلاحها [#Troubleshooting]

### حدود حجم الـ Worker [#Worker-size-limits]

سيفشل نشر تطبيقك إذا تجاوزت ملفات الـ Worker [حدود الحجم](https://developers.cloudflare.com/workers/platform/limits/#worker-size) بعد الـ minify. من غير المرجح أن تصل إلى هذا الحد عادةً، لكن بعض المكتبات الكبيرة قد تتسبب في ذلك. في هذه الحالة، يمكنك محاولة تقليل حجم الـ worker باستيراد هذه المكتبات في جانب العميل (client) فقط. انظر [الأسئلة الشائعة](./faq#How-do-I-use-a-client-side-library-accessing-document-or-window) لمزيد من المعلومات.

### الوصول إلى نظام الملفات [#Accessing-the-file-system]

لا يمكنك استخدام `fs` في Cloudflare Workers.

بدلًا من ذلك، استخدم الدالة (function) [`read`]($app-server#read) من `$app/server` للوصول إلى ملفاتك. وهي تعمل بجلب الملف من موقع الـ assets العامة المنشورة.

أو يمكنك عمل [prerender](page-options#prerender) للـ routes المعنية.

### الـ modules غير المكتوبة بـ JavaScript [#Non-JavaScript-modules]

تُعالَج الـ imports الخاصة بملفات `.txt` و`.html` و`.sql` و`.bin` بواسطة Vite بدلًا من [إرجاع محتوى الملف افتراضيًا](https://developers.cloudflare.com/workers/vite-plugin/reference/non-javascript-modules/). أضف `?raw` إلى الـ import للحصول على محتوى الملف سلسلةً نصية (string)، أو `?url` للحصول على URL يمكن تمريره إلى [`read`]($app-server#read).

## الانتقال من Wrangler [#Migrating-from-Wrangler]

يحل [Cloudflare CLI](https://developers.cloudflare.com/cf/) وملف `cloudflare.config.ts` محل Wrangler وملف `wrangler.jsonc`. انظر [دليل الـ migration من `cf`](https://developers.cloudflare.com/cf/wrangler/) لدى Cloudflare لمزيد من التعليمات.

## الانتقال من Cloudflare Pages [#Migrating-from-Cloudflare-Pages]

للانتقال إلى Cloudflare Workers:

1. احذف `pages_build_output_dir` من إعدادات Wrangler (إن وُجد).
2. احذف الخيار `routes` الخاص بالـ adapter وأي ملفات `_routes.json`.
3. استبدل `wrangler pages dev` بـ `vite preview`، واستبدل `wrangler pages deploy` بـ `cf deploy`. وللنشر التلقائي، استخدم [Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/) بدلًا من تكامل Pages مع Git.

انظر [جدول توافق Workers وPages](https://developers.cloudflare.com/workers/static-assets/migration-guides/migrate-from-pages/#compatibility-matrix) لدى Cloudflare لمقارنة الميزات المدعومة.

## الانتقال من Workers Sites [#Migrating-from-Workers-Sites]

لم تعد Cloudflare توصي باستخدام [Workers Sites](https://developers.cloudflare.com/workers/configuration/sites/configuration/)، وتوصي باستخدام [Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/) بدلًا منه. وللانتقال، استبدل `@sveltejs/adapter-cloudflare-workers` بـ `@sveltejs/adapter-cloudflare`، واحذف جميع إعدادات `site` من ملف إعدادات Cloudflare.

```js
// @errors: 2307
/// file: vite.config.js
+++import adapter from '@sveltejs/adapter-cloudflare';+++
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		sveltekit({
			+++adapter: adapter()+++
		})
	]
});
```

### wrangler.toml

```toml
/// file: wrangler.toml
---site.bucket = ".cloudflare/public"---
```

### wrangler.jsonc

```jsonc
/// file: wrangler.jsonc
{
---	"site": {
		"bucket": ".cloudflare/public"
	}---
}
```
