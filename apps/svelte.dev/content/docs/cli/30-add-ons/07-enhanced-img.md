---
title: "الصور المحسّنة"
---

يقدّم [`@sveltejs/enhanced-img`](https://svelte.dev/docs/kit/images) صيغ ملفات أصغر مثل `avif` أو `webp`، ويولّد الأحجام المناسبة للأجهزة المختلفة، ويضبط `width` و`height` لتفادي اهتزاز التخطيط (layout shift).

## الاستخدام [#Usage]

```sh
npx sv add enhanced-img
```

## ما الذي تحصل عليه [#What-you-get]

- الـ plugin المسمّى `enhancedImages` لـ Vite
- تحويل وسوم `<img>` المناسبة إلى `<enhanced:img>`
- إضافة `sharp` إلى البناءات المسموح بها عند استخدام pnpm
