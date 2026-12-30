---
title: "التكاملات"
---

## `vitePreprocess`

يعالج [`vitePreprocess`](https://github.com/sveltejs/vite-plugin-svelte/blob/main/docs/preprocess.md) الوسمين (tag) `<style>` و`<script>` في ملفات `.svelte`.

```js
// vite.config.js
import { sveltekit } from '@sveltejs/kit/vite';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		sveltekit({
			preprocess: vitePreprocess({
				style: true,      // default value
				script: false     // default value
			})
		})
	]
});
```

### `style`

استخدم `vitePreprocess()` لتفعيل الـ CSS preprocessors داخل الوسوم `<style>`: PostCSS وSCSS وLess وStylus وSugarSS.

### `script`

استخدم `vitePreprocess({ script: true })` إذا:
- كان مشروعك يعمل بإصدار أقدم من Svelte 5
- كنت تستخدم ميزات متقدمة في TypeScript تُنتج شيفرة _(راجع توثيق [`vitePreprocess`](https://github.com/sveltejs/vite-plugin-svelte/blob/main/docs/preprocess.md))_

> [!NOTE]
يدعم Svelte 5 لغة TypeScript بشكل أصلي، فإذا كنت تستخدم Svelte 5 ولا تحتاج إلى ميزات متقدمة في TypeScript تُنتج شيفرة، فالأرجح أنك لا تحتاج إلى `vitePreprocess`.

## الـ add-ons [#Add-ons]

شغّل [`npx sv add`](/docs/cli/sv-add) لإعداد الكثير من التكاملات المعقدة بأمر واحد، ومنها:
- prettier (التنسيق)
- eslint (فحص الشيفرة)
- vitest (الـ unit tests)
- playwright (اختبار e2e)
- better-auth (المصادقة)
- tailwind (CSS)
- drizzle (قاعدة البيانات)
- paraglide (التدويل i18n)
- mdsvex (markdown)
- storybook (ورشة الـ frontend)
- adapters (الاستضافة)
- mcp (أدوات الـ LLM)

## الـ packages [#Packages]

اطّلع على [صفحة الـ packages](/packages) للحصول على مجموعة مختارة من الـ packages عالية الجودة الخاصة بـ Svelte. ويمكنك أيضًا زيارة [sveltesociety.dev](https://sveltesociety.dev/) للاطلاع على مكتبات وقوالب وموارد إضافية.

## تكاملات إضافية [#Additional-integrations]

### `svelte-preprocess`

يوفّر `svelte-preprocess` بعض الوظائف الإضافية غير الموجودة في `vitePreprocess`، مثل دعم Pug وBabel والأنماط العامة. غير أن `vitePreprocess` قد يكون أسرع ويحتاج إلى إعدادات أقل، ولذلك يُستخدم افتراضيًا. لاحظ أن CoffeeScript [غير مدعوم](https://github.com/sveltejs/kit/issues/2920#issuecomment-996469815) في SvelteKit.

ستحتاج إلى تثبيت `svelte-preprocess` بالأمر `npm i -D svelte-preprocess` و[إضافته إلى ملف `vite.config.js`](https://github.com/sveltejs/svelte-preprocess/blob/main/docs/usage.md#with-svelte-config). وبعد ذلك ستحتاج غالبًا إلى [تثبيت المكتبة المقابلة](https://github.com/sveltejs/svelte-preprocess/blob/main/docs/getting-started.md) مثل `npm i -D sass` أو `npm i -D less`.

## الـ plugins الخاصة بـ Vite [#Vite-plugins]

بما أن مشاريع SvelteKit تُبنى باستخدام Vite، يمكنك استخدام الـ plugins الخاصة بـ Vite لتحسين مشروعك. اطّلع على قائمة الـ plugins المتاحة في [`vitejs/awesome-vite`](https://github.com/vitejs/awesome-vite?tab=readme-ov-file#plugins).

## الأسئلة الشائعة عن التكاملات [#Integration-FAQs]

تجيب [الأسئلة الشائعة في SvelteKit](./faq) عن كثير من الأسئلة حول كيفية تنفيذ أمر ما باستخدام SvelteKit، وقد تفيدك إذا كانت لديك أسئلة أخرى.
