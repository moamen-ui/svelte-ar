---
title: sv create
---

ينشئ الأمر `sv create` مشروع SvelteKit جديدًا، مع خيارات [لإعداد وظائف إضافية](sv-add#Official-add-ons).

## الاستخدام [#Usage]

```sh
npx sv create [options] [path]
```

## الخيارات [#Options]

### `--from-playground <url>`

ينشئ مشروع SvelteKit من رابط [playground](/playground). ينزّل هذا الخيار كل ملفات الـ playground، ويكتشف الـ dependencies الخارجية، ويُعدّ بنية مشروع SvelteKit كاملة جاهزة للعمل.

مثال:

```sh
npx sv create --from-playground="https://svelte.dev/playground/hello-world"
```

### `--template <name>`

القالب الذي يُستخدم للمشروع:

- `minimal` — هيكل بسيط جدًا لتطبيقك الجديد
- `demo` — تطبيق عرضي فيه لعبة تخمين كلمات تعمل دون JavaScript
- `library` — قالب لمكتبة Svelte، مُعدّ للعمل مع `svelte-package`
- `addon` — قالب لـ add-on مجتمعي، جاهز للاختبار والنشر

### `--types <option>`

هل يُضاف فحص الأنواع (type checking) إلى المشروع وكيف:

- `ts` — يستخدم ملفات `.ts` افتراضيًا، و`lang="ts"` مع الـ components في ملفات `.svelte`
- `jsdoc` — يستخدم [صياغة JSDoc](https://www.typescriptlang.org/docs/handbook/jsdoc-supported-types.html) للأنواع

### `--no-types`

يمنع إضافة فحص الأنواع (type checking). لا ننصح بذلك!

### `--add [add-ons...]`

يضيف الـ add-ons إلى المشروع ضمن الأمر `create`، بالصيغة نفسها المستخدمة في [sv add](sv-add#Usage).

مثال:

```sh
npx sv create --add eslint prettier [path]
```

### `--no-add-ons`

يشغّل الأمر دون سؤال الـ add-ons التفاعلي

### `--no-download-check`

لا يعرض تحذيرًا عند تنزيل الـ add-ons المجتمعية.

> [!NOTE]
> لم يراجع القائمون على Svelte الـ add-ons المجتمعية بحثًا عن شيفرة خبيثة! استخدمها وفق تقديرك.

### `--addon-name <name>`

يحدّد اسم الـ package عند إنشاء قالب add-on. يقبل `@<org>/<pkg>` أو `<pkg>`. وإذا لم تحدّده فسيُطلب منك الاسم.

### `--install <package-manager>`

يثبّت الـ dependencies باستخدام package manager محدد:

- `npm`
- `pnpm`
- `yarn`
- `bun`
- `deno`

### `--package-manager <package-manager>`

يستخدم package manager محددًا دون سؤال. القيم هي نفسها قيم `--install`. اجمعه مع `--no-install` لتهيئة المشروع له دون تثبيت.

### `--no-install`

يمنع تثبيت الـ dependencies.

### `--no-dir-check`

يتجاوز التحقق من أن المجلد المستهدف فارغ.
