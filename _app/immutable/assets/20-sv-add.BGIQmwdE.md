---
title: sv add
---

يحدّث الأمر `sv add` مشروعًا موجودًا بوظائف جديدة.

## الاستخدام [#Usage]

```sh
npx sv add
```

```sh
npx sv add [add-ons]
```

يمكنك اختيار عدة add-ons مفصولة بمسافات من [القائمة أدناه](#Official-add-ons)، أو استخدام السؤال التفاعلي.

بعد كل تشغيل ناجح، يشغّل `sv add` الـ script المسمّى `format` أو `fmt` الخاص بالمستودع (أو بالـ monorepo) إن وُجد.

## الخيارات [#Options]

### `-C`, `--cwd`

مسار جذر مشروع Svelte(Kit) الخاص بك.

### `--no-git-check`

لا يحذّر من وجود تغييرات لم تُحفظ في commit.

### `--no-download-check`

لا يعرض تحذيرًا عند تنزيل الـ add-ons المجتمعية.

> [!NOTE]
> لم يراجع القائمون على Svelte الـ add-ons المجتمعية بحثًا عن شيفرة خبيثة! استخدمها وفق تقديرك.

### `--update-catalogs`

يسمح للـ add-ons بتحديث مدخلات الـ catalog المشتركة في pnpm أو Yarn أو Bun دون سؤال. افتراضيًا، يعرض `sv add` التغييرات المقترحة ويطلب التأكيد قبل كتابتها. وستحصل كل الـ packages في الـ workspace التي تستخدم تلك المدخلات على الإصدارات الجديدة. ولا يؤدي الرفض إلى التراجع عن الملفات الأخرى التي عدّلها الـ add-on بالفعل.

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

لا يسأل عن تثبيت الـ dependencies.

## الـ add-ons الرسمية [#Official-add-ons]

يطوّر فريق Svelte الـ add-ons الرسمية ويصونها في [مستودع Svelte CLI](https://github.com/sveltejs/cli)، وقد خضعت للفحص من حيث الجودة والأمان. والمجموعة صغيرة عن قصد: فهي تغطي التكاملات الشائعة الاستخدام والأفضل في فئتها، بينما يُنشر كل ما عداها بوصفه [add-on مجتمعيًا](#Community-add-ons). وتوضّح صفحة كل add-on ما يُعِدّه وما يتوفر له من خيارات.

- [أدوات الذكاء الاصطناعي](ai-tools) (`ai-tools`)
- [Better Auth](better-auth) (`better-auth`)
- [DevTools](devtools) (`devtools`)
- [Drizzle](drizzle) (`drizzle`)
- [الصور المحسّنة](enhanced-img) (`enhanced-img`)
- [ESLint](eslint) (`eslint`)
- [mdsvex](mdsvex) (`mdsvex`)
- [Paraglide JS](paraglide) (`paraglide`)
- [Playwright](playwright) (`playwright`)
- [Prettier](prettier) (`prettier`)
- [Storybook](storybook) (`storybook`)
- [الـ adapter في SvelteKit](sveltekit-adapter) (`sveltekit-adapter`)
- [Tailwind CSS](tailwind) (`tailwindcss`)
- [Vitest](vitest) (`vitest`)

## الـ add-ons المجتمعية [#Community-add-ons]

> [!NOTE]
> لم يراجع القائمون على Svelte الـ add-ons المجتمعية بحثًا عن شيفرة خبيثة!

الـ add-ons المجتمعية هي الـ packages على npm التي ينشرها المجتمع. ابحث عن add-ons للمكتبات والأدوات التي تحبها. يبني كثير من المطورين add-ons لـ `sv` لتصبح تكاملاتهم قابلة للتثبيت بأمر واحد. يمكنك العثور عليها في [npmx](https://www.npmx.dev/search?q=keyword:sv-add) بالبحث عن الكلمة المفتاحية (keyword): `sv-add`.

```sh
# Install a community addon-on
npx sv add my-addon

# Also works with org names
npx sv add @supacool/sv

# As a shorthand, packages named `sv` can be omitted
npx sv add @supacool

# Use a local add-on (for development or internal use)
npx sv add file:../path/to/my-addon

# Mix and match official and community add-ons
npx sv add eslint @supacool

# Also works when creating a new project directly
npx sv create --add eslint @supacool
```

> [!NOTE]
> في Windows PowerShell، الرمز `@` رمز خاص يجب وضعه بين علامتي اقتباس مفردتين. مثال: `npx sv add '@supacool'`.

هل تريد إنشاء add-on خاص بك؟ راجع [توثيق الـ add-ons](community).
