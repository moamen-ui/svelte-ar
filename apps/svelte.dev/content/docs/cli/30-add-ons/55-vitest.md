---
title: Vitest
---

يُعدّ [Vitest](https://vitest.dev/) إطار عمل (framework) للاختبار مبني أصلًا على Vite.

## الاستخدام [#Usage]

```sh
npx sv add vitest
```

## ما الذي تحصل عليه [#What-you-get]

- تثبيت الـ packages اللازمة وإضافة الـ scripts إلى ملف `package.json`
- إعداد اختبار لـ Svelte يفرّق بين العميل والخادم، داخل ملف إعدادات Vite
- اختبارات توضيحية

## الخيارات [#Options]

### usages

أنواع الاختبار التي تريد استخدامها:

- `unit` — الـ unit testing
- `component` — الـ component testing

```sh
npx sv add vitest="usages:unit,component"
```
