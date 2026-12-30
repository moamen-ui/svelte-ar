---
title: "المراقبة (observability)"
---

<blockquote class="since note">
	<p>متاح منذ الإصدار 2.31</p>
</blockquote>

قد تحتاج أحيانًا إلى مراقبة سلوك تطبيقك لتحسين الأداء أو للوصول إلى السبب الجذري لخطأ مزعج. ولمساعدتك في ذلك، يستطيع SvelteKit إصدار spans من [OpenTelemetry](https://opentelemetry.io) على جانب الخادم (server) للأجزاء التالية:

- الـ hook المسمّى [`handle`](hooks#handle) والدوال (function) `handle` التي تعمل ضمن [`sequence`](@sveltejs-kit-hooks#sequence) (تظهر هذه الـ spans أبناءً بعضها لبعض وللـ hook الجذر `handle`)
- الـ server [`load`](load) functions والـ universal `load` functions حين تعمل على الخادم
- [الـ form actions](form-actions)
- معالجات [`+server`](routing#server)
- [الـ remote functions](remote-functions)

لكن إخبار SvelteKit بإصدار الـ spans لا يكفي وحده، فعليك أن تجمعها في مكان ما حتى تتمكن من عرضها. يوفّر SvelteKit الملف `src/instrumentation.server.ts` ليكون مكانًا لكتابة إعداد الـ tracing وشيفرة الـ instrumentation. إذا كان هذا الملف موجودًا، فإنه يُحمَّل قبل شيفرة تطبيقك (بشرط أن تدعمه منصة النشر وأن يكون الـ adapter على علم به).

لتفعيل إصدار الـ spans المدمج في SvelteKit، اضبط الخيار `tracing.server` في plugin الخاص بـ SvelteKit داخل ملف `vite.config.js` على `true`:

```js
/// file: vite.config.js
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		sveltekit({
			+++tracing: {
				server: true
			}+++
		})
	]
});
```

> [!NOTE] قد يتسبب الـ tracing، والـ instrumentation الخاص بالمراقبة على وجه الخصوص، في عبء إضافي (overhead) لا يُستهان به. قبل أن تعتمد الـ tracing بالكامل، فكّر هل تحتاج إليه فعلًا، أو هل من الأنسب تشغيله في بيئتي التطوير والـ preview فقط.

## تعزيز الـ tracing المدمج [#Augmenting-the-built-in-tracing]

يتيح لك SvelteKit الوصول إلى الـ span الجذر (`root`) والـ span الحالي (`current`) عبر حدث (event) الطلب. الـ span الجذر هو المرتبط بالدالة `handle` الجذرية، أما الـ span الحالي فقد يرتبط بـ `handle` أو `load` أو form action أو معالج `+server` أو remote function، بحسب السياق. يمكنك إضافة أي سمات (attribute) تريد تسجيلها إلى هذه الـ spans:

```js
/// file: #lib/authenticate.ts

// @filename: ambient.d.ts
declare module '#lib/auth-core.js' {
	export function getAuthenticatedUser(): Promise<{ id: string }>
}

// @filename: index.js
// ---cut---
import { getRequestEvent } from '$app/server';
import { getAuthenticatedUser } from '#lib/auth-core.js';

async function authenticate() {
	const user = await getAuthenticatedUser();
	const event = getRequestEvent();
	event.tracing.root.setAttribute('userId', user.id);
}
```

## بدء سريع للتطوير [#Development-quickstart]

لعرض أول trace لك، تحتاج إلى إعداد collector محلي. سنستخدم في هذا المثال [Jaeger](https://www.jaegertracing.io/docs/getting-started/) لأنه يوفّر أمر بدء سريعًا وسهل الاستخدام. بعد أن يعمل الـ collector محليًا:

- فعّل الـ tracing كما شُرح سابقًا في ملف `vite.config.js`، وأنشئ الملف `src/instrumentation.server.js` (وسيحمّله SvelteKit تلقائيًا)
- استخدم الـ package manager لتثبيت الـ dependencies التي ستحتاج إليها:
  ```sh
  npm i @opentelemetry/sdk-node @opentelemetry/auto-instrumentations-node @opentelemetry/exporter-trace-otlp-proto import-in-the-middle
  ```
- أنشئ الملف `src/instrumentation.server.js` بالمحتوى التالي:

```js
// @errors: 2307
/// file: src/instrumentation.server.js
import { NodeSDK } from '@opentelemetry/sdk-node';
import { getNodeAutoInstrumentations } from '@opentelemetry/auto-instrumentations-node';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-proto';
import { register } from 'import-in-the-middle/register-hooks.mjs';

register();

const sdk = new NodeSDK({
	serviceName: 'test-sveltekit-tracing',
	traceExporter: new OTLPTraceExporter(),
	instrumentations: [getNodeAutoInstrumentations()]
});

sdk.start();
```

الآن ستبدأ الطلبات على جانب الخادم بتوليد traces، ويمكنك عرضها في وحدة التحكم على الويب الخاصة بـ Jaeger على العنوان [localhost:16686](http://localhost:16686).

> [!NOTE] يسجّل الملف `import-in-the-middle/register-hooks.mjs` الـ loader عبر [`module.registerHooks()`](https://nodejs.org/api/module.html#moduleregisterhooksoptions)، الذي يشغّل الـ hooks بشكل متزامن (synchronous) على خيط التطبيق نفسه. وهذا يتجنب قناة الرسائل بين الخيوط التي كان يتطلبها الإعداد القديم القائم على `module.register()`.
>
> يتطلب الـ loader المتزامن إصدار Node.js 22.22.3 أو أحدث، أو 24.11.1 أو أحدث، أو 25.1.0 أو أحدث، أو 26.0.0 أو أحدث. وترمي `register()` خطأ في إصدارات Node.js الأقدم. إذا احتجت إلى دعمها، فارجع إلى الـ loader غير المتزامن (asynchronous):
>
> ```js
> // @errors: 2307
> /// file: src/instrumentation.server.js
> import { NodeSDK } from '@opentelemetry/sdk-node';
> import { getNodeAutoInstrumentations } from '@opentelemetry/auto-instrumentations-node';
> import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-proto';
> import { register, supportsSyncHooks } from 'import-in-the-middle/register-hooks.mjs';
> import { createAddHookMessageChannel } from 'import-in-the-middle';
> import { register as registerAsync } from 'node:module';
>
> if (supportsSyncHooks()) {
> 	register();
> } else {
> 	const { registerOptions } = createAddHookMessageChannel();
> 	registerAsync('import-in-the-middle/hook.mjs', import.meta.url, registerOptions);
> }
>
> const sdk = new NodeSDK({
> 	serviceName: 'test-sveltekit-tracing',
> 	traceExporter: new OTLPTraceExporter(),
> 	instrumentations: [getNodeAutoInstrumentations()]
> });
>
> sdk.start();
> ```
>
> أُهمل الـ API غير المتزامن `module.register()` في Node.js 25.9.0 ويُصدر تحذيرًا من الإهمال أثناء التشغيل ابتداءً من 26.0.0، لذا فضّل المسار المتزامن كلما سمح به إصدار Node.js لديك.

## `@opentelemetry/api`

يستخدم SvelteKit الـ package المسمّى `@opentelemetry/api` لتوليد الـ spans. وهو مصرّح عنه كـ peer dependency اختياري، حتى لا يتأثر حجم التثبيت ولا الأداء أثناء التشغيل لدى المستخدمين الذين لا يحتاجون إلى الـ traces. وفي معظم الحالات، إذا أعددت تطبيقك لجمع الـ spans الخاصة بـ SvelteKit، فستثبّت مكتبة مثل `@opentelemetry/sdk-node` أو `@vercel/otel`، وهي تعتمد بدورها على `@opentelemetry/api`، فيتحقق بذلك اعتماد SvelteKit عليها أيضًا. وإذا ظهر لك خطأ من SvelteKit يخبرك بأنه لا يجد `@opentelemetry/api`، فقد يكون السبب ببساطة أنك لم تُعدّ جمع الـ traces بعد. أما إذا فعلت ذلك وما زال الخطأ يظهر، فيمكنك تثبيت `@opentelemetry/api` بنفسك.

## محاذير الـ bundling [#Bundling-caveats]

يعمل الـ auto-instrumentation في OpenTelemetry عمومًا باعتراض الـ imports واستبدال الـ exports الخاصة بالـ module بنسخ مزوّدة بالـ instrumentation أو لفّها بها. وهذا ما يفعله `import-in-the-middle` في المثال أعلاه. ولأن الـ exports في الـ modules الخاصة بـ ESM تكون immutable، يجب تثبيت المعترِض قبل تقييم الـ module المراد تزويده بالـ instrumentation. ولهذا السبب يُعدّ `instrumentation.server.js` نقطة دخول خاصة: يرتّب SvelteKit تشغيله قبل أن يستورد شيفرة تطبيقك استيرادًا ديناميكيًا (dynamic). والترتيب المقصود هو:

1. يسجّل `instrumentation.server.js` معترِضًا للمكتبة `my-database-library`
2. يستورد تطبيقك `my-database-library`
3. يلاحظ المعترِض الاستيراد ويُرجع الـ exports المزوّدة بالـ instrumentation

يمكن للـ bundling أن يُخلّ بهذا الترتيب بطريقتين.

الأولى: قد يضع الـ bundler الشيفرة التي يستوردها `instrumentation.server.js` وشيفرة التطبيق في chunk مشترك واحد. وحينئذ قد يؤدي استيراد هذا الـ chunk لتهيئة الـ instrumentation إلى تقييم شيفرة التطبيق قبل تثبيت المعترِض. وبحلول الوقت الذي تُستورد فيه شيفرة التطبيق ديناميكيًا، يكون الـ module قد دخل بالفعل في الـ cache الخاص بـ ESM modules، فيفوت أوان تزويده بالـ instrumentation.

وهناك أيضًا قيد لا مفر منه يشبه معضلة البيضة والدجاجة: فاستيراد [الـ modules من `$app/env/*`](environment-variables) يقيّم الـ module `src/env.js` وكل ما يعتمد عليه. ولهذا لا يستطيع الـ instrumentation اعتراض module يستورده `src/env`، لأن ذلك الـ module المستورد يجب أن يعمل قبل أن يبدأ `instrumentation.server.js`. لذا تجنّب أن تستورد من `src/env.js` أي شيء تحتاج إلى تزويده بالـ instrumentation.

الثانية: قد يضمّن الـ bundler الـ module الذي تريد تزويده بالـ instrumentation أو يحوّله. فمثلًا، قد يستبدل هذا:

```js
// @errors: 2307 example library
import { query } from 'my-database-library';
```

بشيفرة مدمجة مباشرة في chunk خاص بالتطبيق، أو باستيراد مثل `import { query } from './chunks/abc.js'`. وعندها لا يبقى أثناء التشغيل أي استيراد لـ `my-database-library` ليلاحظه المعترِض. كما قد يغيّر الـ tree-shaking وإعادة كتابة الـ exports شكل الـ module بطرق لا يتعرف عليها الـ instrumentation الخاص به في OpenTelemetry.

يجعل SvelteKit الـ package المسمّى `@opentelemetry/api` خارجيًا (external) تلقائيًا، حتى تشترك شيفرة SvelteKit أثناء التشغيل وشيفرة الـ instrumentation لديك في نسخة (instance) الـ module نفسها. وإذا لم تُزوَّد مكتبة أخرى بالـ instrumentation كما هو متوقع، فأخبر Vite أن يستثنيها من الـ bundle الخاص بالخادم:

```js
/// file: vite.config.js
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [sveltekit()],
	ssr: {
		external: ['my-database-library']
	}
});
```

يُبقي جعل الـ package خارجيًا (externalization) على استيراد `my-database-library` كما هو في ناتج الخادم. ثم يحمّل Node.js الـ package أثناء التشغيل، بعد أن يكون `instrumentation.server.js` قد سجّل المعترِض، فتتاح للـ instrumentation فرصة لفّها. اجعل الـ package الذي تزوّده بالـ instrumentation، وأي packages يجب أن تبقى imports الخاصة بها مرئية لذلك الـ instrumentation، خارجية. ولا تجعل ملفات الشيفرة المصدرية للتطبيق خارجية، وتجنّب جعل الـ dependencies خارجية دون تمييز، لأن ذلك قد يغيّر طريقة حلّها ونشرها.

يجب إدراج الـ dependencies اللازمة أثناء التشغيل ضمن `dependencies` لا `devDependencies`، حتى تكون متاحة في التطبيق المنشور. ويعتمد `adapter-node` هذا التمييز أيضًا عند عمل bundle لمخرجات Vite: فهو يُبقي تلقائيًا الـ packages المدرجة في `dependencies`، بما في ذلك imports العميقة الخاصة بها، خارجية عن ذلك الـ bundle النهائي. وقد تظل بحاجة إلى `ssr.external` لمنع Vite من عمل bundle لـ package ما أثناء بناء SSR السابق.

أما الـ adapters الرسمية الأخرى فلا تطبّق بنفسها قاعدة الخارجية القائمة على `dependencies`. فبعض الـ adapters أو منصات النشر تنفّذ خطوة tracing أو bundling خاصة بها، وبعضها الآخر لا يدعم imports الـ packages أثناء التشغيل أصلًا. وفي هذه البيئات قد لا يكفي إعداد `ssr.external` في Vite أو قد لا يكون مدعومًا. راجع توثيق الـ adapter أو المنصة للتأكد من أن الـ dependency يمكن أن يبقى خارجيًا.
