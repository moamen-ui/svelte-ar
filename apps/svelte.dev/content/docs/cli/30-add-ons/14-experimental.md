---
title: "الميزات التجريبية"
---

يفعّل الميزات التجريبية في Svelte و[SvelteKit](https://svelte.dev/docs/kit/configuration#experimental).

## الاستخدام [#Usage]

```sh
npx sv add experimental
```

## ما الذي تحصل عليه [#What-you-get]

- ضبط الخيارات التجريبية المحددة في ملف الإعدادات

## الخيارات [#Options]

### features

الخيارات التجريبية التي تريد تفعيلها:

- `async` — استخدام `await` داخل الـ components
- `remoteFunctions` — الـ remote functions
- `forkPreloads` — الـ preloading المعتمد على fork

```sh
npx sv add experimental="features:async,remoteFunctions"
```
