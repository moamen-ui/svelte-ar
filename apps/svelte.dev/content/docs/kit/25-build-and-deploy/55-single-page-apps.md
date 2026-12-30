---
title: "تطبيقات الصفحة الواحدة (SPA)"
---

يمكنك تحويل تطبيق SvelteKit إلى SPA، أي تطبيق صفحة واحدة، يُعرض بالكامل على العميل (client) بتحديد _صفحة احتياطية (fallback)_. تُقدَّم هذه الصفحة لأي URL لا يمكن تقديمه بوسيلة أخرى، كإرجاع صفحة عُمل لها prerender.

> [!NOTE] لوضع الـ SPA أثر سلبي كبير في الأداء، لأنه يفرض عدة رحلات ذهاب وإياب عبر الشبكة (لمستند HTML الفارغ، ثم لـ JavaScript، ثم لأي بيانات تحتاجها الصفحة) قبل أن يظهر المحتوى. وما لم تكن تقدّم التطبيق من شبكة محلية (مثل تطبيق جوال يغلّف SPA مقدَّمًا محليًا)، فسيتأخر بدء التشغيل، خاصةً مع زمن التأخير (latency) في الأجهزة المحمولة. كما يضر بـ SEO، إذ تُخفَّض مرتبة هذه المواقع غالبًا بسبب الأداء (فاحتمال رسوب الـ SPAs في [Core Web Vitals](https://web.dev/explore/learn-core-web-vitals) أعلى بكثير)، وتستبعدها محركات البحث التي لا تعرض JS، وتقلّ وتيرة تحديث موقعك لدى المحركات التي تعرضه. وأخيرًا يجعل تطبيقك غير متاح للمستخدمين إذا فشل JavaScript أو عُطّل (وهذا يحدث [أكثر مما تظن](https://kryogenix.org/code/browser/everyonehasjs.html)).
>
> يمكنك تفادي هذه العيوب بعمل [prerender](#Prerendering-individual-pages) لأكبر عدد ممكن من الصفحات عند استخدام وضع SPA (خاصةً صفحتك الرئيسية). وإذا استطعت عمل prerender لكل الصفحات، فيمكنك ببساطة استخدام [توليد المواقع الثابتة](adapter-static) بدلًا من SPA. وإلا ففكّر جديًا في استخدام adapter يدعم الـ server-side rendering. لدى SvelteKit adapters مدعومة رسميًا لعدة مزوّدين، ولهم باقات مجانية سخية.

## الاستخدام [#Usage]

أولًا، عطّل الـ SSR للصفحات التي لا تريد عمل prerender لها. ستُقدَّم هذه الصفحات عبر الصفحة الاحتياطية (fallback)؛ فمثلًا، لتقديم كل الصفحات عبرها افتراضيًا يمكنك تحديث الـ layout الجذر كما يلي. وينبغي أن [تعيد تفعيل الـ prerendering لصفحات ومجلدات بعينها](#Prerendering-individual-pages) حيثما أمكن.
```js
/// file: src/routes/+layout.js
export const ssr = false;
```

إذا لم يكن لديك أي منطق على الخادم (server) (أي ملفات `+page.server.js` أو `+layout.server.js` أو `+server.js`)، فيمكنك استخدام [`adapter-static`](adapter-static) لإنشاء الـ SPA. ثبّته بالأمر `npm i -D @sveltejs/adapter-static` وأضفه إلى `vite.config.js` مع الخيار `fallback`:

```js
// @errors: 2307
/// file: vite.config.js
import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		sveltekit({
			adapter: adapter({
				fallback: '200.html' // may differ from host to host
			})
		})
	]
});
```

الصفحة الاحتياطية `fallback` هي صفحة HTML ينشئها SvelteKit من قالب الصفحة لديك (مثل `app.html`)، وتحمّل تطبيقك وتنتقل إلى الـ route الصحيح. على سبيل المثال، تتيح لك [Surge](https://surge.sh/help/adding-a-200-page-for-client-side-routing)، وهي استضافة ويب ثابتة (static)، إضافة ملف `200.html` يعالج أي طلبات لا تطابق الـ assets الثابتة ولا صفحات عُمل لها prerender.

وقد تكون في بعض الاستضافات شيئًا آخر تمامًا، فراجع توثيق منصتك. نوصي بتجنب `index.html` إن أمكن، لأنه قد يتعارض مع الـ prerendering.

> [!NOTE] لاحظ أن الصفحة الاحتياطية تحتوي دائمًا على مسارات assets مطلقة (أي تبدأ بـ `/` لا بـ `.`) أيًّا كانت قيمة [`paths.relative`](@sveltejs-kit-vite#paths)، لأنها تُستخدم للرد على طلبات مسارات اعتباطية.

## عمل prerender لصفحات بعينها [#Prerendering-individual-pages]

إذا أردت عمل prerender لصفحات معيّنة، فيمكنك إعادة تفعيل `ssr` مع `prerender` لتلك الأجزاء فقط من تطبيقك:

```js
/// file: src/routes/my-prerendered-page/+page.js
export const prerender = true;
export const ssr = true;
```

لن تحتاج إلى خادم Node ولا إلى خادم قادر على تشغيل JavaScript لنشر هذه الصفحة. فهي لا تُعرض على الخادم إلا أثناء بناء مشروعك، بغرض إخراج صفحة `.html` يمكن تقديمها من أي استضافة ثابتة للويب.

## Apache

لتشغيل SPA على [Apache](https://httpd.apache.org/)، أضف الملف `static/.htaccess` لتوجيه الطلبات إلى الصفحة الاحتياطية:

```
<IfModule mod_rewrite.c>
	RewriteEngine On
	RewriteBase /
	RewriteRule ^200\.html$ - [L]
	RewriteCond %{REQUEST_FILENAME} !-f
	RewriteCond %{REQUEST_FILENAME} !-d
	RewriteRule . /200.html [L]
</IfModule>
```
