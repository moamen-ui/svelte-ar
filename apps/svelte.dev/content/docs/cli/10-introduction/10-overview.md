---
title: "نظرة عامة"
---

واجهة سطر الأوامر (CLI) المسمّاة `sv` هي مجموعة أدوات لإنشاء تطبيقات Svelte وصيانتها.

## الاستخدام [#Usage]

```sh
npx sv <command> <args>
```

## الأوامر [#Commands]

- [`sv create`](sv-create) — ينشئ هيكل مشروع SvelteKit جديد، مع إمكانية إعداد الـ add-ons دفعة واحدة
- [`sv add`](sv-add) — يطبّق الـ add-ons على مشروع موجود
- [`sv migrate`](sv-migrate) — ينقل شيفرة Svelte(Kit) بين الإصدارات
- [`sv check`](sv-check) — يحلّل شيفرتك باستخدام [svelte-check](https://github.com/sveltejs/language-tools)

شغّل `sv <command> --help` لعرض كل خيارات أي أمر.

## الـ add-ons [#Add-ons]

الـ add-on هو تكامل مُعَدّ مسبقًا يطبّق نفسه على مشروعك: يثبّت الـ dependencies، ويكتب ملفات الإعدادات، وقد يطرح أسئلة إضافية (مثل قاعدة البيانات التي تريد استخدامها).

وهي نوعان:

- **الـ add-ons الرسمية** يطوّرها فريق Svelte ويصونها في [مستودع Svelte CLI](https://github.com/sveltejs/cli)، وقد خضعت للفحص من حيث الجودة والأمان. وهي مجموعة صغيرة عن قصد من التكاملات الشائعة الاستخدام والأفضل في فئتها. انظر [القائمة الكاملة للـ add-ons الرسمية](sv-add#Official-add-ons).
- **الـ add-ons المجتمعية** هي الـ packages على npm التي ينشرها المجتمع، وتجعل أي مكتبة أو أداة قابلة للتثبيت بأمر واحد عبر `npx sv add my-addon`. لم يراجع القائمون على Svelte هذه الـ add-ons بحثًا عن شيفرة خبيثة — انظر [توثيق الـ add-ons المجتمعية](sv-add#Community-add-ons) لمعرفة كيف تجدها وتثبّتها.

هل تريد إنشاء add-on خاص بك؟ اتبع [دليل إنشاء add-on خاص بك](community).

## شكر وتقدير [#Acknowledgements]

نشكر [Christopher Brown](https://github.com/chbrown) على السماح الكريم باستخدام اسم `sv` على npm لـ Svelte CLI، فقد كان الاسم مسجّلًا في الأصل لدى هذا الحساب. يمكنك العثور على الـ package الأصلي `sv` في [`@chbrown/sv`](https://www.npmjs.com/package/@chbrown/sv).
