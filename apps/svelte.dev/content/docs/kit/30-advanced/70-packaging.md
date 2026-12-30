---
title: "إنشاء الـ packages"
---

يمكنك استخدام SvelteKit لبناء التطبيقات وكذلك مكتبات الـ components، وذلك بالـ package المسمّى `@sveltejs/package` (وفي الأمر `npx sv create` خيار يعدّه لك).

عندما تبني تطبيقًا، فإن محتويات `src/routes` هي الجزء الموجّه للعموم، بينما يضم [`src/lib`]($lib) المكتبة الداخلية لتطبيقك.

تتشابه بنية مكتبة الـ components تمامًا مع بنية تطبيق SvelteKit، إلا أن `src/lib` هو الجزء الموجّه للعموم، ويُستخدم ملف `package.json` الجذر لنشر الـ package. أما `src/routes` فقد يكون موقع توثيق أو عرض توضيحي يرافق المكتبة، وقد يكون مجرد بيئة تجارب تستخدمها أثناء التطوير.

يأخذ الأمر `svelte-package` من `@sveltejs/package` محتويات `src/lib` ويولّد مجلد `dist` (يمكن [ضبطه](#Options)) يحتوي على ما يلي:

- `dist/src` - يضم الملفات التي يستخدمها الناس أثناء التشغيل. تُحوَّل ملفات TypeScript إلى JavaScript، وتُنسخ الـ components الخاصة بـ Svelte كما هي حرفيًا عدا إعادة كتابة الـ imports.
- `dist/types` - يضم [تعريفات الأنواع (type definitions)](#TypeScript) و[خرائط التصريح (declaration map)](#Source-maps). وتُنسخ ملفات JSON إلى هنا أيضًا حتى تُحَلّ الـ imports في ملفات التصريح. يمكنك [إيقاف التوليد](#Options)، لكننا نوصي بنشر الأنواع حتى لو كتبت مكتبتك بـ JavaScript.

ويفحص `svelte-package` كذلك ملف `package.json` بحثًا عن الأخطاء الشائعة. وإذا كنت ترقّي مكتبة قائمة، فانظر [الـ migration من الإصدار 3 إلى 4](#Migrating-from-version-3-to-4).

## تشريح ملف package.json [#Anatomy-of-a-package.json]

لأنك الآن تبني مكتبة للاستخدام العام، يصبح محتوى `package.json` أهم. فمن خلاله تضبط نقاط دخول الـ package، والملفات التي تُنشر على npm، والـ dependencies التي تعتمد عليها مكتبتك. لنستعرض أهم الحقول واحدًا واحدًا.

### الحقل name [#name]

هذا هو اسم الـ package. سيتمكن الآخرون من تثبيته بهذا الاسم، وسيظهر على العنوان `https://npmjs.com/package/<name>`.

```json
{
	"name": "your-library"
}
```

اقرأ المزيد عنه [هنا](https://docs.npmjs.com/cli/v9/configuring-npm/package-json#name).

### الحقل license [#license]

ينبغي أن يحتوي كل package على حقل الرخصة ليعرف الناس كيف يُسمح لهم باستخدامه. ومن الرخص الشائعة جدًا والمتساهلة في التوزيع وإعادة الاستخدام دون ضمان الرخصة `MIT`.

```json
{
	"license": "MIT"
}
```

اقرأ المزيد عنه [هنا](https://docs.npmjs.com/cli/v9/configuring-npm/package-json#license). لاحظ أن عليك أيضًا تضمين ملف `LICENSE` في الـ package.

### الحقل files [#files]

يخبر هذا الحقل npm بالملفات التي سيجمعها ويرفعها إلى npm. ويجب أن يحتوي على مجلد المخرجات (`dist` افتراضيًا). أما `package.json` و`README` و`LICENSE` فتُضمَّن دائمًا، فلا حاجة إلى ذكرها.

```json
{
	"files": ["dist"]
}
```

لاستبعاد الملفات غير الضرورية (مثل unit tests، أو الـ modules التي تُستورد من `src/routes` فقط وما شابه) يمكنك إضافتها إلى ملف `.npmignore`. وينتج عن ذلك packages أصغر حجمًا وأسرع تثبيتًا.

اقرأ المزيد عنه [هنا](https://docs.npmjs.com/cli/v9/configuring-npm/package-json#files).

### الحقل exports [#exports]

يحتوي الحقل `"exports"` على نقاط دخول الـ package. وإذا أنشأت مشروع مكتبة جديدًا عبر `npx sv create`، فسيُضبط على export واحد هو جذر الـ package:

```json
{
	"exports": {
		".": {
			"types": "./dist/types/index.d.ts",
			"svelte": "./dist/src/index.js"
		}
	}
}
```

يخبر هذا أدوات الـ bundling وغيرها من الأدوات بأن الـ package ليس له سوى نقطة دخول واحدة هي الجذر، وأن كل شيء ينبغي أن يُستورد من خلالها، هكذا:

```js
// @errors: 2307
import { Something } from 'your-library';
```

المفتاحان (key) `types` و`svelte` هما [شرطا تصدير (export condition)](https://nodejs.org/api/packages.html#conditional-exports). يخبران الأدوات بالملف الذي تستورده عندما تبحث عن الاستيراد `your-library`:

- يرى TypeScript الشرط `types` فيبحث عن تعريفات الأنواع في `dist/types` (احرص على وضع `types` قبل الشروط الخاصة بوقت التشغيل (runtime)). وإذا كنت لا تنشر تعريفات الأنواع، فاحذف هذا الشرط.
- ترى الأدوات التي تعرف Svelte الشرط `svelte` فتدرك أن هذه مكتبة components لـ Svelte. وإذا نشرت مكتبة لا تصدّر أي components من Svelte ويمكن أن تعمل في مشاريع غير Svelte أيضًا (مثل مكتبة stores)، فيمكنك استبدال هذا الشرط بـ `default`.

لا حاجة إلى تصدير `./package.json` صراحةً.

يمكنك تعديل `exports` كما تشاء وتوفير نقاط دخول أكثر. فمثلًا، إذا أردت بدلًا من ملف `src/lib/index.js` الذي يعيد تصدير الـ components أن تتيح الـ component الموجود في `src/lib/Foo.svelte` مباشرةً، فيمكنك إنشاء خريطة الـ exports التالية...

```json
{
	"exports": {
		"./Foo.svelte": {
			"types": "./dist/types/Foo.d.svelte.ts",
			"svelte": "./dist/src/Foo.svelte"
		}
	}
}
```

...وسيتمكن مستهلك مكتبتك من استيراد الـ component هكذا:

```js
// @filename: ambient.d.ts
declare module 'your-library/Foo.svelte';

// @filename: index.js
// ---cut---
import Foo from 'your-library/Foo.svelte';
```

وبوجه عام، كل مفتاح في خريطة الـ exports هو المسار الذي سيضطر المستخدم إلى استخدامه لاستيراد شيء من الـ package، وقيمته هي مسار الملف الذي سيُستورد، أو خريطة من شروط التصدير تحتوي بدورها على مسارات الملفات هذه.

اقرأ المزيد عن `exports` [هنا](https://nodejs.org/docs/latest-v18.x/api/packages.html#package-entry-points).

## TypeScript

يستخدم `svelte-package` مشروع TypeScript واحدًا لكامل [مجلد الإدخال](#Options). ويوفّر مُحوِّل محتوى (content mapper) خاصًا به لملفات `.svelte` فقط، بصرف النظر عن المحوِّلات المضبوطة في `tsconfig.json` أو `jsconfig.json`.

وجّه الشرط `types` في كل [export](#Anatomy-of-a-package.json-exports) إلى ملف التصريح المقابل له. ولاحظ الفرق بين الـ component والـ module الذي يستخدم runes:

- `dist/src/index.js` ← `dist/types/index.d.ts`
- `dist/src/Foo.svelte` ← `dist/types/Foo.d.svelte.ts`
- `dist/src/Foo.svelte.js` ← `dist/types/Foo.svelte.d.ts`

يولّد `svelte-package` افتراضيًا ملفات التصريح، وينسخ ملفات التصريح المكتوبة يدويًا إلى `dist/types`. وإذا كان الاثنان سينتجان الملف نفسه، يفشل البناء. فمثلًا، إذا كان لديك `index.js` و`index.d.ts`، فغيّر اسم ملف التصريح المكتوب يدويًا إلى `public.d.ts` ووجّه الشرط `types` إلى `./dist/types/public.d.ts`. وإذا كنت توفّر كل ملفات التصريح بنفسك، فاستخدم `--no-types` لنسخها دون توليد ملفات جديدة.

## أفضل الممارسات [#Best-practices]

تجنّب استخدام الـ modules الخاصة بـ SvelteKit مثل `$app/env` في الـ packages التي تنشرها، ما لم تقصد أن تستهلكها مشاريع SvelteKit وحدها. فبدلًا من `import { browser } from '$app/env'` مثلًا، يمكنك استخدام `import { BROWSER } from 'esm-env'` ([انظر توثيق esm-env](https://github.com/benmccann/esm-env)). وقد ترغب أيضًا في تمرير أشياء مثل الـ URL الحالي أو إجراء التنقّل كـ prop بدلًا من الاعتماد المباشر على `$app/state` و`$app/navigation` وما شابهها. وكتابة تطبيقك بهذه الطريقة الأعم تسهّل أيضًا إعداد أدوات الاختبار وعروض واجهة المستخدم التوضيحية وغيرها.

استخدم [subpath imports](https://nodejs.org/api/packages.html#subpath-imports) لتعريف الأسماء البديلة (alias) في شيفرة المكتبة. فـ `svelte-package` يعيد كتابة الـ imports التي تبدأ بـ `#` من الحقل `imports` في ملف `package.json` إلى مسارات نسبية عند تجهيز الـ package.

فكّر بعناية في ما إذا كانت التغييرات التي تجريها على الـ package إصلاح خطأ أم ميزة جديدة أم تغييرًا كاسرًا (breaking change)، وحدّث إصدار الـ package وفقًا لذلك. ولاحظ أن حذف أي مسار من `exports` في مكتبتك القائمة، أو أي شرط `export` داخل هذه المسارات، يُعدّ تغييرًا كاسرًا.

```json
{
	"exports": {
		".": {
			"types": "./dist/types/index.d.ts",
// changing `svelte` to `default` is a breaking change:
---			"svelte": "./dist/src/index.js"---
+++			"default": "./dist/src/index.js"+++
		},
// removing this is a breaking change:
---		"./foo": {
			"types": "./dist/types/foo.d.ts",
			"svelte": "./dist/src/foo.js",
			"default": "./dist/src/foo.js"
		},---
// adding this is ok:
+++		"./bar": {
			"types": "./dist/types/bar.d.ts",
			"svelte": "./dist/src/bar.js",
			"default": "./dist/src/bar.js"
		}+++
	}
}
```

## الـ source maps [#Source-maps]

يمكنك إنشاء ما يُسمى declaration maps (ملفات `d.ts.map`) بضبط `"declarationMap": true` في ملف `tsconfig.json`. وهذا يتيح لمحررات مثل VS Code الانتقال إلى ملف `.ts` أو `.svelte` الأصلي عند استخدام ميزات مثل _الانتقال إلى التعريف (Go to Definition)_. ويعني ذلك أنك تحتاج أيضًا إلى نشر ملفات المصدر مع مجلد `dist`، بحيث يؤدي المسار النسبي داخل ملفات التصريح إلى ملف موجود على القرص. وبافتراض أن شيفرة مكتبتك كلها داخل `src/lib` كما يقترح الـ CLI الخاص بـ Svelte، فالأمر بسيط: أضف `src/lib` إلى `files` في ملف `package.json`:

```json
{
	"files": [
		"dist",
		"!dist/**/*.test.*",
		"!dist/**/*.spec.*",
		+++"src/lib",
		"!src/lib/**/*.test.*",
		"!src/lib/**/*.spec.*"+++
	]
}
```

## الخيارات [#Options]

يقبل `svelte-package` الخيارات التالية:

- `-w`/`--watch` — يراقب الملفات في `src/lib` بحثًا عن تغييرات ويعيد بناء الـ package
- `-i`/`--input` — مجلد الإدخال الذي يحتوي على كل ملفات الـ package. الافتراضي `src/lib`
- `-o`/`--output` — مجلد المخرجات الذي تُكتب فيه الملفات المعالَجة. ينبغي أن يشير `exports` في `package.json` إلى ملفات داخله، وأن يتضمن المصفوفة `files` هذا المجلد. الافتراضي `dist`
- `-p`/`--preserve-output` — يمنع حذف مجلد المخرجات قبل التجهيز. الافتراضي `false`، أي أن مجلد المخرجات يُفرَّغ أولًا
- `-t`/`--types` — يولّد [تعريفات الأنواع](#TypeScript) (وهو الافتراضي). استخدم `--no-types` لإيقاف التوليد
- `--tsconfig` - مسار ملف tsconfig أو jsconfig. وعند عدم تحديده، يبحث عن أقرب ملف tsconfig/jsconfig في المسارات الأعلى ضمن مساحة العمل.

## النشر [#Publishing]

لنشر الـ package الناتج:

```sh
npm publish
```

## أمور يجب الانتباه لها [#Caveats]

يجب أن تكون كل imports الملفات النسبية (relative) محددة بالكامل وفق خوارزمية ESM في Node. ويعني هذا أنه بالنسبة إلى ملف مثل `src/lib/something/index.js`، يجب أن تكتب اسم الملف مع امتداده:

```js
// @errors: 2307
import { something } from './something+++/index.js+++';
```

أما بالنسبة إلى ملف TypeScript مثل `src/lib/helper.ts`، فيمكنك استيراد `./helper.js` أو `./helper.ts`. ويعيد `svelte-package` دائمًا كتابة imports الـ `.ts` و`.mts` النسبية إلى `.js` و`.mjs` في ملفات وقت التشغيل، بما في ذلك أنماط `import.meta.glob` الثابتة (static).

## الـ migration من الإصدار 3 إلى 4 [#Migrating-from-version-3-to-4]

- استخدم Svelte 5 أو أحدث. يثبّت `svelte-package` النسخة 7 من TypeScript كـ dependency، فلا حاجة إلى ترقية إصدار TypeScript في مشروعك. ويتطلب تشغيل `svelte-package` إصدار Node.js المطابق لـ `^24.22.0 || >=26.9.0`. ولا ينطبق هذا الشرط على مستهلكي مكتبتك.
- تنتقل الملفات التي تُستخدم أثناء التشغيل إلى `dist/src` وملفات التصريح إلى `dist/types`. حدّث كل [نقطة دخول](#Anatomy-of-a-package.json-exports)، بما في ذلك exports ذات الأحرف البديلة (wildcard) وحقول `main` و`module` و`types` في المستوى الأعلى. وراجع كذلك أي مسارات في `sideEffects`. وبالنسبة إلى exports الـ components المباشرة، غيّر `./dist/Foo.svelte.d.ts` إلى `./dist/types/Foo.d.svelte.ts`.
- استخدم شرط التصدير `svelte` بدلًا من الاعتماد على الحقل `svelte` القديم في المستوى الأعلى. وإذا أبقيت هذا الحقل، فحدّث مساره أيضًا.
- إذا كنت تستخدم `kit.files.lib` لتغيير مجلد الإدخال، فمرّر `--input` بدلًا منه. واستبدل `$lib` وأي أسماء بديلة (alias) مخصصة في SvelteKit بـ [subpath imports](#Best-practices) في `package.json`، مثل `"#lib/*": "./src/lib/*"`.
- استخدم الامتداد `.svelte` للـ components. لم يعد `svelte-package` يشغّل preprocessors ولا يدعم امتدادات الـ components المخصصة. وإذا كانت components مكتبتك تحتاج إلى معالجة مسبقة، فأنشئ عملية من خطوتين: أخرج الملفات المعالَجة أولًا إلى مجلد مؤقت، ثم شغّل التجهيز على ذلك المجلد.
- إذا كنت قد استبدلت سابقًا ملف تصريح مولَّدًا بملف مكتوب يدويًا، فـ[غيّر اسم الملف المكتوب يدويًا أو استخدم `--no-types`](#TypeScript). فالتصريحات المتعارضة تسبب الآن خطأ في البناء.
