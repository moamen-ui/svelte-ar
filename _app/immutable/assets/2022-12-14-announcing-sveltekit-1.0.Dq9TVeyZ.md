---
title: الإعلان عن SvelteKit 1.0
description: تطوير الويب بشكل أبسط
author: The Svelte team
authorURL: https://svelte.dev/
---

بعد عامين من التطوير، وصل [SvelteKit](https://kit.svelte.dev) أخيرًا إلى الإصدار 1.0. وهو اعتبارًا من اليوم الطريقة الموصى بها لبناء تطبيقات Svelte بمختلف أشكالها وأحجامها.

يسعدنا كثيرًا أن نشارككم هذا الإصدار. فهو ثمرة آلاف الساعات من العمل، من الفريق الأساسي لـ Svelte ومن المجتمع الأوسع على السواء، ونعتقد أنه أمتع طريقة لبناء مواقع بمستوى الإنتاج، سواء كنت مطورًا فرديًا يعمل على مشروع صغير أو جزءًا من فريق كبير.

للبدء، شغّل الأمر `npm create svelte@latest`، وزر [التوثيق](/docs/kit) و[الدليل التفاعلي](https://learn.svelte.dev) (وهو تجريبي!).

<div class="max">
<figure style="max-width: 960px; margin: 0 auto">
<div style="height: 0; padding: 0 0 57.1% 0; position: relative; margin: 0 auto;">
	<iframe style="position: absolute; width: 100%; height: 100%; left: 0; top: 0; margin: 0;" src="https://www.youtube-nocookie.com/embed/N4BRVkQVoMc" frameborder="0" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
</div>

<figcaption>Svelte Radio Live: حلقة عيد الميلاد الخاصة</figcaption>
</figure>
</div>

## ما هو SvelteKit؟ [#What-is-SvelteKit]

يُعدّ SvelteKit إطار عمل (framework) لبناء تطبيقات الويب فوق [Svelte](https://svelte.dev)، وهو إطار عمل لواجهات المستخدم قائم على الـ components، [يحبّه](https://insights.stackoverflow.com/survey/2021#section-most-loved-dreaded-and-wanted-web-frameworks) [المطورون](https://2021.stateofjs.com/en-US/libraries/front-end-frameworks/) [ويشيدون](https://twitter.com/Rich_Harris/status/1589675637195042817) بأدائه وسهولة استخدامه.

إذا جرّبت أطر العمل القائمة على الـ components مثل Svelte، فأنت تعرف أنها تجعل بناء واجهات المستخدم أسهل بكثير من التعامل مع الـ DOM مباشرةً. لكنها تترك أسئلة كثيرة دون إجابة:

- كيف أنظّم شيفرتي المصدرية؟
- كيف أضيف server-side rendering؟
- كيف أضيف routing يعمل على الخادم وفي المتصفح؟
- كيف أجعل client-side routing متاحًا لجميع المستخدمين (accessible)؟
- كيف أجلب البيانات؟
- كيف أعدّل البيانات؟
- كيف أتعامل مع الأخطاء؟
- كيف أحسّن البناء الخاص بالإنتاج؟
- كيف أتعامل مع متغيرات البيئة بطريقة معقولة وآمنة؟
- كيف أضيف headers خاصة بـ CSP وحماية CSRF؟
- كيف أضيف service worker يعرف ما الذي يجب أن يخزّنه في الـ cache؟
- كيف أجهّز تطبيقي للنشر؟

إطار عمل التطبيقات (application framework) مصمم للإجابة عن هذه الأسئلة. ويفعل SvelteKit ذلك بتصميم استفاد من احتياجات الواقع كما رآها جيش من مختبري النسخ التجريبية (كثير منهم يشغّلون SvelteKit في الإنتاج منذ مدة، ونحيّي شجاعتهم ونشكرهم على ملاحظاتهم التي لا تُقدَّر بثمن)، ومن أفضل أفكار أطر العمل الأخرى للتطبيقات، ومنها [Next.js](https://nextjs.org/) و[Remix](https://remix.run/).

## بماذا يختلف؟ [#How-is-it-different]

لدى مطوري الويب اليوم خيارات تفوق الحاجة. فإلى جانب أطر العمل (framework) المذكورة أعلاه، هناك أدوات مثل [Astro](https://astro.build/)، وأطر عمل الخادم المجرَّبة ميدانيًا مثل [Rails](https://rubyonrails.org/) و[Laravel](https://laravel.com/)، وملايين من مولّدات المواقع الثابتة. وكلها أدوات رائعة، ويحق لك أن ترتاح لاختيارها.

لكن SvelteKit يفعل بعض الأمور بشكل مختلف قليلًا:

**على خلاف أطر عمل «التطبيقات متعددة الصفحات» (MPA) التقليدية،** يعتمد SvelteKit افتراضيًا على client-side navigation بعد التحميل الأول للصفحة المعروضة من الخادم. ويتيح هذا انتقالات أسرع بين الصفحات، وحالة (state) تبقى قائمة بين الصفحات (مثل موضع التمرير في الشريط الجانبي)، واستهلاكًا أقل للبيانات. كما يتجنب إعادة تشغيل سكربتات الأطراف الثالثة، مثل التحليلات، مع كل تحميل لصفحة.

**على خلاف أطر عمل الخادم التقليدية،** يتيح لك SvelteKit استخدام لغة واحدة، بدلًا من وجود تطبيقين متشابكين فعليًا (أحدهما يولّد HTML والآخر يتولى التفاعل في جهة العميل). وبما أن SvelteKit يعمل أينما تعمل JavaScript، يمكنك نشر تطبيقك كخادم Node تقليدي، أو باستخدام serverless functions، بما في ذلك على الـ edge.

**على خلاف مولّدات المواقع الثابتة،** يمكنك بناء تطبيقات ببيانات مخصصة لكل مستخدم أو ديناميكية (dynamic)، دون الأثر القاتل للأداء والمسبّب لاهتزاز التخطيط (layout shift) الناتج عن جلب هذه البيانات من المتصفح بعد تحميل الصفحة.

يمنحك SvelteKit المرونة. فكثير من أطر العمل تفترض أن هناك طريقة صحيحة واحدة لبناء التطبيق، لكن الواقع أكثر تعقيدًا. فليس صحيحًا مثلًا أن الـ prerendering للصفحات الثابتة مجرد بديل متواضع لـ `cache-control`، فهو يتيح أيضًا التحقق وقت البناء (build time)، أو عرض بيانات من نظام الملفات لا تستطيع الـ edge functions الوصول إليها، ويعمل كتحوّط من قواعد البيانات غير المستقرة. وليس صحيحًا أن كل شيء يحتاج إلى server-side rendering، فهو الخيار الافتراضي المناسب إن أردت تطبيقات متينة وسريعة وجيدة في تحسين الظهور في محركات البحث، لكن الاستثناءات لا تُحصى.

في تطبيق SvelteKit يمكنك اتخاذ هذه القرارات بالدقة التي تحتاجها. فالصفحة التي تقرؤها الآن، مثلًا، يعمل لها prerender، أما [الـ REPL](/repl) فيُعرض ببيانات ديناميكية. والتبديل بين الحالتين سطر واحد من الشيفرة. نسمّي التطبيقات المبنية بهذا الأسلوب «[التطبيقات الانتقالية](https://2021.jamstackconf.com/talk/c17544108e71/transitional-apps/)» (transitional apps).

## ماذا يمكنني أن أستخدم مع SvelteKit؟ [#What-can-I-use-with-SvelteKit]

بما أن SvelteKit يستخدم [Vite](https://vitejs.dev/)، أداة البناء فائقة السرعة، فهو يدعم دون إعداد إعادة تحميل الـ modules الفورية (hot module reloading) وTypeScript وأمورًا أخرى كثيرة يعتمد عليها المطورون. ويمكنك تثبيت plugins من منظومتَي Vite وRollup الواسعتين لإضافة دعم أدوات أخرى.

عند إنشاء مشروع SvelteKit ستُسأل إن كنت تريد إضافة [TypeScript](https://www.typescriptlang.org/) و[ESLint](https://eslint.org/) و[Prettier](https://prettier.io/) و[Playwright](https://playwright.dev/) (لاختبارات الـ end-to-end في المتصفح) و[Vitest](https://vitest.dev/) (لإجراء الـ unit tests). وتوجد أدلة تكامل للعديد من المشاريع الشائعة، مثل [Tailwind](https://tailwindcss.com/docs/guides/sveltekit) و[Supabase](https://supabase.com/docs/guides/getting-started/tutorials/with-sveltekit). ويمكنك استخدام [Storybook](https://github.com/storybookjs/storybook/blob/next/code/frameworks/sveltekit/README.md) و[Histoire](https://histoire.dev/guide/svelte3/getting-started.html) لقصص الـ components. أما [svelte-add](https://github.com/svelte-add/svelte-add) الذي يصونه المجتمع فيتيح لك إضافة قائمة متنامية من التكاملات الأخرى بأمر واحد.

وبالطبع لديك كل ما يقدمه [npm](https://npmjs.com/). (لاحظ أن بعض الـ packages تتطلب Node.js، ولذلك لا يمكن استخدامها إلا عند النشر على منصات تعتمد على Node.)

## أين يمكنني نشر تطبيقاتي؟ [#Where-can-I-deploy-my-apps]

في أي مكان! يحتاج الـ CLI الخاص بـ SvelteKit إلى تثبيت Node.js محليًا، أما إطار العمل (framework) نفسه فلا يعتمد على أي منصة. وهذا يعني أنه يمكنك نشره أينما تعمل JavaScript.

وهذا ممكن بفضل [الـ adapters](/docs/kit/adapters). فالـ adapter الافتراضي، [adapter-auto](https://github.com/sveltejs/kit/tree/master/packages/adapter-auto)، يوفّر دعمًا دون إعداد لـ Vercel وNetlify وCloudflare Pages وAzure Static Web Apps، مع منصات أخرى قادمة مستقبلًا. وتضيف الـ adapters التي يقدمها المجتمع دعم Deno وBun وFirebase وApp Engine وAWS Lambda وغيرها كثير.

ويمكنك أيضًا نشر تطبيقك كخادم Node.js باستخدام [adapter-node](https://github.com/sveltejs/kit/tree/master/packages/adapter-node).

وإذا كان تطبيقك كله صالحًا لـ prerendering، أو كان SPA، فيمكنك استخدام [adapter-static](https://github.com/sveltejs/kit/tree/master/packages/adapter-static) الذي يحوّل SvelteKit إلى مولّد مواقع ثابتة، مع أي خادم ويب، بما في ذلك [GitHub Pages](https://pages.github.com/).

## شكر وتقدير [#Acknowledgements]

ما كان لهذا الإصدار أن يرى النور لولا الجهد الكبير لعدد هائل من الناس. أولًا وقبل كل شيء، نشكر مجتمع Svelte الذي صاغت ملاحظاته العميقة ومساهماته الكثيرة، كبيرها وصغيرها، هذا المشروع حتى صار شيئًا نفخر حقًا بمشاركته مع مجتمع مطوري الويب الأوسع.

ونحن مدينون كذلك لـ [Svelte Society](https://sveltesociety.dev/) وسفراء المجتمع، الذين صنعوا، عبر مبادرات مثل [Svelte Summit](https://www.sveltesummit.com/) و[Svelte Sirens](https://sveltesirens.dev/)، مساحة نابضة بالحياة ومرحّبة لمطوري Svelte، على الإنترنت وفي اللقاءات الواقعية.

ومنشئو المحتوى أكثر من أن نذكرهم دون أن نغفل أحدًا، لكن لكل من أصدر دورات وأنتج محتوى تعليميًا حول SvelteKit: شكرًا لكم.

في مطلع عام 2021، حين اعتمدنا Vite، كنا أول إطار عمل (framework) رئيسي للتطبيقات يفعل ذلك. كانت مجازفة آنذاك، لكننا مسرورون بما آلت إليه. فقد أصبح Vite قوة لا تُوقف في عالم JavaScript، وكان فريق Vite شريكًا رائعًا وكريمًا.

وتلقينا دعمًا هائلًا من فرق [Vercel](https://vercel.com) و[Netlify](https://netlify.app/) و[Cloudflare](https://www.cloudflare.com/) لجعل النشر دون إعداد على هذه المنصات ممكنًا.

وعمل أصدقاؤنا في [StackBlitz](https://stackblitz.com/) بلا كلل ليحوّلوا [learn.svelte.dev](https://learn.svelte.dev)، دليلنا التفاعلي الأول من نوعه والمبني على [WebContainer](https://blog.stackblitz.com/posts/introducing-webcontainers/)، إلى واقع.

وأخيرًا، ما كان لشيء من هذا أن يحدث لولا الداعمون الماليون للمشروع. ومنهم مئات الداعمين على [Open Collective](https://opencollective.com/svelte)، وVercel التي توظّف مطورَين أساسيَّين ([Rich](https://bsky.app/profile/rich-harris.dev) و[Simon](https://bsky.app/profile/dummdidumm.bsky.social)) للعمل على Svelte بدوام كامل، وتدعم المشروع بطرق أخرى كثيرة، مثل دورة [Beginner SvelteKit](https://vercel.com/docs/beginner-sveltekit) من إعداد [Steph](https://www.steph-dietz.com/).

## الانتقال إلى الإصدار الجديد [#Migrating]

إذا كان لديك تطبيق مبني بإصدارات SvelteKit التجريبية السابقة، فنوصيك بالترقية إلى آخر إصدار تجريبي، وهو `@sveltejs/kit@1.0.0-next.588`، قبل الترقية إلى 1.0، لأن الإصدار المستقر يزيل الأخطاء والتحذيرات التي كانت تُستخدم للانتقال بين الإصدارات التجريبية. كما نوصي بالاطلاع على [دليل الـ migration هذا](https://github.com/sveltejs/kit/discussions/5774)، خاصة إن كنت حاليًا على إصدار أقدم من 1.0.0-next-406.

## ما الخطوة التالية؟ [#What's-next]

الإصدار 1.0 من SvelteKit هو البداية لا النهاية. إنه جاهز للاستخدام في الإنتاج اليوم، لكننا ما زلنا في أول الطريق. وتتضمن خارطة طريقنا دعمًا مدمجًا للترجمة والتدويل (i18n)، وincremental static regeneration، وتحكمًا دقيقًا في منطقة النشر وبيئة التشغيل (runtime)، وتحسين الصور، وتحسينات أخرى كثيرة. وفي العام القادم سنبدأ أيضًا العمل على Svelte 4، وسنتحدث عن ذلك لاحقًا.

لكننا لا نريد أن تكون لنا الكلمة الأخيرة. يُعدّ Svelte مشروعًا مجتمعيًا، وكثير من أفضل أفكارنا ليست لنا في الحقيقة، بل لكم. تابعوا Svelte Society على [BlueSky](https://bsky.app/profile/sveltesociety.dev) و[YouTube](https://youtube.com/sveltesociety) لتبقوا على اطلاع، وانضموا إلينا في [خادم Discord](/chat) وعلى [GitHub](https://github.com/sveltejs) للمساهمة.

لا نطيق صبرًا حتى نرى ما ستبنونه.
