---
title: "وسوم HTML"
tags: template-html
---

عادةً تُدرج السلاسل النصية (string) بوصفها نصًا عاديًا، أي أن محارف مثل `<` و`>` ليس لها معنى خاص.

لكنك تحتاج أحيانًا إلى عرض HTML مباشرةً داخل component. فالكلمات التي تقرؤها الآن، مثلًا، موجودة في ملف markdown يُضمَّن في هذه الصفحة في صورة قطعة HTML واحدة.

في Svelte، تفعل ذلك بالوسم الخاص `{@html ...}`:

```svelte
/// file: App.svelte
<p>{+++@html+++ string}</p>
```

> [!NOTE] مهم: لا يجري Svelte أي تنقية (sanitization) للتعبير (expression) داخل `{@html ...}` قبل إدراجه في الـ DOM. وهذا ليس مشكلة إذا كان المحتوى موثوقًا، كمقال كتبته بنفسك. أما إذا كان محتوى مستخدم غير موثوق، كتعليق على مقال، فمن الضروري أن تعمل escape له يدويًا، وإلا عرّضت مستخدميك لهجمات <a href="https://owasp.org/www-community/attacks/xss/" target="_blank">Cross-Site Scripting</a> (XSS).
