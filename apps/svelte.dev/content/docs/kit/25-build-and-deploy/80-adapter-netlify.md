---
title: Netlify
---

للنشر على Netlify، استخدم [`adapter-netlify`](https://github.com/sveltejs/kit/tree/main/packages/adapter-netlify).

يُثبَّت هذا الـ adapter افتراضيًا عند استخدام [`adapter-auto`](adapter-auto)، لكن إضافته إلى مشروعك تتيح لك ضبط الخيارات الخاصة بـ Netlify.

## الاستخدام [#Usage]

شغّل [`npx sv add sveltekit-adapter="adapter:netlify"`](/docs/cli/sveltekit-adapter)، أو ثبّت الـ package بالأمر `npm i -D @sveltejs/adapter-netlify` ثم أضف الـ adapter إلى ملف `vite.config.js`:

```js
// @errors: 2307
/// file: vite.config.js
import adapter from '@sveltejs/adapter-netlify';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		sveltekit({
			adapter: adapter({
				// See below for an explanation of these options
				edge: false,
				nodeVersion: 'nodejs24.x',
				split: false,
				publish: 'build'
			})
		})
	]
});
```

## الخيارات [#Options]

### `edge`

إذا كانت قيمته `true`، فسيُنشر تطبيقك على هيئة [Netlify Edge Function](https://docs.netlify.com/build/edge-functions/overview/) بدلًا من الدالة (function) العادية المعتمدة على Node.

لا يمكن الجمع بينه وبين الخيار `nodeVersion`.

### `nodeVersion`

[إصدار Node.js](https://docs.netlify.com/build/functions/configuration/#nodejs-version-for-runtime) المستخدم للـ serverless function. والقيمتان المدعومتان هما `'nodejs22.x'` و`'nodejs24.x'`.

لا يمكن الجمع بينه وبين `edge: true`.

### `split`

إذا كانت قيمته `true`، فسيُقسَّم تطبيقك إلى عدة دوال (function) بدلًا من دالة واحدة للتطبيق كله.

### `publish`

المجلد الذي تُكتب فيه الصفحات التي عُمل لها prerender والـ assets الثابتة (static)، أي محتويات `static` إضافةً إلى ملفات JS وCSS الخاصة بالعميل (client) التي يولّدها SvelteKit. قيمته الافتراضية `build`.

## بدائل Netlify لوظائف SvelteKit [#Netlify-alternatives-to-SvelteKit-functionality]

يمكنك بناء تطبيقك بالاعتماد على الوظائف التي يوفّرها SvelteKit مباشرةً، دون أي اعتماد على وظائف Netlify. واستخدام نسخ SvelteKit من هذه الميزات يتيح استخدامها في وضع التطوير، واختبارها باختبارات التكامل، وعملها مع الـ adapters الأخرى إذا قررت يومًا الابتعاد عن Netlify. غير أنك قد ترى في بعض الحالات أن نسخ Netlify أنفع، ومن أمثلة ذلك أن تنقل إلى SvelteKit تطبيقًا مستضافًا أصلًا على Netlify.

### `_headers` و`_redirects` [#_headers-and-_redirects]

يمكن استخدام ملفَّي [`_headers`](https://docs.netlify.com/routing/headers/#syntax-for-the-headers-file) و[`_redirects`](https://docs.netlify.com/routing/redirects/redirect-options/) الخاصين بـ Netlify مع استجابات (response) الـ assets الثابتة (static)، مثل الصور، بوضعهما في المجلد الجذر للمشروع. ويمكنك أيضًا استخدام [`[[redirects]]`](https://docs.netlify.com/routing/redirects/#syntax-for-the-netlify-configuration-file) في ملف `netlify.toml`.

### Netlify Forms

1. أنشئ نموذج (form) HTML الخاص بـ Netlify كما هو موضح [هنا](https://docs.netlify.com/forms/setup/#html-forms)، مثلًا في الملف `/routes/contact/+page.svelte`. (لا تنسَ إضافة العنصر (element) المخفي `form-name` من نوع input!)
2. يحلّل بوت البناء في Netlify ملفات HTML الخاصة بك وقت النشر، ولذلك يجب أن يُعمل [prerender](page-options#prerender) لنموذجك ليصير HTML. يمكنك إضافة `export const prerender = true` إلى `contact.svelte` لعمل prerender لتلك الصفحة وحدها، أو ضبط الخيار `prerender.force: true` لعمل prerender لجميع الصفحات.
3. إذا كان نموذج Netlify لديك يحتوي على [رسالة نجاح مخصصة](https://docs.netlify.com/forms/setup/#success-messages) مثل `<form netlify ... action="/success">`، فتأكد من وجود الملف `/routes/success/+page.svelte` المقابل ومن عمل prerender له.

### Netlify Functions

مع هذا الـ adapter، تُستضاف الـ endpoints في SvelteKit بصفتها [Netlify Functions](https://docs.netlify.com/functions/overview/). ويتوفر للـ handlers الخاصة بهذه الدوال (function) context إضافي، منه معلومات [Netlify Identity](https://docs.netlify.com/visitor-access/identity/). ويمكنك الوصول إلى هذا الـ context عبر الحقل (field) `event.platform.context` داخل الـ hooks وداخل الـ endpoints في `+page.server` أو `+layout.server`. وتكون هذه [serverless functions](https://docs.netlify.com/functions/overview/) عندما تكون قيمة الخاصية (property) `edge` في إعدادات الـ adapter هي `false`، و[edge functions](https://docs.netlify.com/edge-functions/overview/#app) عندما تكون `true`.

```js
// @errors: 2339
// @filename: ambient.d.ts
/// <reference types="@sveltejs/adapter-netlify" />
// @filename: +page.server.js
// ---cut---
/// file: +page.server.js
/** @type {import('./$types').PageServerLoad} */
export const load = async (event) => {
	const context = event.platform?.context;
	console.log(context); // shows up in your functions log in the Netlify app
};
```

ويمكنك أيضًا إضافة دوال Netlify الخاصة بك بإنشاء مجلد لها وإضافة الإعدادات إلى ملف `netlify.toml`. مثال:

```toml
[build]
	command = "npm run build"
	publish = "build"

[functions]
	directory = "functions"
```

## استكشاف الأخطاء وإصلاحها [#Troubleshooting]

### الوصول إلى نظام الملفات [#Accessing-the-file-system]

لا يمكنك استخدام `fs` في عمليات النشر على الـ edge.

أما في عمليات النشر على الـ serverless فيمكنك استخدامه، لكنه لن يعمل كما تتوقع، لأن الملفات لا تُنسخ من مشروعك إلى ما تنشره. استخدم بدلًا من ذلك الدالة (function) [`read`]($app-server#read) من `$app/server` للوصول إلى ملفاتك. وهي تعمل أيضًا داخل عمليات النشر على الـ edge بجلب الملف من موقع الـ assets العامة المنشورة.

أو يمكنك عمل [prerender](page-options#prerender) للـ routes المعنية.
