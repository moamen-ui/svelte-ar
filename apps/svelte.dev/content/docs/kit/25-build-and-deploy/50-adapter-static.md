---
title: "توليد المواقع الثابتة (SSG)"
---

لاستخدام SvelteKit مولّدًا للمواقع الثابتة، أي الـ SSG، استخدم [`adapter-static`](https://github.com/sveltejs/kit/tree/main/packages/adapter-static).

يعمل هذا الـ adapter prerender لموقعك بالكامل ويُخرجه كمجموعة ملفات ثابتة (static). وإن أردت عمل prerender لبعض الصفحات فقط وعرض الباقي ديناميكيًا (dynamic) على الخادم (server)، فعليك استخدام adapter آخر مع [الخيار `prerender`](page-options#prerender).

## الاستخدام [#Usage]

شغّل [`npx sv add sveltekit-adapter="adapter:static"`](/docs/cli/sveltekit-adapter)، أو ثبّت الـ package بالأمر `npm i -D @sveltejs/adapter-static` ثم أضف الـ adapter إلى ملف `vite.config.js`:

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
				// default options are shown. On some platforms
				// these options are set automatically — see below
				pages: 'build',
				assets: 'build',
				fallback: undefined,
				precompress: false,
				strict: true
			})
		})
	]
});
```

...وأضف الخيار [`prerender`](page-options#prerender) إلى الـ layout الجذر:

```js
/// file: src/routes/+layout.js
// If you're using a fallback (i.e. SPA mode) you don't need to prerender all
// pages by setting this here, but should prerender as many as possible to
// avoid large performance and SEO impacts
export const prerender = true;
```

> [!NOTE] تأكد من ضبط الخيار [`trailingSlash`](page-options#trailingSlash) في SvelteKit ضبطًا مناسبًا لبيئتك. إذا كانت الاستضافة لا تعرض `/a.html` عند وصول طلب (request) إلى `/a`، فستحتاج إلى ضبط `trailingSlash: 'always'` في الـ layout الجذر، فيُنشأ `/a/index.html` بدلًا منه.

> [!NOTE] تأكد من أن الخيار [`ssr`](page-options#ssr) في SvelteKit غير مضبوط على `false`. وإلا فسيحفظ الـ prerendering صفحة «هيكل» فارغة بدلًا من المحتوى المعروض كاملًا.

## الدعم دون إعداد [#Zero-config-support]

تدعم بعض المنصات العمل دون إعداد (وسيزيد عددها مستقبلًا):

- [Vercel](https://vercel.com)

على هذه المنصات، احذف خيارات الـ adapter ليتمكن `adapter-static` من توفير الإعداد الأمثل:

```js
// @errors: 2307
/// file: vite.config.js
import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		sveltekit({
			adapter: adapter(---{...}---)
		})
	]
});
```

## الخيارات [#Options]

### pages

المجلد الذي تُكتب فيه الصفحات التي عُمل لها prerender. قيمته الافتراضية `build`.

### assets

المجلد الذي تُكتب فيه الـ assets الثابتة (static)، أي محتويات `static` إضافةً إلى ملفات JS وCSS الخاصة بالعميل (client) التي يولّدها SvelteKit. في الحالات العادية يكون هو نفسه `pages`، وتكون قيمته الافتراضية قيمة `pages` أيًّا كانت، لكنك قد تحتاج في ظروف نادرة إلى إخراج الصفحات والـ assets في مكانين منفصلين.

### fallback

لإنشاء تطبيق من نوع [SPA](single-page-apps) عليك أن تحدد اسم الصفحة الاحتياطية (fallback) التي يولّدها SvelteKit، وتُستخدم نقطة دخول للـ URLs التي لم يُعمل لها prerender. وهي في الغالب `200.html`، لكنها قد تختلف باختلاف منصة النشر. تجنّب `index.html` ما أمكن حتى لا تتعارض مع الصفحة الرئيسية التي عُمل لها prerender.

> [!NOTE] لهذا الخيار أثر سلبي كبير في الأداء وفي SEO، ولا يُنصح به إلا في حالات معيّنة، مثل تغليف الموقع داخل تطبيق جوال. انظر توثيق [تطبيقات الصفحة الواحدة](single-page-apps) لمزيد من التفاصيل والبدائل.

### precompress

إذا كانت قيمته `true`، يضغط الملفات مسبقًا بـ brotli وgzip، فيولّد ملفات `.br` و`.gz`.

### strict

افتراضيًا، يتحقق `adapter-static` من أن جميع صفحات تطبيقك وجميع الـ endpoints فيه (إن وُجدت) قد عُمل لها prerender، أو من أنك ضبطت الخيار `fallback`. الغرض من هذا الفحص ألا تنشر تطبيقًا عن غير قصد وبعض أجزائه غير متاحة لأنها غير موجودة في المخرجات النهائية. وإذا كنت تعلم أن ذلك مقبول (مثلًا حين توجد صفحة معيّنة بشروط فقط)، يمكنك ضبط `strict` على `false` لتعطيل هذا الفحص.

## GitHub Pages

عند البناء لـ [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/about-github-pages)، إذا كان اسم المستودع (repo) لا يساوي `your-username.github.io`، فتأكد من تحديث [`config.paths.base`](@sveltejs-kit-vite#paths) ليطابق اسم المستودع. والسبب أن الموقع سيُقدَّم من `https://your-username.github.io/your-repo-name` لا من الجذر.

وستحتاج أيضًا إلى توليد صفحة احتياطية `404.html` لتحل محل صفحة 404 الافتراضية التي تعرضها GitHub Pages.

قد يبدو إعداد GitHub Pages هكذا:

```js
// @errors: 2307 2322
/// file: vite.config.js
import process from 'node:process';
import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		sveltekit({
			adapter: adapter({
				fallback: '404.html'
			}),
			paths: {
				base: process.argv.includes('dev') ? '' : process.env.BASE_PATH
			},
		})
	]
});
```

يمكنك استخدام GitHub Actions لنشر موقعك تلقائيًا على GitHub Pages كلما أجريت تغييرًا. إليك مثالًا على workflow:

```yaml
### file: .github/workflows/deploy.yml
name: Deploy to GitHub Pages

on:
  push:
    branches: 'main'

permissions:
  contents: read
  pages: read

concurrency:
  group: pages
  cancel-in-progress: false

jobs:
  build_site:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v7

      # If you're using pnpm, add this step then change the commands and cache key below to use `pnpm`
      # - name: Install pnpm
      #   uses: pnpm/action-setup@v6

      - name: Install Node.js
        uses: actions/setup-node@v7
        with:
          node-version: 24
          cache: npm

      - name: Install dependencies
        run: npm i

      - name: Configure Pages
        id: pages
        uses: actions/configure-pages@v6

      - name: build
        env:
          BASE_PATH: ${{ steps.pages.outputs.base_path }}
        run: |
          npm run build

      - name: Upload Artifacts
        uses: actions/upload-pages-artifact@v5
        with:
          # this should match the `pages` option in your adapter-static options
          path: 'build/'
          # keep dotfiles such as `static/.well-known`
          include-hidden-files: true

  deploy:
    needs: build_site
    runs-on: ubuntu-latest

    permissions:
      pages: write
      id-token: write

    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}

    steps:
      - name: Deploy
        id: deployment
        uses: actions/deploy-pages@v5
```

وإذا كنت لا تستخدم GitHub Actions للنشر (مثلًا لأنك تدفع الموقع المبني إلى مستودع خاص به)، فأضف ملفًا فارغًا باسم `.nojekyll` في مجلد `static` لمنع Jekyll من التدخل.
