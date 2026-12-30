---
title: mdsvex
---

يحوّل [mdsvex](https://mdsvex.pngwn.at/) ملفات markdown إلى Svelte components، وهو في جوهره MDX لـ Svelte. ويتيح لك استخدام الـ components داخل ملفات markdown، أو استخدام markdown داخل الـ components.

## الاستخدام [#Usage]

```sh
npx sv add mdsvex
```

يمكنك اختياريًا أن تنتقي من الـ plugins الرسمية لـ mdsvex عبر سؤال قابل للبحث:

```sh
npx sv add 'mdsvex=plugins:callouts,toc'
```

يحدّد السؤال التفاعلي مسبقًا: بيانات الصفحة (page data)، والروابط المرجعية (anchor)، وجدول المحتويات، والأشكال (figure)، ومقاطع الشيفرة، والروابط الخارجية.

## ما الذي تحصل عليه [#What-you-get]

- تثبيت mdsvex وضبطه بوصفه Vite plugin
- تفعيل ملفات `.svx` لتعمل كـ Svelte components
- تثبيت أي [plugins رسمية](https://mdsvex.pngwn.at/docs/plugins) تحددها وتفعيلها
- إضافة امتداد mdsvex لـ VS Code إلى توصيات مساحة العمل
- تثبيت الـ plugin الخاص بـ mdsvex في Prettier وضبطه عند وجود Prettier
