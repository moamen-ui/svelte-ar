---
title: "الاحتفال بعشر سنوات من Svelte"
description: "اجتمعنا في ليوبليانا. وكانت هناك كعكة"
author: Rich Harris
authorURL: https://bsky.app/profile/rich-harris.dev
---

بدأ كل شيء بـ commit — وتحديدًا [هذا الـ commit](https://github.com/sveltejs/svelte/commit/fc7e6e6827c3e9f2a29ec1c6ec957bab9f195841). وبعد عشر سنوات ما زلنا بعيدين عن النهاية؛ فالبرمجيات لا تنتهي أبدًا. لكننا قطعنا شوطًا طويلًا. في الأسبوع الماضي اجتمع المجتمع في ليوبليانا، في ثالث لقاء حضوري لـ [Svelte Summit](https://sveltesummit.com)، لإحياء هذه الذكرى.

<figure>
	<img alt="كعكة بيضاء مستطيلة عليها شعار Svelte وعبارة '10th Anniversary'" src="/media/cake.webp">
	<figcaption>إحدى الكعكات العديدة التي أُكلت في المؤتمر</figcaption>
</figure>

بكل صراحة، توقعت أن يكون الجو هادئًا بعض الشيء. فالحماس لأطر العمل (framework) الخاصة بالـ frontend يبدو شيئًا من الماضي في عصر البرمجة بالـ agents و«مصانع البرمجيات»، ولذلك كان من السهل أن يبدو مؤتمر مخصص لأحد هذه الأطر الأقل شيوعًا أشبه بحنين إلى الماضي.

لكن توقعي لم يكن في محله. كانت الطاقة رائعة. أمضينا يومين من الحوارات النابضة بالحياة والعروض التوضيحية التي يصعب تصديقها، في إحدى أجمل مدن أوروبا، مع سلسلة من الإعلانات التي سنتابعها بمزيد من التفصيل قريبًا:

- أصبحت [الـ custom renderers](https://svelte.dev/docs/svelte/custom-renderers) مدعومة الآن خلف الخيار `experimental`، مما يتيح لك استخدام Svelte لبناء تطبيقات أصلية (native) وتطبيقات تعمل في الطرفية وملفات PDF وأي شيء آخر يخطر ببالك تقريبًا.
- يحرز [Async Svelte](https://svelte.dev/docs/svelte/await-expressions) تقدمًا حقيقيًا نحو الجاهزية للإنتاج.
- نُقلت [`vite-devtools-svelte`](https://github.com/sveltejs/vite-devtools-svelte)، التي تتكامل مع [Vite DevTools](https://devtools.vite.dev/)، إلى منظمة Svelte على GitHub، وهي تعمل نحو إصدار 1.0.
- تُعدّ [`rsvelte`](https://baseballyama.github.io/rsvelte/)، من تطوير [Yuichiro Yamashita](https://github.com/baseballyama) عضو الفريق الأساسي لـ Svelte، سلسلة أدوات موحّدة لـ Svelte مكتوبة بلغة Rust. لم تصل بعد إلى جاهزية الإنتاج، لكنها أسرع بشكل _مضحك_ من نظيراتها المكتوبة بـ JavaScript.
- أصبح Svelte الآن [إطار عمل أساسيًا](https://storybook.js.org/blog/storybook-11-beta/#framework-support) في [Storybook](https://storybook.js.org/).
- وصلت [`mdsvex`](https://mdsvex.pngwn.at/)، وهي مجموعة أدوات markdown للـ components الخاصة بـ Svelte، إلى الإصدار 1.0.

وبطبيعة الحال، قضينا وقتًا طويلًا نتحدث عن الذكاء الاصطناعي. فكثير من الإعلانات يتصل مباشرةً بالتطوير بالـ agents، إذ تكشف الـ devtools عن MCP server، وتتيح `rsvelte` لأساطيل من الـ agents العمل على تطبيقات كبيرة في الوقت نفسه (concurrent)، وهكذا. ووصف معظم الحاضرين أنفسهم بأنهم يستخدمون هذه التقنية كثيرًا — وإن بشيء من التردد. لكن لا شيء يضاهي اللقاء الحضوري في تذكيرك بأن أجمل ما في هذه المهنة لا يمكن أتمتته.

تابع [قناة Svelte Society على YouTube](https://www.youtube.com/sveltesociety)، حيث ستُنشر الجلسات خلال الأيام القادمة، بدءًا بجلسة [Unfinished business](https://www.youtube.com/watch?v=v83Nh7EYJZg) من تقديمي.

مضى علينا عقد من الزمن، وأفضل أعوامنا ما زالت أمامنا.
