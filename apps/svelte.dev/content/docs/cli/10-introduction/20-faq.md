---
title: "الأسئلة الشائعة"
---

## كيف أشغّل الـ CLI المسمّى `sv`؟ [#How-do-I-run-the-sv-CLI]

يختلف تشغيل `sv` قليلًا من package manager إلى آخر. إليك أكثر الأوامر شيوعًا:

- **npm** : `npx sv create`
- **pnpm** : `pnpm dlx sv create`
- **Bun** : `bunx sv create`
- **Deno** : `deno run npm:sv create`
- **Yarn** : `yarn dlx sv create`

## الأمر `npx sv` لا يعمل [#npx-sv-is-not-working]

تفضّل بعض الـ package managers تشغيل الأدوات المثبّتة محليًا بدلًا من تنزيل الـ packages من الـ registry وتنفيذها. وتظهر هذه المشكلة غالبًا مع `npm` و`yarn`. وعادةً ينتج عنها رسالة خطأ، أو يبدو كأن الأمر الذي شغّلته لم يفعل شيئًا.

وهذه قائمة بمشكلات واجهها المستخدمون سابقًا مع حلول محتملة:

- [`npx sv` create does nothing](https://github.com/sveltejs/cli/issues/472)
- [`sv` command name collides with `runit`](https://github.com/sveltejs/cli/issues/259)
- [`sv` in windows powershell conflicts with `Set-Variable`](https://github.com/sveltejs/cli/issues/317)

## لماذا يوجد اثنان من الـ packages، `sv` و`@sveltejs/sv-utils`؟ [#Why-are-there-two-packages-sv-and-sveltejs-sv-utils]

بينهما حدّ واضح:

- يقرر [`sv`](sv) **أين ومتى**: المسارات، واكتشاف الـ workspace، والـ dependencies، والتعامل مع الملفات.
- يقرر [`@sveltejs/sv-utils`](sv-utils) **ماذا** يُفعل بالمحتوى: الـ parsers والتحويلات البحتة، دون أي إدراك لنظام الملفات أو الـ workspace.

وبهذا يمكن اختبار التحويلات دون الحاجة إلى workspace، ودمجها بسهولة بين الـ add-ons.

## هل يجب أن يضمّن الـ add-on الخاص بي `@sveltejs/sv-utils` في الـ bundle؟ [#Should-my-add-on-bundle-sveltejs-sv-utils]

تقع معظم التغييرات الكاسرة (breaking change) في `@sveltejs/sv-utils` لا في `sv`. وكل إصدار من `sv` يأتي بنسخة واحدة محددة من `@sveltejs/sv-utils`، ولذلك أمامك خياران:

- **مضمَّن في الـ bundle** (الافتراضي في القالب): يثبّت الإصدار الذي اختبرت عليه. هو الأكثر أمانًا، وكلفته نحو 1 MB.
- **غير مضمَّن**: صرّح عنه في `peerDependencies`. يبقى الـ add-on الخاص بك صغيرًا جدًا ويعمل مع النسخة التي يأتي بها `sv`. وعندما تختلف الإصدارات الـ major، يعرض `sv` تحذيرًا ويطبع الأمر الذي يعيد التشغيل بالإصدار الذي بنيتَ عليه من `sv`: `npx sv@<peerDependencies.sv> add <your-addon>`.

إذا تعطّل add-on غير مضمَّن لدى مستخدميك، فبإمكانهم تشغيل ذلك الأمر، وبإمكانك نشر إصلاح لأحدث إصدار من `sv`. انظر [التضمين في الـ bundle](community#Publishing-Bundling).
