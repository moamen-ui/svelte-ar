---
title: "خوادم Node"
---

لتوليد خادم (server) Node مستقل، استخدم [`adapter-node`](https://github.com/sveltejs/kit/tree/main/packages/adapter-node).

وهناك طريقة سريعة للبدء، وهي نشر مشروع باستخدام [قالب Railway الرسمي](https://railway.com/deploy/svelte-kit) الخاص بـ SvelteKit.

## الاستخدام [#Usage]

شغّل [`npx sv add sveltekit-adapter="adapter:node"`](/docs/cli/sveltekit-adapter)، أو ثبّت الـ adapter بالأمر `npm i -D @sveltejs/adapter-node` وأضفه إلى `vite.config.js`:

```js
// @errors: 2307 2554
/// file: vite.config.js
import adapter from '@sveltejs/adapter-node';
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

## النشر [#Deploying]

ابنِ تطبيقك أولًا بالأمر `npm run build`. سينشئ هذا خادم (server) الإنتاج في مجلد المخرجات المحدَّد في خيارات الـ adapter، وهو `build` افتراضيًا.

ستحتاج إلى مجلد المخرجات، وملف `package.json` الخاص بالمشروع، والـ dependencies الخاصة بالإنتاج في `node_modules` لتشغيل التطبيق. يمكن توليد الـ dependencies الخاصة بالإنتاج بنسخ `package.json` و`package-lock.json` ثم تشغيل `npm ci --omit dev` (ويمكنك تخطي هذه الخطوة إذا لم يكن لتطبيقك أي dependencies). بعد ذلك يمكنك تشغيل تطبيقك بهذا الأمر:

```sh
node build
```

تُضمَّن الـ dependencies الخاصة بالتطوير داخل تطبيقك باستخدام [Rolldown](https://rolldown.rs/). وللتحكم في ما إذا كان الـ package المعيّن سيُضمَّن في الـ bundle أم سيبقى خارجيًا (externalised)، ضعه في `devDependencies` أو `dependencies` على التوالي داخل `package.json`.

تُخدَّم الـ assets الخاصة بالعميل (client) والمخرجات التي عُمل لها prerender من قائمة ملفات سُجّلت أثناء البناء.

### ضغط الاستجابات [#Compressing-responses]

ستحتاج عادةً إلى ضغط الاستجابات (response) الصادرة من الخادم (server). وإذا كنت تنشر خادمك أصلًا خلف reverse proxy لأغراض SSL أو موازنة الأحمال (load balancing)، فعادةً ما يكون الأداء أفضل إن تولّت تلك الطبقة الضغط أيضًا، لأن Node.js يعمل بخيط واحد (single-threaded).

أما إذا كنت تبني [خادمًا مخصصًا](#Custom-server) وتريد فعلًا إضافة middleware للضغط فيه، فننصح باستخدام [`@polka/compression`](https://www.npmjs.com/package/@polka/compression)، لأن SvelteKit يعمل stream للاستجابات، أما الـ package الأكثر شيوعًا `compression` فلا يدعم الـ streaming وقد يسبّب أخطاء عند استخدامه.

## متغيرات البيئة [#Environment-variables]

في `dev` و`preview`، يقرأ SvelteKit متغيرات البيئة (environment variable) من ملف `.env` لديك (أو `.env.local` أو `.env.[mode]`، [بحسب ما يحدده Vite](https://vitejs.dev/guide/env-and-mode.html#env-files)).

في الإنتاج، _لا_ تُحمَّل ملفات `.env` تلقائيًا. ولتحميلها، استخدم الخيار [`--env-file`](https://nodejs.org/en/learn/command-line/how-to-read-environment-variables-from-nodejs) عند تشغيل التطبيق المبني:

```sh
node +++--env-file=.env+++ build
```

### `PORT` و`HOST` و`SOCKET_PATH` [#PORT-HOST-and-SOCKET_PATH]

يقبل الخادم (server) افتراضيًا الاتصالات على العنوان `0.0.0.0` عبر المنفذ 3000. ويمكن تخصيصهما بمتغيري البيئة `PORT` و`HOST`:

```sh
HOST=127.0.0.1 PORT=4000 node build
```

وبدلًا من ذلك، يمكن ضبط الخادم ليقبل الاتصالات على مسار socket محدد. وعند فعل ذلك باستخدام متغير البيئة `SOCKET_PATH`، يُتجاهل المتغيران `HOST` و`PORT`.

```sh
SOCKET_PATH=/tmp/socket node build
```

### `PROTOCOL_HEADER` و`HOST_HEADER` و`PORT_HEADER` [#PROTOCOL_HEADER-HOST_HEADER-and-PORT_HEADER]

لا يوفّر HTTP لـ SvelteKit طريقة موثوقة لمعرفة الـ URL المطلوب حاليًا. فافتراضيًا يشتق SvelteKit الـ origin من الـ header المسمّى `host` في الطلب (request) (ومن البروتوكول `https` إذا لم يُضبط `PROTOCOL_HEADER`).

وإذا كان تطبيقك يُخدَّم من origin غير معروف وقت وصول الطلب — مثلًا لأنه خلف reverse proxy لا يمرّر الـ header المسمّى `host`، أو لأنك تريد استخدام origin معتمد في فحوصات CSRF يختلف عن مضيف الطلب — فيمكنك ضبط الخيار [`paths.origin`](@sveltejs-kit-vite#paths) في `vite.config.js`:

```js
// @errors: 2307
/// file: vite.config.js
import adapter from '@sveltejs/adapter-node';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		sveltekit({
			adapter: adapter(),
			paths: {
				origin: 'https://my.site'
			}
		})
	]
});
```

وعندما لا يكون `paths.origin` مضبوطًا (وهذا هو الوضع الافتراضي)، يستخدم `adapter-node` قيمة متغير البيئة `ORIGIN` إن وُجدت وقت التشغيل (runtime):

```sh
ORIGIN=https://my.site node build
```

وإلا فإنه يشتق الـ origin من الطلب — باستخدام الـ header المسمّى `host` (و`PROTOCOL_HEADER`/`PORT_HEADER` إن ضُبطا) — ويضبط `request.url` وفقًا لذلك. أما إذا كان `paths.origin` مضبوطًا، فتُستخدم قيمته بوصفها الـ origin الذاتي الموثوق في فحوصات CSRF على إرسال النماذج (form) واستدعاءات الـ remote functions، وبوصفها قيمة `url.origin` أثناء الـ prerendering.

وبدلًا من ذلك، يمكنك تحديد headers تخبر SvelteKit ببروتوكول الطلب ومضيفه، ليبني منهما الـ origin URL:

```sh
PROTOCOL_HEADER=x-forwarded-proto HOST_HEADER=x-forwarded-host node build
```

> [!NOTE] الـ headers المسمّاة [`x-forwarded-proto`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/X-Forwarded-Proto) و[`x-forwarded-host`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/X-Forwarded-Host) هي headers قياسية بحكم الواقع (de facto standard) تمرّر البروتوكول والمضيف الأصليين عند استخدام reverse proxy (مثل موازنات الأحمال والـ CDNs). لا تضبط هذه المتغيرات (variable) إلا إذا كان خادمك خلف reverse proxy موثوق؛ وإلا أمكن للعملاء انتحال هذه الـ headers.
>
> وإذا كنت تستضيف الـ proxy على منفذ غير قياسي وكان يدعم `x-forwarded-port`، فيمكنك أيضًا ضبط `PORT_HEADER=x-forwarded-port`.

وإذا لم يستطع `adapter-node` تحديد الـ URL الخاص بنشرك تحديدًا صحيحًا، فقد يظهر لك هذا الخطأ عند استخدام [الـ form actions](form-actions):

> الخطأ: Cross-site POST form submissions are forbidden

### `ADDRESS_HEADER` و`XFF_DEPTH` [#ADDRESS_HEADER-and-XFF_DEPTH]

يتضمن الكائن (object) [`RequestEvent`](@sveltejs-kit#RequestEvent) الممرَّر إلى الـ hooks والـ endpoints دالة (function) اسمها `event.getClientAddress()` تُرجع عنوان IP الخاص بالعميل (client). وهذا العنوان هو `remoteAddress` المتصل افتراضيًا. فإذا كان خادمك خلف proxy واحد أو أكثر (مثل موازن أحمال)، فستحتوي هذه القيمة على عنوان IP لأقرب proxy إلى خادمك بدلًا من عنوان العميل، ولذلك نحتاج إلى تحديد `ADDRESS_HEADER` ليُقرأ العنوان منه:

```sh
ADDRESS_HEADER=True-Client-IP node build
```

> [!NOTE] يسهل انتحال الـ headers. وكما في `PROTOCOL_HEADER` و`HOST_HEADER`، عليك [أن تعرف ما تفعله](https://adam-p.ca/blog/2022/03/x-forwarded-for/) قبل ضبطها.

إذا كان `ADDRESS_HEADER` هو `X-Forwarded-For`، فستحتوي قيمة الـ header على قائمة عناوين IP مفصولة بفواصل. وينبغي أن يحدد متغير البيئة `XFF_DEPTH` عدد الـ proxies الموثوقة التي تقع أمام خادمك. فمثلًا، إذا كان هناك ثلاثة proxies موثوقة، فسيمرّر الـ proxy الثالث عناوين الاتصال الأصلي والـ proxy الأول والثاني:

```
<client address>, <proxy 1 address>, <proxy 2 address>
```

تطلب منك بعض الأدلة قراءة العنوان الأيسر، لكن هذا يجعلك [عرضة للانتحال](https://adam-p.ca/blog/2022/03/x-forwarded-for/):

```
<spoofed address>, <client address>, <proxy 1 address>, <proxy 2 address>
```

أما نحن فنقرأ من _اليمين_، مع مراعاة عدد الـ proxies الموثوقة. وفي هذه الحالة سنستخدم `XFF_DEPTH=3`.

> [!NOTE] إذا احتجت إلى قراءة العنوان الأيسر بدلًا من ذلك (ولا يهمك الانتحال) — مثلًا لتقديم خدمة تحديد الموقع الجغرافي، حيث يكون المهم أن يكون عنوان IP _حقيقيًا_ لا _موثوقًا_ — فيمكنك فعل ذلك بفحص الـ header المسمّى `x-forwarded-for` داخل تطبيقك.

### `BODY_SIZE_LIMIT`

الحد الأقصى لحجم جسم الطلب (request body) المقبول بالبايت، بما في ذلك أثناء الـ streaming. ويمكن أيضًا تحديد الحجم بلاحقة (suffix): `K` للكيلوبايت أو `M` للميغابايت أو `G` للغيغابايت. مثلًا `512K` أو `1M`. والقيمة الافتراضية 512kb. يمكنك تعطيل هذا الخيار بالقيمة `Infinity` (أو 0 في الإصدارات الأقدم من الـ adapter)، ثم تنفيذ فحص مخصص في [`handle`](hooks#handle) إن احتجت إلى شيء أكثر تقدمًا.

### `SHUTDOWN_TIMEOUT`

عدد الثواني التي ينتظرها الخادم قبل إغلاق أي اتصالات متبقية بالقوة بعد تلقّي الإشارة `SIGTERM` أو `SIGINT`. القيمة الافتراضية `30`. يستدعي الـ adapter داخليًا الدالة (function) [`closeAllConnections`](https://nodejs.org/api/http.html#servercloseallconnections). انظر قسم [الإيقاف التدريجي](#Graceful-shutdown) لمزيد من التفاصيل.

### `IDLE_TIMEOUT`

عند استخدام systemd socket activation، يحدد `IDLE_TIMEOUT` عدد الثواني التي يدخل بعدها التطبيق في السكون تلقائيًا إذا لم يتلقَّ أي طلبات. وإذا لم يُضبط، يعمل التطبيق باستمرار. انظر قسم [الـ socket activation](#Socket-activation) لمزيد من التفاصيل.

### `KEEP_ALIVE_TIMEOUT` و`HEADERS_TIMEOUT` [#KEEP_ALIVE_TIMEOUT-and-HEADERS_TIMEOUT]

عدد الثواني الخاص بكل من [`keepAliveTimeout`](https://nodejs.org/api/http.html#serverkeepalivetimeout) و[`headersTimeout`](https://nodejs.org/api/http.html#serverheaderstimeout).

## الخيارات [#Options]

يمكن ضبط الـ adapter بعدة خيارات:

```js
// @errors: 2307 2554
/// file: vite.config.js
import adapter from '@sveltejs/adapter-node';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		sveltekit({
			adapter: adapter({
				// default options are shown
				out: 'build',
				precompress: true,
				envPrefix: ''
			})
		})
	]
});
```

### out

المجلد الذي يُبنى فيه الخادم (server). قيمته الافتراضية `build` — أي أن الأمر `node build` سيشغّل الخادم محليًا بعد إنشائه.

### precompress

يولّد نسختين `.br` و`.gz` من الـ assets الخاصة بالعميل (client) والمخرجات التي عُمل لها prerender أثناء البناء. ويتفاوض الخادم على `Accept-Encoding` في كل طلب، مفضّلًا brotli على gzip، وتحمل كل نسخة ETag خاصًا بها. وقيمته الافتراضية `true`.

### envPrefix

إذا احتجت إلى تغيير أسماء متغيرات البيئة (environment variable) المستخدمة في ضبط النشر (مثلًا لتجنب التعارض مع متغيرات بيئة لا تتحكم فيها)، فيمكنك تحديد بادئة (prefix):

```js
envPrefix: 'MY_CUSTOM_';
```

```sh
MY_CUSTOM_HOST=127.0.0.1 \
MY_CUSTOM_PORT=4000 \
node build
```

## الإيقاف التدريجي [#Graceful-shutdown]

يوقف `adapter-node` خادم (server) HTTP تدريجيًا افتراضيًا عند تلقّي الإشارة `SIGTERM` أو `SIGINT`. وسيفعل ما يلي:

1. يرفض الطلبات (request) الجديدة ([`server.close`](https://nodejs.org/api/http.html#serverclosecallback))
2. وينتظر انتهاء الطلبات التي وصلت فعلًا ولم تتلقَّ استجابة (response) بعد، ويغلق الاتصالات حالما تصبح خاملة ([`server.closeIdleConnections`](https://nodejs.org/api/http.html#servercloseidleconnections))
3. وأخيرًا، يغلق أي اتصالات متبقية ما زالت نشطة بعد مرور [`SHUTDOWN_TIMEOUT`](#Environment-variables-SHUTDOWN_TIMEOUT) ثانية ([`server.closeAllConnections`](https://nodejs.org/api/http.html#servercloseallconnections))

> [!NOTE] إذا أردت تخصيص هذا السلوك فيمكنك استخدام [خادم مخصص](#Custom-server).

يمكنك الاستماع إلى الحدث (event) `sveltekit:shutdown` الذي يُطلَق بعد أن يغلق خادم HTTP كل الاتصالات. وعلى خلاف الحدث `exit` في Node، يدعم الحدث `sveltekit:shutdown` العمليات غير المتزامنة (asynchronous)، ويُطلَق دائمًا عند إغلاق كل الاتصالات حتى لو كان الخادم ما زال لديه عمل معلّق، مثل اتصالات قاعدة البيانات المفتوحة.

```js
// @errors: 2304
process.on('sveltekit:shutdown', async (reason) => {
	await jobs.stop();
	await db.close();
});
```

يأخذ المعامل (parameter) `reason` إحدى القيم التالية:

- `SIGINT` - بدأ الإيقاف بسبب إشارة `SIGINT`
- `SIGTERM` - بدأ الإيقاف بسبب إشارة `SIGTERM`
- `IDLE` - بدأ الإيقاف بسبب [`IDLE_TIMEOUT`](#Environment-variables-IDLE_TIMEOUT)

## الـ socket activation [#Socket-activation]

تستخدم معظم أنظمة التشغيل لينكس اليوم مدير عمليات حديث اسمه systemd لتشغيل الخادم (server) وتشغيل الخدمات وإدارتها. ويمكنك ضبط خادمك ليخصّص socket ويشغّل تطبيقك ويوسّع نطاقه عند الطلب. ويسمى هذا [socket activation](https://0pointer.de/blog/projects/socket-activated-containers.html). في هذه الحالة، سيمرّر نظام التشغيل متغيري بيئة (environment variable) إلى تطبيقك — `LISTEN_PID` و`LISTEN_FDS`. وسيستمع الـ adapter عندها على واصف الملف (file descriptor) رقم 3 الذي يشير إلى socket unit خاص بـ systemd عليك إنشاؤه.

> [!NOTE] ما زال بإمكانك استخدام [`envPrefix`](#Options-envPrefix) مع systemd socket activation. أما `LISTEN_PID` و`LISTEN_FDS` فيُقرآن دائمًا دون بادئة.

للاستفادة من socket activation، اتبع الخطوات التالية.

1. شغّل تطبيقك بوصفه [systemd service](https://www.freedesktop.org/software/systemd/man/latest/systemd.service.html). يمكن تشغيله مباشرة على النظام المضيف أو داخل container (باستخدام Docker أو systemd portable service مثلًا). وإذا مرّرت إلى تطبيقك متغير البيئة [`IDLE_TIMEOUT`](#Environment-variables-IDLE_TIMEOUT) أيضًا، فسيتوقف تدريجيًا إذا لم تصله طلبات (request) خلال `IDLE_TIMEOUT` ثانية. وسيشغّل systemd تطبيقك تلقائيًا من جديد عند وصول طلبات جديدة.

```ini
/// file: /etc/systemd/system/myapp.service
[Service]
Environment=NODE_ENV=production IDLE_TIMEOUT=60
ExecStart=/usr/bin/node /usr/bin/myapp/build
```

2. أنشئ [socket unit](https://www.freedesktop.org/software/systemd/man/latest/systemd.socket.html) مرافقًا. يقبل الـ adapter socket واحدًا فقط.

```ini
/// file: /etc/systemd/system/myapp.socket
[Socket]
ListenStream=3000

[Install]
WantedBy=sockets.target
```

3. تأكد من أن systemd يتعرّف على كلتا الـ units بتشغيل `sudo systemctl daemon-reload`. ثم فعّل الـ socket عند الإقلاع وابدأه فورًا بالأمر `sudo systemctl enable --now myapp.socket`. وسيبدأ التطبيق تلقائيًا بعد ذلك عند وصول أول طلب إلى `localhost:3000`.

## خادم مخصص [#Custom-server]

يحتوي مجلد البناء على نقطتي دخول (entry points) هما `index.js` و`handler.js`. وتشغيل `index.js` — مثل `node build` إذا كنت تستخدم مجلد البناء الافتراضي — سيبدأ خادمًا (server) على المنفذ المضبوط.

وبدلًا من ذلك، يمكنك استيراد الملف `handler.js`، وهو يصدّر handler مناسبًا للاستخدام مع [Express](https://github.com/expressjs/express) أو [Connect](https://github.com/senchalabs/connect) أو [Polka](https://github.com/lukeed/polka) (أو حتى مع [`http.createServer`](https://nodejs.org/dist/latest/docs/api/http.html#httpcreateserveroptions-requestlistener) المدمجة)، ثم إعداد خادمك الخاص:

```js
// @errors: 2307 7006
/// file: my-server.js
import { handler } from './build/handler.js';
import express from 'express';

const app = express();

// add a route that lives separately from the SvelteKit app
app.get('/healthcheck', (req, res) => {
	res.end('ok');
});

// let SvelteKit handle everything else, including serving prerendered pages and static assets
app.use(handler);

app.listen(3000, () => {
	console.log('listening on port 3000');
});
```

> [!NOTE] عند استخدام `handler.js` في خادم مخصص، لا تسري إلا متغيرات البيئة (environment variable) التي يقرؤها الـ handler نفسه: `PROTOCOL_HEADER` و`HOST_HEADER` و`PORT_HEADER` و`ADDRESS_HEADER` و`XFF_DEPTH` و`BODY_SIZE_LIMIT`.
>
> أما المتغيرات (variable) الخاصة بالـ lifecycle للخادم (`PORT` و`HOST` و`SOCKET_PATH` و`SHUTDOWN_TIMEOUT` و`IDLE_TIMEOUT` و`KEEP_ALIVE_TIMEOUT` و`HEADERS_TIMEOUT` و`LISTEN_PID` و`LISTEN_FDS`) فلا يعمل بها إلا الخادم الافتراضي الذي يشغّله `node build`. نفّذها بنفسك في الخادم المخصص إذا احتجت إلى السلوك نفسه — فالـ snippet أعلاه، مثلًا، يستمع على المنفذ `3000` المكتوب فيه مباشرةً بغض النظر عن `PORT`.
