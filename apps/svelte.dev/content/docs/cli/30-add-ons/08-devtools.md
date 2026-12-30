---
title: DevTools
---

يوفّر [Vite DevTools](https://devtools.vite.dev) لوحة (dock) للتطوير داخل الصفحة نفسها. ويثبّت الـ add-on كذلك [Svelte DevTools](https://github.com/sveltejs/vite-devtools-svelte)، الذي يضيف إلى اللوحة فحص الـ components والـ reactivity والـ routing والأداء في Svelte.

## الاستخدام [#Usage]

```sh
npx sv add devtools
```

## ما الذي تحصل عليه [#What-you-get]

- تثبيت `@vitejs/devtools` و`@sveltejs/vite-devtools-svelte` وأدوات الفحص المحددة بوصفها dependencies للتطوير
- إضافة كلا الـ plugins إلى إعدادات Vite بالترتيب المطلوب
- لوحات فحص Svelte داخل لوحة Vite DevTools
- وصول مباشر إلى لوحات Svelte على المسار `/.svelte-devtools/`
- توفير endpoint خاص بـ MCP لتشخيص Svelte أثناء التطوير

## الخيارات [#Options]

### plugins

الـ plugins الخاصة بـ Vite DevTools التي تريد تثبيتها:

- `vitest`
- `rolldown`
- `vite`
- `oxc`

تكون Vitest وRolldown وVite محددة افتراضيًا.

```sh
npx sv add devtools="plugins:vitest,oxc,rolldown,vite"
```
