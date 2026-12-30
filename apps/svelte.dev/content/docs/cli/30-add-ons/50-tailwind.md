---
title: Tailwind CSS
---

يتيح لك [Tailwind CSS](https://tailwindcss.com/) بناء مواقع حديثة بسرعة دون أن تغادر ملف HTML.

## الاستخدام [#Usage]

```sh
npx sv add tailwindcss
```

## ما الذي تحصل عليه [#What-you-get]

- إعداد Tailwind وفق [دليل Tailwind لـ SvelteKit](https://tailwindcss.com/docs/installation/framework-guides/sveltekit)
- الـ plugin الخاص بـ Tailwind لـ Vite
- تحديث `layout.css` و`+layout.svelte` (في SvelteKit)، أو `app.css` و`App.svelte` (في تطبيقات Vite التي لا تستخدم SvelteKit)
- تكامل مع `prettier` إن كان الـ package مستخدمًا في مشروعك

## الخيارات [#Options]

### plugins

الـ plugin الذي تريد استخدامه:

- `typography` — [`@tailwindcss/typography`](https://github.com/tailwindlabs/tailwindcss-typography)
- `forms` — [`@tailwindcss/forms`](https://github.com/tailwindlabs/tailwindcss-forms)

```sh
npx sv add tailwindcss="plugins:typography"
```
