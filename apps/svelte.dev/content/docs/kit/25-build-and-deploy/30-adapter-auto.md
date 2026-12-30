---
title: "النشر دون إعداد"
---

عند إنشاء مشروع SvelteKit جديد بالأمر `npx sv create`، يثبّت الأمر [`adapter-auto`](https://github.com/sveltejs/kit/tree/main/packages/adapter-auto) افتراضيًا. يثبّت هذا الـ adapter تلقائيًا الـ adapter الصحيح للبيئات المدعومة ويستخدمه عند النشر:

- [`@sveltejs/adapter-cloudflare`](adapter-cloudflare) لـ [Cloudflare Workers](https://www.cloudflare.com/products/workers/)
- [`@sveltejs/adapter-netlify`](adapter-netlify) لـ [Netlify](https://netlify.com/)
- [`@sveltejs/adapter-vercel`](adapter-vercel) لـ [Vercel](https://vercel.com/)
- [`svelte-adapter-azure-swa`](https://github.com/geoffrich/svelte-adapter-azure-swa) لـ [Azure Static Web Apps](https://docs.microsoft.com/en-us/azure/static-web-apps/)
- [`svelte-kit-sst`](https://github.com/sst/v2/tree/master/packages/svelte-kit-sst) لـ [AWS عبر SST](https://sst.dev/docs/start/aws/svelte)
- [`@sveltejs/adapter-node`](adapter-node) لـ [Google Cloud Run](https://cloud.google.com/run)
- [`@sveltejs/adapter-node`](adapter-node) لـ [Render](https://render.com)

يُنصح بتثبيت الـ adapter المناسب ضمن `devDependencies` بعد أن تستقر على بيئة مستهدفة، لأن ذلك يضيفه إلى ملف القفل (lockfile) ويحسّن قليلًا من زمن التثبيت في الـ CI.

## إعدادات خاصة بالبيئة [#Environment-specific-configuration]

لإضافة خيارات الإعداد، مثل `{ edge: true }` في [`adapter-vercel`](adapter-vercel) و[`adapter-netlify`](adapter-netlify)، يجب أن تثبّت الـ adapter الأصلي نفسه — فالـ `adapter-auto` لا يقبل أي خيارات.

## إضافة adapters يوفّرها المجتمع [#Adding-community-adapters]

يمكنك إضافة دعم دون إعداد لـ adapters أخرى بتعديل الملف [adapters.js](https://github.com/sveltejs/kit/blob/main/packages/adapter-auto/adapters.js) وفتح pull request.
