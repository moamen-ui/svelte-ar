---
title: "نقدّم الـ CLI الجديد لـ Svelte"
description: "Tailwind والمصادقة وقواعد البيانات وغيرها — على بعد أمر `npx sv` واحد"
author: Ben McCann
authorURL: https://www.benmccann.com/
---

أطلقنا للتو [sv](https://npmjs.com/package/sv)، وهو واجهة سطر أوامر (CLI) جديدة لإنشاء مشاريع Svelte وتحسينها وترقيتها.

من أكثر الأسئلة التي نسمعها: «كيف أُعدّ Tailwind في مشروعي الجديد؟». لدى Tailwind [توثيق خاص بـ SvelteKit](https://tailwindcss.com/docs/guides/sveltekit)، لكنه يسرد ثماني خطوات. وكان مشروع `svelte-add` الذي يقوده المجتمع قادرًا على أتمتة العملية، لكن قلّة هم من عرفوا به.

<div class="max">
<figure style="max-width: 960px; margin: 0 auto">
<div style="aspect-ratio: 1.777777778; position: relative; margin: 0 auto;">
	<iframe style="position: absolute; width: 100%; height: 100%; left: 0; top: 0; margin: 0;" src="https://www.youtube.com/embed/orYlYg27CiI" frameborder="0" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
</div>

<figcaption>تقديم <code>sv</code> في <a href="https://www.sveltesummit.com/">Svelte Summit خريف 2024</a></figcaption>
</figure>
</div>

نقدّم الآن هذه الوظيفة عبر الـ CLI الخاص بنا، مباشرةً داخل شاشة إنشاء المشروع. ولا يقتصر الأمر على Tailwind، ففيه add-ons مدمجة للتنسيق والـ linting والاختبار وإعداد قواعد البيانات والمصادقة والتدويل (i18n) وغيرها. كل ما عليك هو تشغيل `npx sv create` واتباع الأسئلة التي تظهر:

```
$ npx sv create

┌  Welcome to the Svelte CLI! (v0.5.8)
│
◇  Where would you like your project to be created?
│  my-new-app
│
◇  Which template would you like?
│  SvelteKit minimal
│
◇  Add type checking with Typescript?
│  Yes, using Typescript syntax
│
◆  Project created
│
◆  What would you like to add to your project? (use arrow keys / space bar)
│  ◻ prettier (https://prettier.io)
│  ◻ eslint
│  ◻ vitest
│  ◻ playwright
│  ◻ tailwindcss
│  ◻ drizzle
│  ◻ lucia
│  ◻ mdsvex
│  ◻ paraglide
│  ◻ storybook
└
```

ويمكنك أيضًا تشغيل `npx sv add` لتطبيق الـ add-ons على مشاريع قائمة. وفي المستقبل القريب سندعم داخل `sv` الـ add-ons التي يساهم بها المجتمع. فإن كنت مهتمًا ببناء واحد منها، فاشترك في [الـ issue](https://github.com/sveltejs/cli/issues/184) في [مستودع الـ CLI](https://github.com/sveltejs/cli) لتصلك الإشعارات عند دعم الـ add-ons من أطراف خارجية.

ولا يتوقف الأمر هنا. فمع الزمن تراكمت لدى Svelte مجموعة من أدوات سطر الأوامر: يجري `svelte-check` فحص الأنواع (type checking) لمشروعك من سطر الأوامر، ويساعدك `npx svelte-migrate` على الترقية إلى الإصدارات major الجديدة، وقد تكون لدينا في المستقبل إمكانات أخرى. ولأن تذكّر اسم الـ package لكل أداة أمر مرهق، فإننا نوحّد التجربة تحت سقف واحد هو `sv`. وهذا يعني أنك تستطيع الآن تشغيل `sv migrate svelte-5` لترقية مشاريع Svelte 4 إلى Svelte 5. (ويمكن أيضًا إيجاد وظيفة الـ migration في [Svelte for VS Code](https://marketplace.visualstudio.com/items?itemName=svelte.svelte-vscode) وفي الـ [playground](/playground).)

شكرًا جزيلًا لـ Christopher Brown ([chbrown](https://github.com/chbrown)) على التبرع باسم الـ package المسمّى sv على npm، ما جعل هذا الـ CLI ممكنًا. يدمج هذا الـ package أداتي `create-svelte` السابقة و`svelte-add` التي يقودها المجتمع في package واحد. وشكرًا لـ Manuel ([manuel3108](https://github.com/manuel3108)) وAdrian ([CokaKoala](https://github.com/AdrianGonz97)) على توليهما مؤخرًا صيانة مشروع `svelte-add` وانضمامهما بوصفهما أحدث أعضاء فريق صيانة Svelte لجعل هذا المشروع جزءًا رسميًا من Svelte. وشكرًا كذلك لـ J ([babichjacob](https://github.com/babichjacob)) على إنشاء مشروع `svelte-add` ورعايته بنجاح سنوات طويلة بوصفه جزءًا مهمًا من مجتمع Svelte.

لترى الـ CLI يعمل، شاهد هذا العرض من Ben Davis وt3.gg...

<div>
<figure style="max-width: 960px; margin: 0 auto">
<div style="aspect-ratio: 1.777777778; position: relative; margin: 0 auto;">
	<iframe style="position: absolute; width: 100%; height: 100%; left: 0; top: 0; margin: 0;" src="https://www.youtube.com/embed/31CyquY8RNE?si=qvI28kFHkEL9LNOr&amp;start=514" frameborder="0" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
</div>

<figcaption>تقديم <code>sv</code> في <a href="https://www.sveltesummit.com/">Svelte Summit خريف 2024</a></figcaption>
</figure>
</div>

...أو شغّل `npx sv` لتجربه بنفسك.
