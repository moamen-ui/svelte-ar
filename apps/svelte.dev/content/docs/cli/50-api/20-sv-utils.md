---
title: sv-utils
---

الـ package المسمّى `@sveltejs/sv-utils` أداة مساعدة للـ add-ons، تحلّل الشيفرة وتحوّلها وتولّدها.

```sh
npm install -D @sveltejs/sv-utils
```

> [!NOTE]
> ضمّن `@sveltejs/sv-utils` في الـ bundle الخاص بالـ add-on لتثبيت إصداره، أو صرّح عنه في `peerDependencies` لاستخدام النسخة التي يأتي بها `sv`. انظر [المقايضة](faq#Should-my-add-on-bundle-sveltejs-sv-utils).

## transforms

تُعدّ `transforms` مجموعة من الدوال (function) الواعية بالـ parser تتيح لك تعديل الملفات عبر شجرة الصياغة المجردة (AST). وهي تقبل دالة callback. وقد صُمّمت قيمتها المُرجعة لتُمرَّر مباشرة إلى `sv.file()`. ونوع الـ parser مدمج في نوع الـ transform، فلا يمكن أن تحلّل ملف إعدادات Vite بوصفه ملف Svelte عن طريق الخطأ، لأنك لا تستدعي أي parser بنفسك.

يحقن كل transform الأدوات ذات الصلة داخل الـ callback، فلا تحتاج إلى أكثر من import واحد:

```js
import { transforms } from '@sveltejs/sv-utils';

transforms.script(/* ... */);
transforms.svelte(/* ... */);
// ...
```

### `transforms.script`

يحوّل ملف JavaScript/TypeScript. يستقبل الـ callback الكائن `{ ast, comments, content, js }`.

```js
// @noErrors
import { transforms } from '@sveltejs/sv-utils';

sv.file(
	file.viteConfig,
	transforms.script(({ ast, js }) => {
		js.imports.addDefault(ast, { as: 'foo', from: 'foo' });
		js.vite.addPlugin(ast, { code: 'foo()' });
	})
);
```

### `transforms.svelte`

يحوّل component في Svelte. يستقبل الـ callback الكائن `{ ast, content, svelte, js }`.

```js
// @noErrors
import { transforms } from '@sveltejs/sv-utils';

sv.file(
	layoutPath,
	transforms.svelte(({ ast, svelte }) => {
		svelte.addFragment(ast, '<Foo />');
	})
);
```

### `transforms.svelteScript`

يحوّل component في Svelte مع ضمان وجود كتلة `<script>`. مرّر `{ language }` وسيطًا (argument) أول. يستقبل الـ callback الكائن `{ ast, content, svelte, js }` حيث لا تكون `ast.instance` قيمة `null` أبدًا.

```js
// @noErrors
import { transforms } from '@sveltejs/sv-utils';

sv.file(
	layoutPath,
	transforms.svelteScript({ language: 'ts' }, ({ ast, svelte, js }) => {
		js.imports.addDefault(ast.instance.content, { as: 'Foo', from: './Foo.svelte' });
		svelte.addFragment(ast, '<Foo />');
	})
);
```

### `transforms.css`

يحوّل ملف CSS. يستقبل الـ callback الكائن `{ ast, content, css }`.

```js
// @noErrors
import { transforms } from '@sveltejs/sv-utils';

sv.file(
	file.stylesheet,
	transforms.css(({ ast, css }) => {
		css.addAtRule(ast, { name: 'import', params: "'tailwindcss'" });
	})
);
```

### `transforms.json`

يحوّل ملف JSON. عدّل الكائن `data` مباشرة. يستقبل الـ callback الكائن `{ data, content, json }`.

```js
// @noErrors
import { transforms } from '@sveltejs/sv-utils';

sv.file(
	file.typeConfig,
	transforms.json(({ data }) => {
		data.compilerOptions ??= {};
		data.compilerOptions.strict = true;
	})
);
```

### `transforms.yaml` / `transforms.toml`

النمط نفسه المستخدم في `transforms.json`، لملفات YAML وTOML على التوالي. يستقبل الـ callback الكائن `{ data, content }`.

### `transforms.text`

يحوّل ملفًا نصيًا عاديًا (.env و.gitignore وغيرهما). لا يوجد parser هنا: سلسلة نصية (string) تدخل وسلسلة نصية تخرج. يستقبل الـ callback الكائن `{ content, text }`.

```js
// @noErrors
import { transforms } from '@sveltejs/sv-utils';

sv.file(
	'.env',
	transforms.text(({ content }) => {
		return content + '\nDATABASE_URL="file:local.db"';
	})
);
```

### إلغاء الـ transform [#Aborting-a-transform]

أرجِع `false` من أي callback خاص بـ transform لإلغائه، وعندها يُرجَع المحتوى الأصلي دون تغيير.

```js
// @noErrors
import { transforms } from '@sveltejs/sv-utils';

sv.file(
	'eslint.config.js',
	transforms.script(({ ast, js }) => {
		const { value: existing } = js.exports.createDefault(ast, { fallback: myConfig });
		if (existing !== myConfig) {
			// config already exists, don't touch it
			return false;
		}
		// ... continue modifying ast
	})
);
```

### الاستخدام المستقل والاختبار [#Standalone-usage-testing]

الـ transforms دوال (function) curried: استدعِها بالـ callback أولًا، ثم طبّقها على المحتوى:

```js
import { transforms } from '@sveltejs/sv-utils';

const transform = transforms.script(({ ast, js }) => {
	js.imports.addDefault(ast, { as: 'foo', from: 'foo' });
});
const result = transform('export default {}');
```

### قابلية التركيب [#Composability]

إذا احتجت إلى الجمع بين transforms وتعديلات خام، فاستخدم `sv.file` مع callback للمحتوى، واستدعِ الـ transform الـ curried يدويًا:

```js
// @noErrors
sv.file(path, (content) => {
	// curried
	const transform = transforms.script(({ ast, js }) => {
		js.imports.addDefault(ast, { as: 'foo', from: 'bar' });
	});

	// parser manipulation
	content = transform(content);

	// raw string manipulation
	content = content.replace('foo', 'baz');

	return content;
});
```

ويمكن للـ add-ons أيضًا تصدير دوال (function) transform قابلة لإعادة الاستخدام:

```js
// @errors: 7006
import { transforms } from '@sveltejs/sv-utils';

// reusable - export from your package
export const addFooImport = transforms.svelte(({ ast, svelte, js }) => {
	svelte.ensureScript(ast, { language });
	js.imports.addDefault(ast.instance.content, { as: 'Foo', from: './Foo.svelte' });
});
```

```js
sv.file('+page.svelte', addFooImport);
sv.file('index.svelte', addFooImport);
```

## الـ parsers (المستوى المنخفض) [#Parsers-(low-level)]

تلبّي `transforms` حاجة معظم المستخدمين (مثل التحليل المشروط ومعالجة الأخطاء حول الـ parser). وإن لم تكفِك، فهناك `parse`، وهو API منخفض المستوى متاح لك:

```js
// @noErrors
import { parse } from '@sveltejs/sv-utils';

const { ast, generateCode } = parse.script(content);
const { ast, generateCode } = parse.svelte(content);
const { ast, generateCode } = parse.css(content);
const { data, generateCode } = parse.json(content);
const { data, generateCode } = parse.yaml(content);
const { data, generateCode } = parse.toml(content);
const { ast, generateCode } = parse.html(content);
```

## أدوات اللغات [#Language-tooling]

تتوفر helpers مرتبة في فضاءات أسماء (namespace) لتعديل الـ AST:

- **`js.*`** - الـ imports والـ exports والكائنات (object) والمصفوفات (array) والمتغيرات (variable) والدوال (function)، وhelpers خاصة بإعدادات Vite وبـ SvelteKit
- **`css.*`** - القواعد والتصريحات والـ at-rules والـ imports
- **`svelte.*`** - ensureScript وaddSlot وaddFragment
- **`json.*`** - arrayUpsert وpackageScriptsUpsert
- **`html.*`** - التعامل مع السمات (attribute)
- **`text.*`** - `add` (للإضافة إن لم يكن السطر موجودًا) أو `set` للأسطر في الملفات المسطحة (.env و.gitignore)

## إعدادات Svelte [#Svelte-config]

يمكن أن تكون إعدادات svelte/kit في مكانين: تُمرَّر مباشرة إلى الـ plugin المسمّى `sveltekit()` في `vite.config.{js,ts}`، أو تكون تصديرًا افتراضيًا في ملف منفصل `svelte.config.{js,ts}`. والمشاريع التي ينشئها `sv` تحتفظ بإعداداتها داخل `vite.config.js` ولا تأتي بملف `svelte.config.js`.

تتيح `svelteConfig` للـ add-ons قراءة تلك الإعدادات وتعديلها أينما وُجدت - في وسيط `sveltekit()` داخل `vite.config.{js,ts}`، أو في التصدير الافتراضي لـ `svelte.config.{js,ts}` - دون أن تحتاج إلى معرفة أيهما المستخدم.

### `svelteConfig.edit`

تحدد الخيارات بأسمائها، ويكتب الـ helper كل خيار في المكان الصحيح، فلا تتعامل أبدًا مع تداخل `kit` بنفسك. الخيارات على مستوى Svelte (`compilerOptions` و`preprocess` و`extensions` و`vitePlugin`) تكون على كائن (object) الإعدادات نفسه؛ وكل ما عداها (`adapter` و`alias` و`files` و`typescript` وغيرها) هو خيار من خيارات kit، أي أنه يوضع مباشرةً في وسيط `sveltekit()` في ملف إعدادات Vite، أو يوضع متداخلًا داخل `kit` في `svelte.config`.

```js
// @noErrors
import { svelteConfig } from '@sveltejs/sv-utils';

// inside an add-on's `run({ sv, cwd })`:
svelteConfig.edit({ sv, cwd }, ({ ast, property, override, js }) => {
	// svelte-level option - get-or-create its value, then mutate in place:
	js.array.append(property('extensions', { fallback: js.array.create() }), '.svx');

	// kit option - routed automatically, no `kit` nesting to think about:
	js.imports.addDefault(ast, { from: '@sveltejs/adapter-node', as: 'adapter' });
	override({
		adapter: js.functions.createCall({ name: 'adapter', args: [], useIdentifiers: true })
	});
});
```

- **`property(name, { fallback })`** - تجلب قيمة الخيار أو تنشئها لتعدّلها في مكانها، مثل المصفوفات (array) والكائنات المتداخلة.
- **`override(props, { dropLeadingComments })`** - تضبط الخيارات أو تستبدلها؛ ويزيل `dropLeadingComments` تعليقًا سابقًا لم يعد صالحًا (مثل ملاحظة adapter-auto عند التحويل إلى adapter آخر).
- **`config`** - كائن الإعدادات الخام بعد تحديد موضعه، للتعديلات التي تحتاج إلى عمليات AST أدنى مستوى. وفي إعدادات Vite يكون هو الكائن الممرَّر إلى `sveltekit()`.

تكتب عبر `sv.file`، فيُتتبَّع التعديل مثل أي تعديل آخر. وإذا لم يكن في المشروع أي من ملفي الإعدادات، يُنشأ `svelte.config.js`.

### `svelteConfig.find` / `svelteConfig.read`

لبنتان منخفضتا المستوى، وكلتاهما تقرأ الملفات المرشحة عبر `read(path)` تُحقن من الخارج (وتُرجع محتوى الملف أو `null`) ليبقى الاكتشاف ثابتًا - فلا تُنفَّذ الإعدادات أبدًا:

- **`svelteConfig.find(read)`** - تُرجع `{ path, kind }` أو `null` (قيمة `kind` هي `'vite'` أو `'svelte'`؛ وتفوز `svelte.config` إذا وُجد الاثنان).
- **`svelteConfig.read(read)`** - تحدد الموضع وتحلّل في مرة واحدة، وتُرجع `{ location, config, kit }` أو `null`، حيث `config` و`kit` هما تعبيرا كائن (object expression).

## الـ helpers الخاصة بالـ package manager [#Package-manager-helpers]

تصف الـ add-ons ما تحتاج إليه؛ وتختار الـ helpers الملف والصيغة المناسبين لـ package manager المشروع وإصداره، ولا تفعل شيئًا حيث لا ينطبق ذلك.

### `pm.allowBuilds`

تسمح للـ packages بتشغيل scripts التثبيت الخاصة بها (البناءات الأصلية مثل `esbuild` و`sharp`). مرّر سياق `run` الخاص بالـ add-on كما هو، ولا حاجة إلى فحص الـ package manager.

```js
// @noErrors
import { pm } from '@sveltejs/sv-utils';

// inside an add-on's `run({ sv, file, cwd, packageManager })`:
pm.allowBuilds({ sv, file, cwd, packageManager, packages: ['my-native-dep'] });
```

يمنع pnpm وحده scripts التثبيت اليوم، أما بقية الـ package managers فلا تفعل شيئًا. وفي pnpm، يحدد الإصدار الذي سيعمل في `cwd` الصيغة المستخدمة:

- pnpm `>= 10.26`: تكتب في الخريطة الموحدة `allowBuilds` (`{ pkg: true }`)، وتنقل إليها أي قائمة قديمة باسم `onlyBuiltDependencies`.
- pnpm `10.5` إلى `10.25`: تكتب في القائمة القديمة `onlyBuiltDependencies`.
- pnpm `< 10.5`: لا تكتب شيئًا.

### `pm.version`

تُرجع `{ major, minor, patch, version }` للـ package manager الذي سيعمل في `cwd` (فيتقدم إصدار المشروع المثبّت على إصدار من استدعى الأمر)، أو `undefined` إذا كان غير معروف. ونتائجها memoized.

فضّل الـ helpers الموجّهة لحالات الاستخدام المذكورة أعلاه. ولا تلجأ إلى `pm.version` إلا لما لا تغطيه، وعامل `undefined` على أنه «غير معروف» لا «قديم».

```js
// @noErrors
import { pm } from '@sveltejs/sv-utils';

const v = pm.version({ cwd, packageManager });
```

> [!NOTE]
> فضاء الأسماء `pnpm` (`pnpm.allowBuilds` و`pnpm.supportsWorkspaceSettings`) مهمل (deprecated) لصالح `pm`.

## صفحات العرض التوضيحي [#Demo-pages]

### `defineDemoPage`

تربط عرضًا توضيحيًا للـ add-on بمشروع SvelteKit. يُدرَج كل عرض في post-it عائم اسمه `DemoLinks` يُعرض من الـ layout الجذر، مهما كان القالب. وتُرجع الأجزاء التي تعمل لها spread داخل `sv.file()`:

```js
// @noErrors
import { defineDemoPage } from '@sveltejs/sv-utils';

const demo = defineDemoPage('my-addon', language, directory.kitRoutes);

sv.file(...demo.links); // adds `/demo/my-addon` to `<routes>/demo/DemoLinks.svelte`
sv.file(...demo.layout); // renders `<DemoLinks />` in `<routes>/+layout.svelte`
sv.file(`${demo.addonPath}/+page.svelte` /* your demo route */);
```

- **`addonPath`** - المسار `<routes>/demo/<name>` الذي يوضع فيه route العرض الخاص بك.
- **`links`** - زوج `[path, transform]` للملف `<routes>/demo/DemoLinks.svelte` (يُنشأ إن لم يكن موجودًا).
- **`layout`** - زوج `[path, transform]` للملف `<routes>/+layout.svelte` (يُنشأ إن لم يكن موجودًا).

كلا الـ transforms idempotent، فلا تؤدي إعادة تشغيل الـ add-on إلى تكرار الإدخالات. لا تستدعِهما إلا حين يطلب المستخدم عرضًا توضيحيًا (مثلًا عبر خيار `demo`)، حتى لا تحصل المشاريع التي لا تريد عروضًا على الـ post-it. وللاستثناء (opt out)، احذف `DemoLinks.svelte` واستخدامه في الـ layout.

## الاستخدام في المتصفح [#Browser-usage]

يجلب جذر الـ package الـ APIs الخاصة بـ Node وحدها (نظام الملفات، واكتشاف الـ package manager، والبحث في الـ shell، وألوان الطرفية). وفي الـ bundles الخاصة بالمتصفح - مثل الـ playgrounds داخل المتصفح والـ sandboxes - استورد `@sveltejs/sv-utils/browser` بدلًا منه، فهو يعرض المجموعة الجزئية المستقلة عن البيئة: `parse` و`transforms` وفضاءات أسماء اللغات (`js` و`svelte` و`css` و`html` و`json` و`text`) و`Walker` و`dedent` وhelpers الإصدارات و`sanitizeName` و`minimizeDiff` و`createPrinter` و`downloadJson`.

```js
// @noErrors
import { parse, transforms } from '@sveltejs/sv-utils/browser';
```
