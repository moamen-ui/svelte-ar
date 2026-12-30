---
title: "[أنشئ add-on خاصًا بك]"
---

يشرح هذا الدليل كيف تنشئ add-ons مجتمعية لـ Svelte CLI وتختبرها وتنشرها.

## البدء السريع [#Quick-start]

أسهل طريقة لإنشاء add-on هي استخدام القالب `addon`:

```sh
npx sv create --template addon [path]
```

سيحتوي المشروع الجديد على ملفي `README.md` و`CONTRIBUTING.md` ليرشداك خطوة بخطوة.

## بنية المشروع [#Project-structure]

عادةً يبدو الـ add-on هكذا:

```js
import { transforms } from '@sveltejs/sv-utils';
import { defineAddon, defineAddonOptions } from 'sv';

export default defineAddon({
	id: 'addon-name',

	// optional, shown in prompts and tools that list add-ons (defaults to the `id` in title case)
	name: 'Cool Addon Name',

	shortDescription: 'a better description of what your addon does ;)',

	options: defineAddonOptions()
		.add('who', {
			question: 'To whom should the addon say hello?',
			type: 'string' // boolean | number | select | multiselect
		})
		.build(),

	setup: ({ dependsOn, runsAfter, isKit, unsupported, addOption }) => {
		if (!isKit) unsupported('Requires SvelteKit');
		dependsOn('vitest'); // required add-on
		runsAfter('prettier'); // ordering only

		// dynamically add options (e.g. based on workspace state or fetched data)
		// addOption('key', { question: '...', type: 'boolean', default: true });
	},

	run: ({ isKit, cancel, sv, options, file, language, directory }) => {
		// Add "Hello [who]!" to the root page
		sv.file(
			directory.kitRoutes + '/+page.svelte',
			transforms.svelte(({ ast, svelte }) => {
				svelte.addFragment(ast, `<p>Hello ${options.who}!</p>`);
			})
		);
	},

	nextSteps: ({ options }) => ['enjoy the add-on!']
});
```

ينقسم الـ CLI إلى اثنين من الـ packages بينهما حدّ واضح:

- [**`sv`**](sv) = **أين ومتى** يُنفَّذ العمل. هو المسؤول عن المسارات، وعن اكتشاف الـ workspace، وتتبّع الـ dependencies، وقراءة الملفات وكتابتها. ويتولى المحرّك تنسيق تشغيل الـ add-ons.
- [**`@sveltejs/sv-utils`**](sv-utils) = **ماذا** يُفعل بالمحتوى. يوفّر parsers وأدوات للغات وtransforms مضبوطة الأنواع. وكل ما فيه نقي (pure): لا يتعامل مع نظام الملفات ولا يعرف شيئًا عن الـ workspace.

[لماذا يوجد اثنان من الـ packages؟](faq#Why-are-there-two-packages-sv-and-sveltejs-sv-utils)

### الـ dependencies [#Dependencies]

تستقبل الدالة (function) `setup` الوسيط `draftOptions`، وهو الخيارات المختارة حتى الآن، فيمكن أن تتبعها الـ dependencies. أما `run` فتستقبل `options` النهائية. ويقبل `dependsOn` أيضًا خيارات مفضّلة لأي add-on رسمي: تجيب هذه الخيارات عن أسئلته حين يضيفه الـ CLI تلقائيًا، ويتجاهلها الـ CLI إذا اختاره المستخدم بنفسه.

```js
import { defineAddon, defineAddonOptions } from 'sv';

export default defineAddon({
	id: 'my-auth',

	options: defineAddonOptions()
		.add('database', {
			question: 'Store users in a database?',
			type: 'boolean',
			default: true
		})
		.build(),

	setup: ({ draftOptions, dependsOn, dependencyVersion }) => {
		// don't reconfigure a database the project already has
		if (draftOptions.database && !dependencyVersion('drizzle-orm')) {
			dependsOn('drizzle', { database: 'postgresql' });
		}
	},

	run: ({ options }) => {}
});
```

### التشغيل على المشاريع الجديدة والقائمة [#Running-on-new-and-existing-projects]

يمكن أن يعمل الـ add-on في عدة حالات:

- **`sv create`** يطبّقه على مشروع جديد أُنشئ لتوّه.
- **أول `sv add`** يطبّقه على مشروع قائم، وقد يكون له dependencies وإعدادات وتخصيصات خاصة به. افحص ما هو موجود قبل أن تغيّره.
- **أي `sv add` لاحق** قد يطبّق الـ add-on نفسه مرة أخرى. اجعل تغييراتك آمنة عند تكرارها، أو ادعم التحديث التدريجي عند الحاجة، أو توقف مع شرح السبب إذا لم تستطع المتابعة بأمان.

تحلّ `dependencyVersion` المراجع من نوع `catalog:` و`catalog:name` في workspaces الخاصة بـ pnpm وYarn وBun. استخدم `sv.dependency` و`sv.devDependency` لطلب تغيير الإصدارات بدلًا من استبدال هذه المراجع في `package.json`. ويسألك الـ CLI قبل تحديث الإدخالات المشتركة.

استخدم `setup` و`unsupported(reason)` للمتطلبات التي تخص المشروع كله، مثل اشتراط وجود SvelteKit. وفي `run`، افحص الملفات الموجودة أو استخدم `dependencyVersion(packageName)` قبل أن تضع التعديلات في قائمة الانتظار. وإذا وجدت إعدادات لا تستطيع تعديلها بأمان، فاستدعِ `cancel(reason)` **قبل** وضع أي تغييرات في قائمة الانتظار:

```js
import fs from 'node:fs';
import path from 'node:path';
import { defineAddon } from 'sv';

export default defineAddon({
	id: 'my-tool',
	options: {},
	setup: ({ isKit, unsupported }) => {
		if (!isKit) unsupported('Requires SvelteKit');
	},
	run: ({ cwd, cancel, sv }) => {
		if (fs.existsSync(path.join(cwd, 'my-tool.config.js'))) {
			return cancel('my-tool.config.js already exists; configure it manually');
		}

		sv.file('my-tool.config.js', () => 'export default {};\n');
	}
});
```

يتوقف هذا المثال عن قصد عند التشغيل الثاني، بدلًا من أن يكتب فوق إعدادات ربما عدّلها المستخدم. أما الملفات التي _يمكنك_ تحديثها بأمان، فالأفضل أن تستخدم لها transforms تترك الإدخالات الموجودة كما هي وتضيف ما ينقص فقط.

## التطوير [#Development]

يمكنك تشغيل الـ add-on محليًا باستخدام البروتوكول `file:`:

```sh
cd /path/to/test-project
npx sv add file:../path/to/my-addon
```

يتيح لك هذا التكرار السريع دون الحاجة إلى النشر على npm.

ويعمل البروتوكول `file:` أيضًا مع الـ add-ons المخصصة أو الخاصة التي لا تنوي نشرها، مثلًا لتوحيد إعداد المشاريع في فريقك أو مؤسستك.

> [!NOTE]
> يبني الـ script المسمّى `demo-add` الـ add-on تلقائيًا قبل تشغيله.

## الاختبار [#Testing]

يوفّر الـ module المسمّى `sv/testing` أدوات لاختبار الـ add-on. و`createSetupTest` هي factory يستقبل ما استوردته من vitest ويُرجع الدالة `setupTest`. تنشئ هذه الدالة (function) مشاريع SvelteKit حقيقية من القوالب، وتشغّل الـ add-on، وتتيح لك الوصول إلى الملفات الناتجة.

```js
import fs from 'node:fs';
import path from 'node:path';
import { expect } from '@playwright/test';
import { createSetupTest } from 'sv/testing';
import * as vitest from 'vitest';
import addon from './index.js';

const { test, testCases } = createSetupTest(vitest)(
	{ addon },
	{
		kinds: [
			{
				type: 'default',
				options: {
					'your-addon-name': { who: 'World' }
				}
			}
		],
		filter: (testCase) => testCase.variant.includes('kit'),
		browser: false
	}
);

test.concurrent.for(testCases)('my-addon $kind.type $variant', async (testCase, ctx) => {
	const cwd = ctx.cwd(testCase);

	const page = fs.readFileSync(path.resolve(cwd, 'src/routes/+page.svelte'), 'utf8');
	expect(page).toContain('Hello World!');
});
```

يجب أن يتضمن الملف `vitest.config.js` الإعداد العام (global setup) من `sv/testing`:

```js
import { defineConfig } from 'vitest/config';

export default defineConfig({
	test: {
		include: ['tests/**/*.test.{js,ts}'],
		globalSetup: ['tests/setup/global.js']
	}
});
```

ثم ملف الإعداد العام للاختبارات `tests/setup/global.js`:

```js
import path from 'node:path';
import { setupGlobal } from 'sv/testing';
// test projects are scaffolded into `<project-root>/.test-output`
const TEST_DIR = path.resolve(import.meta.dirname, '..', '..', '.test-output');

export default setupGlobal({ TEST_DIR });
```

## النشر [#Publishing]

### الـ bundling [#Bundling]

يعمل [tsdown](https://tsdown.dev/) bundle للـ add-ons المجتمعية في ملف واحد. ويعمل bundle لكل شيء ما عدا `sv` (فهو peer dependency يُوفَّر عند التشغيل).

ويعمل tsdown bundle لـ [`@sveltejs/sv-utils`](sv-utils) كذلك لتثبيت إصداره. ولإبقاء الـ add-on صغيرًا، يمكنك ألا تضمّه في الـ bundle بنقله إلى `peerDependencies` (فـ tsdown لا يعمل bundle للـ peers أبدًا):

```jsonc
"peerDependencies": {
	"sv": "^1.4.0",
	// resolved from the copy `sv` ships, `sv` warns on a major mismatch
	"@sveltejs/sv-utils": "^1.1.0"
}
```

أبقِ `sv` على الإصدار الذي اختبرت عليه: فإن اختلف الإصدار، يُطلب من المستخدمين تشغيل `npx sv@1.4.0 add <your-addon>`. انظر [المقايضة](faq#Should-my-add-on-bundle-sveltejs-sv-utils).

### `package.json`

يجب أن يكون للـ add-on الخاص بك `sv` بوصفه peer dependency. أما أي `dependencies` تصرّح عنها فلن تكون متاحة عند التشغيل، ولذلك يجب عمل bundle لكل شيء:

```jsonc
{
	"name": "@my-org/sv",
	"version": "1.0.0",
	"type": "module",
	// bundled entry point (tsdown outputs .mjs for ESM)
	"exports": {
		".": { "default": "./dist/index.mjs" }
	},
	"publishConfig": {
		"access": "public"
	},
	// packages declared here will not be available during runtime, it must be bundled
	"dependencies": {},
	"peerDependencies": {
		// minimum version required to run by this add-on
		"sv": "^0.13.0"
	},
	// Add the "sv-add" keyword so users can discover your add-on with https://www.npmx.dev/search?q=keyword:sv-add
	"keywords": ["sv-add", "svelte", "sveltekit"]
}
```

### الظهور في قائمة الـ CLI [#Get-listed-in-the-CLI]

يتيح `sv add` و`sv create` للمستخدمين اختيار الـ add-ons المجتمعية من قائمة قابلة للبحث، مرتبة بحسب عدد التنزيلات الأسبوعية. يظهر الـ add-on الخاص بك في القائمة إذا كانت له الكلمة المفتاحية `sv-add`، ولم يكن مهملًا (deprecated)، وكان له peer dependency على `sv` يكون أدنى إصدار فيه من الـ major نفسه الذي عليه `sv` عند المستخدم (فالنطاق `^0.13.0 || ^1.0.0` يُحتسب على أنه `0`). ويجلب الـ CLI القائمة من npm عند التشغيل، فيمكن أن يظهر add-on جديد بمجرد أن يشمله فهرس البحث في npm، دون انتظار إصدار جديد من `sv`.

### أسماء الـ packages [#Package-names]

تتبع التسمية [القيود](https://npmx.dev/package/validate-npm-package-name#user-content-naming-rules) نفسها المعمول بها في npm:

```sh
npx sv add my-addon
npx sv add @my-org/sv
npx sv add @my-org/foo
```

يمكن أيضًا تثبيت الـ add-on المنشور باسم `@<org>/sv` باسم `@<org>`. وكل ما يلي يشير إلى الـ package نفسه:

```sh
npx sv add @my-org
npx sv add @my-org/sv
npx sv add @my-org/sv@latest
```

ولإصدار محدد، أضف `@<semver>`:

```sh
npx sv add @my-org/sv@1.2.3
npx sv add my-addon@1.2.3
```

### نقاط الدخول [#Entry-points]

يبحث الـ CLI أولًا عن `./sv`. فإن لم يجده، يعود إلى نقطة الدخول `.`. وهذا يعني أن أمامك خيارين:

1. **التصدير الافتراضي** (لـ package مخصص للـ add-on وحده):

```json
{
	"name": "@my-org/sveltekit-addon",
	"exports": {
		".": "./dist/addon.mjs"
	}
}
```

2. **التصدير `./sv`** (للـ packages التي تصدّر وظائف أخرى أيضًا):

```json
{
	"name": "@my-org/sveltekit-addon",
	"exports": {
		".": "./dist/main.mjs",
		"./sv": "./dist/addon.mjs"
	}
}
```

### النشر على npm [#Publish-to-npm]

```sh
npm login
npm publish
```

> يشغّل `prepublishOnly` البناء تلقائيًا قبل النشر.

## الخطوات التالية [#Next-steps]

يمكنك اختياريًا عرض إرشادات في الطرفية بعد انتهاء عمل الـ add-on:

```js
import { color } from '@sveltejs/sv-utils';

export default defineAddon({
	// ...

	nextSteps: ({ options }) => [
		`Run ${color.command('npm run dev')} to start developing`,
		`Check out the docs at https://...`
	]
});
```

## توافق الإصدارات [#Version-compatibility]

ينبغي أن يحدد الـ add-on الخاص بك أدنى إصدار من `sv` في `peerDependencies`. وسيظهر لمستخدميك تحذير بعدم التوافق إذا كان الـ major في إصدار `sv` عندهم مختلفًا عن المحدد.

## أمثلة [#Examples]

انظر [الشيفرة المصدرية للـ add-ons الرسمية](https://github.com/sveltejs/cli/tree/main/packages/sv/src/addons) لأمثلة من الواقع.
