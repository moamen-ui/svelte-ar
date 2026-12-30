---
title: sv check
---

يشغّل الأمر `sv check` الأداة [`svelte-check`](https://npmx.dev/package/svelte-check) في مشروعك، ويبلّغ عن الأخطاء والتحذيرات، مثل الـ CSS غير المستخدم، وتنبيهات إمكانية الوصول (accessibility)، وأخطاء المصرّف (compiler) في JavaScript/TypeScript.

يشغّل `svelte-check` داخليًا، ولا يفعل ذلك إلا إذا كانت الأداة مثبّتة في مشروعك (التثبيتات العامة تُتجاهل):

```sh
npm i -D svelte-check
npx sv check
```

## الخيارات [#Options]

تُمرَّر كل [خيارات `svelte-check`](https://npmx.dev/package/svelte-check) كما هي، بالإضافة إلى:

### `-C`, `--cwd <path>`

مسار جذر مشروعك. القيمة الافتراضية هي مجلد العمل الحالي.
