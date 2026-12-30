---
title: وصل SvelteKit 3
description: احصل عليه وهو ساخن
author: The Svelte team
authorURL: https://svelte.dev/
---

أصبح الإصدار 3.0 من SvelteKit، إطار العمل (framework) الرسمي لتطبيقات Svelte، متاحًا الآن.

إن سبق أن استخدمت إصدارات SvelteKit السابقة فسيبدو لك كل شيء مألوفًا — فهو إطار العمل نفسه، لكن بمزيد من الصقل، وقدر أكبر من أمان الأنواع (type safety)، وشوائب أقل. وقد جعلنا الـ migration سلسًا قدر الإمكان بأمر [`sv migrate`](/docs/cli/sv-migrate)...

```bash
npx sv migrate sveltekit-3 --tasks all --confirm
```

...الذي ينقل تلقائيًا أكبر قدر ممكن من شيفرة مشروعك، ويولّد قائمة مهام (TODO) بكل ما تبقّى. (وإن كنت من محبّي العمل مع الـ agents، فأصدقاؤك الروبوتات سيُنجزون ذلك في وقت قصير.)

لإنشاء تطبيق _جديد_، شغّل [`sv create`](/docs/cli/sv-create):

```bash
npx sv create my-new-app
```

وكما في أي ارتقاء إلى إصدار major جديد، هناك عدد من التغييرات الكاسرة (breaking change) التي ينبغي الانتباه إليها، وهي مشروحة في [دليل الـ migration](/docs/kit/migrating-to-sveltekit-3) (أو بإيجاز أكبر في [إعلان الإصدار المرشح](sveltekit-3-release-candidate) الذي صدر مؤخرًا).

أبرز النقاط:

- أصبحت الإعدادات في `vite.config.ts` بدلًا من `svelte.config.js`
- أصبح الـ alias المسمّى `$lib` هو `#lib`، اعتمادًا على [subpath imports](https://nodejs.org/api/packages.html#subpath-imports) القياسية
- [متغيرات البيئة](/docs/kit/environment-variables) أصبحت أقوى وأسهل استخدامًا
- [الـ service workers](/docs/kit/service-workers) تتطلب شيفرة متكررة أقل
- تحسّنت معالجة الأخطاء في كل جانب

## هل الـ remote functions جاهزة بعد؟ [#Are-remote-functions-ready-yet]

ليس تمامًا. لكنها على رأس أولوياتنا!

[الـ remote functions](/docs/kit/remote-functions) مجموعة أدوات تتيح تواصلًا آمنًا وفعّالًا بين العميل (client) والخادم (server) مع أمان الأنواع (type safety). ربما رأيت صيغة ما من هذه الفكرة في أطر عمل (framework) أخرى، لكننا نظن أنك ستفضّل هذه.

يتطلب استخدامها [Async Svelte](/docs/svelte/await-expressions)، الذي يحتاج حاليًا إلى تفعيل الخيار `experimental`. نرجو صبرك.

## انضم إلينا في ليوبليانا الشهر القادم [#Join-us-in-Ljubljana-next-month]

لا يوجد مكان أنسب من هذا لتذكير الجميع بأن لقاء [Svelte Summit](https://sveltesummit.com/) الحضوري القادم سيقام يومي 19 و20 نوفمبر في مدينة ليوبليانا الجميلة في سلوفينيا. وسيكون، من بين أمور أخرى، احتفالًا بعيد ميلاد Svelte العاشر، ويسعدنا أن نتقاسم معك قطعة من الكعكة.
