---
title: "خوادم Bun"
---

يحوّل [`adapter-bun`](https://github.com/sveltejs/kit/tree/main/packages/adapter-bun) تطبيق SvelteKit إلى خادم (server) مستقل يعمل على [Bun](https://bun.com/). يستخدم الخادم الناتج `Bun.serve` لمعالجة الطلبات (request)، ويستخدم استجابات `Bun.file` لتقديم الـ assets الخاصة بالعميل (client) والمخرجات التي عُمل لها prerender والملفات التي تُقرأ بالدالة [`read`](https://svelte.dev/docs/kit/$app-server#read) من `$app/server`.

> [!NOTE] يتطلب الإصدار Bun 1.4 أو أحدث.

## الاستخدام [#Usage]

شغّل `npx sv add sveltekit-adapter="adapter:bun"`، أو ثبّت الـ package بالأمر `npm i -D @sveltejs/adapter-bun` ثم أضف الـ adapter إلى ملف `vite.config.js`:

```js
// @errors: 2307 2554
/// file: vite.config.js
import adapter from '@sveltejs/adapter-bun';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		sveltekit({
			adapter: adapter()
		})
	]
});
```

يستدعي الـ adapter الـ API الخاص بالبناء في Bun، لذا يجب أن يعمل البناء نفسه على Bun. يتجاوز الخيار `--bun` السطر الأول (shebang) الذي يشير به Vite إلى Node.js:

```sh
bun run --bun build
```

يُكتب البناء الافتراضي في المجلد `build`. شغّله بهذا الأمر:

```sh
bun ./build
```

لتشغيل التطبيق تحتاج إلى مجلد المخرجات وملف `package.json` الخاص بالمشروع والـ dependencies الخاصة بالإنتاج داخل `node_modules`. يمكنك توليد هذه الـ dependencies بنسخ `package.json` و`bun.lock` ثم تشغيل `bun install --production --frozen-lockfile` (يمكنك تخطي هذه الخطوة إن لم يكن لتطبيقك أي dependencies). أما الـ dependencies الخاصة بالتطوير فتُضمَّن في تطبيقك ضمن الـ bundle. وللتحكم في ما إذا كان package معيّن سيُضمَّن في الـ bundle أو يبقى خارجيًا، ضعه في `devDependencies` أو `dependencies` على الترتيب داخل `package.json`.

تُقدَّم الـ assets الخاصة بالعميل والمخرجات التي عُمل لها prerender قبل أن يصل الطلب إلى SvelteKit. ولا يُعامَل بهذه الطريقة إلا الطلبان `GET` و`HEAD`، أما غيرهما فيكمل طريقه إلى SvelteKit. يحمل كل asset قيمة ETag تُحسب أثناء البناء، فتُعاد مراجعة الطلبات الشرطية باستجابة `304` فارغة. يوفّر Bun أنواع MIME ونطاقات البايتات (byte ranges) للملفات المخزّنة في نظام الملفات، ويدعم الـ streaming دون تحميل كل asset في الذاكرة. وتحصل الملفات الموجودة تحت المجلد `immutable` في SvelteKit على الـ header `Cache-Control: public,max-age=31536000,immutable`.

## الخيارات [#Options]

```js
// @errors: 2307 2554
/// file: vite.config.js
import adapter from '@sveltejs/adapter-bun';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		sveltekit({
			adapter: adapter({
				out: 'build',
				envPrefix: '',
				serverOptions: {
					idleTimeout: 30
				}
			})
		})
	]
});
```

### out

مجلد المخرجات. قيمته الافتراضية `build`.

### precompress

اضبط `precompress: true` لتوليد نسختين بامتدادي `.br` و`.gz` من الـ assets الخاصة بالعميل والمخرجات التي عُمل لها prerender أثناء البناء. يتفاوض الخادم على `Accept-Encoding` مع كل طلب ويفضّل brotli على gzip، وتحمل كل نسخة قيمة ETag خاصة بها. يُتجاهل هذا الخيار إذا ضُبط `buildOptions.compile`، لأن الـ assets المضمّنة تُستورد بمسار الهوية (identity path).

### envPrefix

بادئة (prefix) تُضاف إلى كل متغير بيئة (environment variable) خاص بالنشر ومذكور أدناه. وهذا مفيد حين تتعارض الأسماء بلا بادئة مع متغيرات يديرها مزوّد الاستضافة:

```js
// @errors: 2307
import adapter from '@sveltejs/adapter-bun';
// ---cut---
adapter({ envPrefix: 'MY_APP_' });
```

```sh
MY_APP_HOST=127.0.0.1 MY_APP_PORT=4000 bun ./build
```

عند ضبط بادئة، يفشل الخادم عند بدء التشغيل إن وجد متغير بيئة غير معروف يبدأ بها. وهذا يكشف التعارضات والأخطاء الإملائية.

### serverOptions

قيم افتراضية قابلة للتحويل إلى JSON (serializable) تُمرَّر إلى `Bun.serve`. الخصائص (property) المدعومة هي:

- `hostname`
- `port`
- `unix`
- `reusePort`
- `ipv6Only`
- `idleTimeout`
- `maxRequestBodySize`
- `development`

تتقدم متغيرات البيئة على هذه القيم الافتراضية. وإذا ضُبط Unix socket فإنه يتقدم على `hostname` و`port` و`reusePort` و`ipv6Only`.

يتولى الخادم الناتج `fetch` و`routes` بنفسه. ولا يتيح ضبط `websocket` أو `error` أو TLS أو HTTP/3 أو HTTP/1 عبر `serverOptions`. استخدم تكاملًا مخصصًا مع Bun إذا احتاج تطبيقك إلى خيارات `Bun.serve` هذه.

### buildOptions

يضبط `buildOptions` الاستدعاء `Bun.build` الذي يحوّل الخادم إلى ملف تنفيذي، ولذلك لا يسري إلا عند ضبط `compile`. يقبل الـ adapter الخيارات `sourcemap` و`minify` و`bytecode` و`banner` و`footer` و`drop` و`features` و`optimizeImports` و`external` و`compile`. أما نقطة الدخول (entrypoint) ومجلد المخرجات و`target` في المستوى الأعلى وصيغة الـ module `format` فهي محجوزة. تكون الـ source maps افتراضيًا من النوع `external`؛ اضبط `sourcemap: 'none'` لتعطيلها.

#### الملفات التنفيذية المصرّفة [#Compiled-executables]

اضبط `compile: true` لتوليد ملف تنفيذي واحد في `<out>/server`:

```js
// @errors: 2307
import adapter from '@sveltejs/adapter-bun';
// ---cut---
adapter({
	buildOptions: {
		compile: true
	}
});
```

ابنِه وشغّله دون الحاجة إلى تثبيت بيئة تشغيل (runtime) Bun بشكل منفصل:

```sh
bun run --bun build
./build/server
```

يضمّن الملف التنفيذي شيفرة الخادم والـ assets الخاصة بالعميل والمخرجات التي عُمل لها prerender وبيئة تشغيل Bun نفسها. ويمكن أن تكون قيمة `compile` سلسلة نصية (string) تمثل هدف Bun، فيحتفظ الملف باسمه الافتراضي `server`، أو كائنًا (object) يحمل الخيارات. لتغيير اسم الملف التنفيذي أو لإنشائه لنظام تشغيل آخر (cross-compile)، مرّر كائن خيارات:

```js
// @errors: 2307
import adapter from '@sveltejs/adapter-bun';
// ---cut---
adapter({
	out: 'dist',
	buildOptions: {
		compile: {
			outfile: 'application',
			target: 'bun-linux-x64'
		},
		minify: true,
		bytecode: true,
		sourcemap: 'linked'
	}
});
```

ناتج هذا المثال هو `dist/application`. أما أهداف المنصات والـ dependencies الأصلية (native) والقيود الأخرى فتتبع [قواعد Bun في تصريف الملفات التنفيذية](https://bun.com/docs/compiler/executables).

تُضمَّن الـ dependencies الخاصة بالإنتاج داخل الملفات التنفيذية، إذ لا يوجد `node_modules` تُحَل منه. وإذا أردت أن يُحَل package ما من `node_modules` أثناء التشغيل، فأدرجه في `external` واضبط `compile: { autoloadPackageJson: true }`. أما الـ packages التي تقرأ ملفات بالنسبة إلى موقعها، مثل `jsdom`، فلا تعمل إلا بهذه الطريقة.

## متغيرات البيئة [#Environment-variables]

يحمّل Bun ملفات `.env` تلقائيًا. إذا ضُبط `envPrefix`، فأضف تلك البادئة إلى اسم كل متغير بيئة (environment variable) في هذا القسم.

### المستمع [#Listener]

يضبط `HOST` و`PORT` مستمع (listener) TCP. وإذا لم تُحدَّد أي منهما ولم توجد قيمة افتراضية في `serverOptions`، يستمع الخادم على المنفذ `3000`.

```sh
HOST=127.0.0.1 PORT=4000 bun ./build
```

يحدد `SOCKET_PATH` Unix domain socket بدلًا من ذلك. وعند وجوده تُتجاهل الخيارات التي تخص TCP فقط:

```sh
SOCKET_PATH=/tmp/sveltekit.sock bun ./build
```

يفعّل `REUSE_PORT` الخيار `reusePort` في Bun، ويفعّل `IPV6_ONLY` الخيار `ipv6Only`. تقبل المتغيرات المنطقية (boolean) القيم `1` و`true` و`yes` و`on`، أو `0` و`false` و`no` و`off`، بغض النظر عن حالة الأحرف.

### حدود الطلبات والتشخيص [#Request-limits-and-diagnostics]

يتحكم `BODY_SIZE_LIMIT` في `maxRequestBodySize` الخاص بـ `Bun.serve`. وقيمته الافتراضية `512K`. يجب أن تُحَل القيمة إلى عدد صحيح من البايتات، ويمكن أن تحمل اللاحقة (suffix) الثنائية `K` أو `M` أو `G` بحروف كبيرة أو صغيرة، مثل `768K` أو `1.5M`. تعطّل القيمة `Infinity` الحد.

يضبط `CONNECTION_IDLE_TIMEOUT` مهلة الخمول لكل طلب في Bun بالثواني. يجب أن يكون عددًا صحيحًا من `0` إلى `255`، وتعطّل القيمة `0` المهلة. يعطّل الـ handler الناتج المهلة للاستجابات التي يبدأ نوع محتواها بـ `text/event-stream`، ويضيف أيضًا الـ header `X-Accel-Buffering: no`. وليس اسمه `IDLE_TIMEOUT` عن قصد، فهذا الاسم يعني في adapter-node شيئًا مختلفًا (إيقاف الخادم بعد N ثانية دون طلبات).

يفعّل `DEVELOPMENT` صفحات الأخطاء الخاصة بوضع التطوير في Bun. وقيمته الافتراضية `false` في الخادم الناتج.

### الـ origin العام خلف proxy [#Public-origin-behind-a-proxy]

إذا ضُبط [`paths.origin`](@sveltejs-kit-vite#paths)، أو عُيّن متغير البيئة `ORIGIN` أثناء التشغيل، فإن هذه القيمة هي الـ origin الموثوق به لكل طلب. وإلا فإن الـ adapter يستخرج المضيف من الـ header المسمّى `Host` ويفترض أن البروتوكول `https`، لأن عمليات النشر في الإنتاج تنهي اتصال TLS عادةً قبل أن يصل الطلب إلى الخادم. اضبط `paths.origin` أو `ORIGIN` أو `PROTOCOL_HEADER` إذا كان هذا الافتراض خاطئًا، كأن تقدّم التطبيق عبر HTTP العادي مباشرةً.

خلف reverse proxy موثوق، تسمّي `PROTOCOL_HEADER` و`HOST_HEADER` و`PORT_HEADER` الـ headers التي تحمل البروتوكول والمضيف والمنفذ العامة:

```sh
PROTOCOL_HEADER=x-forwarded-proto \
HOST_HEADER=x-forwarded-host \
PORT_HEADER=x-forwarded-port \
bun ./build
```

يجب أن يحتوي الـ header الخاص بالبروتوكول على `http` أو `https` دون نقطتين. ويجب أن يحتوي الـ header الخاص بالمنفذ على رقم. تؤدي القيم غير الصالحة إلى استجابة `400 Bad Request`. أما الـ header الموجود لكنه فارغ فيُتجاهل ويُستخدم البديل الاحتياطي (fallback).

> [!CAUTION] لا تثق بالـ forwarded headers إلا إذا كانت الطلبات لا تصل إلى الخادم إلا عبر proxy تتحكم فيه. فالعميل الذي يتصل مباشرةً يستطيع انتحال هذه الـ headers.

### عناوين العملاء خلف proxy [#Client-addresses-behind-a-proxy]

تستخدم [`event.getClientAddress()`](https://svelte.dev/docs/kit/@sveltejs-kit#RequestEvent) افتراضيًا `server.requestIP(request).address`. اضبط `ADDRESS_HEADER` على اسم header خاص بـ proxy موثوق عندما يكون الطرف المتصل مباشرةً هو proxy:

```sh
ADDRESS_HEADER=true-client-ip bun ./build
```

وعند استخدام `x-forwarded-for`، اضبط أيضًا `XFF_DEPTH` على عدد الـ proxies الموثوقة. العمق الافتراضي `1`، ويختار الـ adapter من الجهة اليمنى للقائمة المفصولة بفواصل، حتى لا تغيّر القيم التي يضيفها العميل على اليسار النتيجة الموثوقة:

```sh
ADDRESS_HEADER=x-forwarded-for XFF_DEPTH=2 bun ./build
```

يجب أن تكون `XFF_DEPTH` عددًا صحيحًا لا يقل عن `1`. وترمي `getClientAddress()` خطأً إذا كان الـ header المضبوط غائبًا أو احتوت على عناوين أقل من العمق المضبوط.

## الـ Platform API [#Platform-API]

تكشف الخاصية `platform` في حدث الطلب (event) نسخة (instance) خادم Bun:

```js
/** @type {import('./$types').RequestHandler} */
export function GET({ getClientAddress, platform }) {
	return Response.json({
		address: getClientAddress(),
		serverId: platform.server.id,
		pendingRequests: platform.server.pendingRequests,
		pendingWebSockets: platform.server.pendingWebSockets
	});
}
```

## الإيقاف السلس [#Graceful-shutdown]

عند وصول `SIGINT` أو `SIGTERM`، يستدعي الخادم الناتج `server.stop()`. يتوقف Bun عن قبول اتصالات جديدة، وينتظر الـ adapter انتهاء الطلبات المعلّقة ثم يُصدر حدثًا (event) على مستوى العملية باسم `sveltekit:shutdown` مع اسم الإشارة:

```js
process.on('sveltekit:shutdown', async (reason) => {
	await jobs.stop();
	await db.close();
});
```

تُغلَق الاتصالات التي ما زالت مفتوحة بعد `SHUTDOWN_TIMEOUT` ثانية بالقوة، فلا تستطيع الاتصالات الخاملة، مثل تدفقات الأحداث (event stream) المفتوحة، أن تؤخر الإيقاف إلى ما لا نهاية. يجب أن تكون القيمة عددًا صحيحًا غير سالب، وقيمتها الافتراضية `30`.

إرسال إشارة إيقاف ثانية يُجبر العملية على الخروج بالحالة `1`.
