---
title: "واجهة سطر الأوامر"
---

تستخدم مشاريع SvelteKit أداة [Vite](https://vitejs.dev)، أي أنك ستستخدم في الغالب الـ CLI الخاص بها (وإن كان ذلك عبر السكربتات `npm run dev/build/preview`):

- `vite dev`: يشغّل الـ dev server
- `vite build`: يبني نسخة الإنتاج من تطبيقك
- `vite preview`: يشغّل نسخة الإنتاج محليًا

لكن SvelteKit يتضمن أيضًا الـ CLI الخاص به لتهيئة مشروعك:

## svelte-kit sync

ينشئ الأمر `svelte-kit sync` ملف `tsconfig.json` وجميع الأنواع (type) المولَّدة لمشروعك (ويمكنك استيرادها بالشكل `./$types` داخل ملفات الـ routing). وعند إنشاء مشروع جديد يُدرَج هذا الأمر في السكربت `prepare`، فيعمل تلقائيًا ضمن الـ lifecycle الخاص بـ npm، ولذلك لا يلزمك عادةً تشغيله بنفسك.
