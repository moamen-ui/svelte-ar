---
title: Paraglide JS
---

تُعدّ [Paraglide من Inlang](https://inlang.com/m/gerre34r/library-inlang-paraglideJs) مكتبة i18n تعتمد على المصرّف (compiler)، تُخرج دوال رسائل (message function) قابلة لـ tree-shaking وبحجم bundle صغير، دون waterfalls غير متزامنة (asynchronous)، وبأمان كامل للأنواع، وغير ذلك.

## الاستخدام [#Usage]

```sh
npx sv add paraglide
```

## ما الذي تحصل عليه [#What-you-get]

- إعدادات مشروع Inlang
- الـ plugin الخاص بـ paraglide في Vite
- الـ hook المسمّى `reroute` والـ hook المسمّى `handle` في SvelteKit
- السمتان (attribute) `text-direction` و`lang` في `app.html`
- تحديث ملف `.gitignore`
- صفحة تجريبية اختيارية تبيّن كيفية استخدام paraglide

## الخيارات [#Options]

### languageTags

اللغات التي تريد دعمها، محددة بوسوم اللغات وفق IETF BCP 47.

```sh
npx sv add paraglide="languageTags:en,es"
```

### demo

هل تُنشأ صفحة تجريبية اختيارية تبيّن كيفية استخدام paraglide.

```sh
npx sv add paraglide="demo:yes"
```
