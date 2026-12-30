---
title: "الـ adapters"
---

قبل أن تتمكن من نشر تطبيق SvelteKit، عليك _تكييفه_ مع بيئة النشر المستهدفة. الـ adapters هي plugins صغيرة تأخذ التطبيق المبني مُدخَلًا وتولّد مخرجات جاهزة للنشر.

تتوفر adapters رسمية لمجموعة متنوعة من المنصات، وهي موثّقة في الصفحات التالية:

- [`@sveltejs/adapter-cloudflare`](adapter-cloudflare) لـ Cloudflare Workers
- [`@sveltejs/adapter-netlify`](adapter-netlify) لـ Netlify
- [`@sveltejs/adapter-node`](adapter-node) لخوادم Node
- [`@sveltejs/adapter-bun`](adapter-bun) لخوادم Bun
- [`@sveltejs/adapter-static`](adapter-static) لتوليد المواقع الثابتة عبر الـ SSG
- [`@sveltejs/adapter-vercel`](adapter-vercel) لـ Vercel

وتوجد أيضًا [adapters يوفّرها المجتمع](/packages#sveltekit-adapters) لمنصات أخرى.

## استخدام الـ adapters [#Using-adapters]

شغّل [`npx sv add sveltekit-adapter`](/docs/cli/sveltekit-adapter) لتثبيت adapter وإضافته إلى ملف الإعدادات.

يُحدَّد الـ adapter في `vite.config.js`:

```js
/// file: vite.config.js
// @filename: ambient.d.ts
declare module 'svelte-adapter-foo' {
	const adapter: (opts?: any) => import('@sveltejs/kit').Adapter;
	export default adapter;
}

// @errors: 2554
// @filename: index.js
// ---cut---
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';
+++import adapter from 'svelte-adapter-foo';+++

export default defineConfig({
	plugins: [
		sveltekit({
			+++adapter: adapter()+++
		})
	]
});
```

## سياق خاص بالمنصة [#Platform-specific-context]

قد تتيح بعض الـ adapters الوصول إلى معلومات إضافية عن الطلب (request). فمثلًا، يمكن لـ Cloudflare Workers الوصول إلى كائن (object) اسمه `env` يحتوي على KV namespaces وغيرها. ويمكن تمرير هذا الكائن إلى `RequestEvent` المستخدم في [الـ hooks](hooks) و[الـ server routes](routing#server) بوصفه الخاصية `platform` — راجع توثيق كل adapter لمعرفة المزيد.
