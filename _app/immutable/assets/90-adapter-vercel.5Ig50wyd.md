---
title: Vercel
---

للنشر على Vercel، استخدم [`adapter-vercel`](https://github.com/sveltejs/kit/tree/main/packages/adapter-vercel).

يُثبَّت هذا الـ adapter افتراضيًا عند استخدام [`adapter-auto`](adapter-auto)، لكن إضافته إلى مشروعك تتيح لك ضبط الخيارات الخاصة بـ Vercel.

وإذا أردت تجربة SvelteKit على Vercel، فيمكنك البدء من أحد [قوالب Vercel لـ SvelteKit](https://vercel.com/templates/svelte?search=SvelteKit).

## الاستخدام [#Usage]

شغّل [`npx sv add sveltekit-adapter="adapter:vercel"`](/docs/cli/sveltekit-adapter)، أو ثبّت الـ package بالأمر `npm i -D @sveltejs/adapter-vercel` ثم أضف الـ adapter إلى ملف `vite.config.js`:

```js
// @errors: 2554
/// file: vite.config.js
import adapter from '@sveltejs/adapter-vercel';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		sveltekit({
			adapter: adapter({
				// see below for options that can be set here
			})
		})
	]
});
```

## إعدادات النشر [#Deployment-configuration]

للتحكم في طريقة نشر الـ routes على Vercel بصفتها دوال (function)، يمكنك تحديد إعدادات النشر إما عبر الخيار الموضح أعلاه، أو باستخدام [`export const config`](page-options#config) داخل ملفات `+server.js` و`+page(.server).js` و`+layout(.server).js`.

فمثلًا، يمكنك نشر route معيّن على هيئة serverless function مستقل ومنفصل عن بقية تطبيقك:

```js
/// file: about/+page.js
/** @type {import('@sveltejs/adapter-vercel').Config} */
export const config = {
	split: true
};
```

يمكنك ضبط الخيارات التالية:

- `runtime`: إصدارات Node (مثل `'nodejs22.x'` و`'nodejs24.x'` و`'nodejs26.x'`)، أو `bun1.x` أو `bun1.4.x`. يختار الـ adapter افتراضيًا بيئة التشغيل (runtime) المستخدمة في البناء، وهي توافق إصدار Node الذي ضبطت مشروعك على استخدامه في لوحة تحكم Vercel، ما لم [تبنِ التطبيق باستخدام Bun](https://bun.com/docs/guides/ecosystem/vite)
- `regions`: مصفوفة (array) من [مناطق شبكة الـ edge](https://vercel.com/docs/concepts/edge-network/regions) (والقيمة الافتراضية `["iad1"]`). لاحظ أن استخدام عدة مناطق للـ serverless functions مدعوم في خطط Enterprise فقط
- `split`: إذا كانت قيمته `true`، يُنشر الـ route على هيئة دالة مستقلة. وإذا ضُبط `split` على `true` على مستوى الـ adapter، فستُنشر جميع الـ routes على هيئة دوال مستقلة
- `memory`: مقدار الذاكرة المتاحة للدالة. قيمته الافتراضية `1024` Mb، ويمكن خفضه إلى `128` Mb أو [زيادته](https://vercel.com/docs/concepts/limits/overview#serverless-function-memory) بمقدار 64Mb في كل مرة حتى `3008` Mb في حسابات Pro أو Enterprise
- `maxDuration`: [الحد الأقصى لمدة التنفيذ](https://vercel.com/docs/functions/runtimes#max-duration) للدالة. قيمته الافتراضية `10` ثوانٍ لحسابات Hobby، و`15` لحسابات Pro، و`900` لحسابات Enterprise
- `isr`: إعدادات الـ Incremental Static Regeneration، وهي موضحة أدناه

تسري الإعدادات التي تضبطها في الـ layout على جميع الـ routes الواقعة تحته، ما لم يُعاد تعريفها في مستوى أدق.

وإذا كانت دوالك تحتاج إلى الوصول إلى بيانات في منطقة معيّنة، فيُنصح بنشرها في المنطقة نفسها (أو قريبًا منها) للحصول على أفضل أداء.

## تحسين الصور [#Image-Optimization]

يمكنك ضبط الإعداد `images` للتحكم في الطريقة التي يبني بها Vercel صورك. انظر [مرجع إعدادات الصور](https://vercel.com/docs/build-output-api/v3/configuration#images) للتفاصيل الكاملة. على سبيل المثال، يمكنك ضبط:

```js
// @errors: 2554
/// file: vite.config.js
import adapter from '@sveltejs/adapter-vercel';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		sveltekit({
			adapter: adapter({
				images: {
					sizes: [640, 828, 1200, 1920, 3840],
					formats: ['image/avif', 'image/webp'],
					minimumCacheTTL: 300,
					domains: ['example-app.vercel.app'],
				}
			})
		})
	]
});
```

## Incremental Static Regeneration

يدعم Vercel ميزة [Incremental Static Regeneration](https://vercel.com/docs/incremental-static-regeneration) (ISR)، وهي تجمع بين مزايا الأداء والتكلفة في المحتوى الذي عُمل له prerender ومرونة المحتوى المعروض ديناميكيًا (dynamic).

> [!NOTE] استخدم ISR فقط في الـ routes التي يجب أن يرى فيها كل زائر المحتوى نفسه (كما هي الحال عند عمل prerender). وإذا كان هناك أي شيء خاص بالمستخدم (مثل cookies الجلسة)، فيجب أن يحدث في العميل (client) فقط عبر JavaScript، حتى لا تتسرب معلومات حساسة بين الزيارات

لإضافة ISR إلى route، ضمّن الخاصية (property) `isr` في الكائن (object) `config`:

```js
// @filename: env.d.ts
declare module '$app/env/private' {
	export const BYPASS_TOKEN: string;
}
// @filename: +page.server.js
// ---cut---
import { BYPASS_TOKEN } from '$app/env/private';

/** @type {import('@sveltejs/adapter-vercel').Config} */
export const config = {
	isr: {
		expiration: 60,
		bypassToken: BYPASS_TOKEN,
		allowQuery: ['search']
	}
};
```

> [!NOTE] استخدام ISR في route يحتوي على `export const prerender = true` لن يكون له أي أثر، لأن الـ route يُعمل له prerender وقت البناء

الخاصية `expiration` مطلوبة، وجميع الخصائص الأخرى اختيارية. ونشرح هذه الخصائص بمزيد من التفصيل أدناه.

### expiration

مدة الصلاحية (بالثواني) قبل أن يُعاد توليد الـ asset المخزَّن في الـ cache باستدعاء الـ Serverless Function. وضبط القيمة على `false` يعني ألا تنتهي صلاحيته أبدًا. وفي هذه الحالة ستحتاج غالبًا إلى تعريف bypass token لإعادة التوليد عند الطلب.

### bypassToken

يمكن استخدام token عشوائي لغرضين:

- الـ Draft mode، وهو يتجاوز الـ cache لتتمكن مثلًا من عرض المحتوى الحي من الـ CMS أثناء تحريره. أرسل الـ token في cookie باسم `__prerender_bypass=<token>` ليُعرض الـ route وقت الطلب (request). انظر [توثيق Draft Mode في Vercel](https://vercel.com/docs/draft-mode?framework=sveltekit) لمزيد من التفاصيل.
- الـ Revalidation، وهو يفرّغ الـ ISR cache الخاص بالـ route ويملؤه من جديد للزوار القادمين. ولتنفيذ ذلك أرسل طلب `GET` أو `HEAD` مع الـ header المسمّى `x-prerender-revalidate: <token>`.

يُحفظ `BYPASS_TOKEN` وقت البناء (build time)، ولذلك فإن ضبطه أو تغييره بعد بناء التطبيق يتطلب نشرًا جديدًا.

لاحظ أن السلسلة النصية (string) `BYPASS_TOKEN` يجب ألا يقل طولها عن 32 حرفًا. يمكنك توليد واحدة باستخدام الـ console في JavaScript هكذا:

```js
crypto.randomUUID();
```

اضبط هذه السلسلة بصفتها متغير بيئة (environment variable) على Vercel بتسجيل الدخول ثم الانتقال إلى مشروعك ثم Settings > Environment Variables. اكتب `BYPASS_TOKEN` في خانة "Key"، واكتب السلسلة التي ولّدتها أعلاه في خانة "value"، ثم اضغط "Save".

ولتعريف التطبيق بهذا المفتاح (key) أثناء التطوير المحلي، يمكنك استخدام [Vercel CLI](https://vercel.com/docs/cli/env) بتشغيل الأمر `vercel env pull` محليًا هكذا:

```sh
vercel env pull .env.development.local
```

### allowQuery

قائمة بمعاملات (parameter) الـ query الصالحة التي تدخل في مفتاح (key) الـ cache. أما المعاملات الأخرى (مثل أكواد التتبع utm) فتُتجاهل، فلا تؤدي إلى إعادة توليد المحتوى دون داعٍ. وافتراضيًا تُتجاهل معاملات الـ query.

> [!NOTE] الصفحات التي يُعمل لها [prerender](page-options#prerender) تتجاهل إعدادات ISR.

## متغيرات البيئة [#Environment-variables]

يوفّر Vercel مجموعة من [متغيرات البيئة (environment variable) الخاصة بكل نشر](https://vercel.com/docs/concepts/projects/environment-variables#system-environment-variables). وهذه المتغيرات، كغيرها من متغيرات البيئة، متاحة من `$app/env/private` إذا عُرِّفت صراحةً في `src/env.ts`. وللوصول إلى أحد هذه المتغيرات من العميل (client):

```js
/// file: +layout.server.js
// @filename: env.d.ts
declare module '$app/env/private' {
	export const VERCEL_COMMIT_REF: string;
}
// @filename: +layout.server.js
// ---cut---
import { VERCEL_COMMIT_REF } from '$app/env/private';

/** @type {import('./$types').LayoutServerLoad} */
export function load() {
	return {
		deploymentGitBranch: VERCEL_COMMIT_REF
	};
}
```

```svelte
<!--- file: +layout.svelte --->
<script>
	/** @type {import('./$types').LayoutProps} */
	let { data } = $props();
</script>

<p>This staging environment was deployed from {data.deploymentGitBranch}.</p>
```

وبما أن جميع هذه المتغيرات لا تتغير بين وقت البناء (build time) ووقت التشغيل (runtime) عند البناء على Vercel، فنوصي بضبط المتغير باستخدام `static: true`، فيُستبدل المتغير بقيمته استبدالًا ثابتًا، وهذا يتيح تحسينات مثل حذف الشيفرة غير المستخدمة (dead code elimination).

## Skew protection

عند نشر إصدار جديد من تطبيقك، قد لا تعود الـ assets التابعة للإصدار السابق متاحة. وإذا كان المستخدم يستخدم تطبيقك في تلك اللحظة، فقد يحدث ذلك أخطاء عند تنقّله بين الصفحات، وهذا ما يُعرف باسم _version skew_. يخفف SvelteKit من ذلك باكتشاف الأخطاء الناتجة عن version skew وإجراء إعادة تحميل كاملة للحصول على أحدث إصدار من التطبيق، لكن ذلك يُفقد أي حالة (state) في جانب العميل (client). (ويمكنك أيضًا تخفيف المشكلة استباقيًا بمراقبة [`updated.current`]($app-state#updated) من `$app/state`، فهي تخبر العملاء بنشر إصدار جديد.)

ميزة [Skew protection](https://vercel.com/docs/deployments/skew-protection) في Vercel توجّه طلبات (request) العميل إلى النشر الأصلي الذي بدأ منه. فعندما يزور المستخدم تطبيقك، يُضبط cookie يحمل معرّف النشر، وتُوجَّه جميع الطلبات اللاحقة إلى ذلك النشر ما دامت الميزة مفعّلة. وعندما يعيد تحميل الصفحة، يحصل على أحدث نشر. (ويُستثنى `updated.current` من هذا السلوك، فيستمر في الإبلاغ عن عمليات النشر الجديدة.) ولتفعيلها، افتح قسم Advanced في إعدادات مشروعك على Vercel.

تأتي الميزة المعتمدة على الـ cookies بتحفظ واحد: إذا فتح المستخدم عدة إصدارات من تطبيقك في عدة تبويبات، فستُوجَّه طلبات الإصدارات الأقدم إلى الإصدار الأحدث، أي أنها ستعود إلى الاعتماد على الحماية المدمجة في SvelteKit.

## ملاحظات [#Notes]

### أدوات Vercel المساعدة [#Vercel-utilities]

إذا كنت تحتاج إلى أدوات خاصة بـ Vercel مثل `waitUntil`، فاستخدم الـ package المسمّى [`@vercel/functions`](https://vercel.com/docs/functions/functions-api-reference/vercel-functions-package).

### دوال Vercel [#Vercel-functions]

إذا كانت لديك دوال (function) Vercel داخل المجلد `api` في جذر المشروع، فلن يعالج SvelteKit أي طلبات (request) إلى `/api/*`. ويجب أن تنفّذها بدلًا من ذلك على هيئة [API routes](routing#server) في تطبيق SvelteKit، إلا إذا كنت تحتاج إلى لغة غير JavaScript، ففي هذه الحالة عليك التأكد من خلو تطبيق SvelteKit من أي routes تبدأ بـ `/api/*`.

### إصدار Node [#Node-version]

قد تستخدم المشاريع المنشأة قبل تاريخ معيّن إصدار Node أقدم افتراضيًا من الذي يتطلبه SvelteKit حاليًا. ويمكنك [تغيير إصدار Node في إعدادات مشروعك](https://vercel.com/docs/concepts/functions/serverless-functions/runtimes/node-js#node.js-version).

### مزيد من المعلومات [#More-information]

يمكنك العثور على مزيد من المعلومات عن استخدام SvelteKit على Vercel [في توثيق Vercel](https://vercel.com/docs/frameworks/full-stack/sveltekit).

## استكشاف الأخطاء وإصلاحها [#Troubleshooting]

### الوصول إلى نظام الملفات [#Accessing-the-file-system]

على الأرجح لن يعمل استخدام `node:fs` مباشرةً في الـ serverless functions كما تتوقع، لأن الملفات لا تُنسخ من مشروعك إلى ما تنشره. استخدم بدلًا من ذلك الدالة (function) [`read`]($app-server#read) من `$app/server` للوصول إلى ملفاتك.

أو يمكنك عمل [prerender](page-options#prerender) للـ routes المعنية.
