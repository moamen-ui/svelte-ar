---
title: "الـ adapter في SvelteKit"
---

تتيح [الـ adapters في SvelteKit](/docs/kit/adapters) نشر موقعك على منصات كثيرة. يضبط هذا الـ add-on الـ adapters التي يوفّرها SvelteKit رسميًا، وهناك أيضًا عدد من [الـ adapters التي يوفّرها المجتمع](https://www.sveltesociety.dev/packages?category=sveltekit-adapters).

## الاستخدام [#Usage]

```sh
npx sv add sveltekit-adapter
```

## ما الذي تحصل عليه [#What-you-get]

- الـ adapter المختار في SvelteKit مثبّتًا ومضبوطًا في ملف `svelte.config.js`

## الخيارات [#Options]

### adapter

الـ adapter الذي تريد استخدامه في SvelteKit:

- `auto` — يختار [`@sveltejs/adapter-auto`](/docs/kit/adapter-auto) الـ adapter المناسب تلقائيًا، لكنه أقل قابلية للضبط
- `node` — ينشئ [`@sveltejs/adapter-node`](/docs/kit/adapter-node) خادم Node مستقلًا
- `static` — يتيح لك [`@sveltejs/adapter-static`](/docs/kit/adapter-static) استخدام SvelteKit بوصفه SSG
- `vercel` — يتيح لك [`@sveltejs/adapter-vercel`](/docs/kit/adapter-vercel) النشر على Vercel
- `cloudflare` — يتيح لك [`@sveltejs/adapter-cloudflare`](/docs/kit/adapter-cloudflare) النشر على Cloudflare
- `netlify` — يتيح لك [`@sveltejs/adapter-netlify`](/docs/kit/adapter-netlify) النشر على Netlify

```sh
npx sv add sveltekit-adapter="adapter:node"
```

### cloudflare target

> [!NOTE] أُزيل هذا الخيار في `sv` 1.10، لأن [`@sveltejs/adapter-cloudflare`](/docs/kit/adapter-cloudflare) أوقف دعم Cloudflare Pages في الإصدار 9.

يحدد هل يكون النشر على Cloudflare Workers أم Pages. يتوفر مع الـ adapter المسمّى `cloudflare` فقط.

```sh
npx sv add sveltekit-adapter="adapter:cloudflare+cfTarget:workers"
```
