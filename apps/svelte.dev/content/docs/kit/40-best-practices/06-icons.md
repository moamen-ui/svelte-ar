---
title: "الأيقونات"
---

## CSS

من الطرق الممتازة لاستخدام الأيقونات تعريفها بالـ CSS وحده. يدعم Iconify [مجموعات كثيرة من الأيقونات الشائعة](https://icon-sets.iconify.design/) التي [يمكن تضمينها عبر الـ CSS](https://iconify.design/docs/usage/css/). ويمكن استخدام هذه الطريقة أيضًا مع أطر العمل (framework) الشائعة للـ CSS، عبر [plugin الخاص بـ Tailwind CSS](https://iconify.design/docs/usage/css/tailwind/) أو [plugin الخاص بـ UnoCSS](https://iconify.design/docs/usage/css/unocss/) من Iconify. وعلى عكس المكتبات المبنية على الـ components في Svelte، لا تتطلب هذه الطريقة استيراد كل أيقونة في ملف `.svelte` الخاص بك.

## Svelte

توجد [مكتبات أيقونات كثيرة لـ Svelte](/packages#icons). وعند اختيار مكتبة أيقونات يُنصح بتجنّب المكتبات التي توفّر ملف `.svelte` لكل أيقونة، لأن هذه المكتبات قد تحتوي على آلاف ملفات `.svelte`، مما يبطئ كثيرًا [تحسين الـ dependencies في Vite](https://vite.dev/guide/dep-pre-bundling.html). وقد تصبح المشكلة حادة خصوصًا إذا استُوردت الأيقونات بالطريقتين معًا: عبر import شامل (umbrella import) وعبر import بمسار فرعي (subpath import)، [كما هو موضح في الأسئلة الشائعة لـ `vite-plugin-svelte`](https://github.com/sveltejs/vite-plugin-svelte/blob/main/docs/faq.md#what-is-going-on-with-vite-and-pre-bundling-dependencies).
