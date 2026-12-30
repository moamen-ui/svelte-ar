---
title: "الـ routing المتقدم"
tags: routing
---

## الـ rest parameters [#Rest-parameters]

إذا كان عدد أجزاء المسار (segment) غير معروف، فيمكنك استخدام صياغة (syntax) الـ rest. مثلًا، يمكنك تنفيذ عارض الملفات في GitHub هكذا...

```sh
/[org]/[repo]/tree/[branch]/[...file]
```

...وفي هذه الحالة، سيؤدي طلب (request) إلى `/sveltejs/kit/tree/main/documentation/docs/04-advanced-routing.md` إلى أن تتوفر الـ params التالية للصفحة:

```js
// @noErrors
{
	org: 'sveltejs',
	repo: 'kit',
	branch: 'main',
	file: 'documentation/docs/04-advanced-routing.md'
}
```

> [!NOTE] سيطابق المسار `src/routes/a/[...rest]/z/+page.svelte` الرابط `/a/z` (أي دون أي param على الإطلاق)، كما سيطابق `/a/b/z` و`/a/b/c/z` وهكذا. تأكد من فحص صحة قيمة الـ rest parameter، مثلًا باستخدام [matcher](#Matching).

### صفحات 404 [#404-pages]

تتيح الـ rest parameters أيضًا عرض صفحات 404 مخصصة. لنفترض أن لدينا الـ routes التالية...

```tree
src/routes/
├ marx-brothers/
│ ├ chico/
│ ├ harpo/
│ ├ groucho/
│ └ +error.svelte
└ +error.svelte
```

...فلن يُعرض الملف `marx-brothers/+error.svelte` إذا زرت `/marx-brothers/karl`، لأنه لم يُطابَق أي route. وإذا أردت عرض صفحة الخطأ المتداخلة (nested)، فأنشئ route يطابق أي طلب (request) إلى `/marx-brothers/*` وأرجِع منه الخطأ 404:

```tree
src/routes/
├ marx-brothers/
+++| ├ [...path]/+++
│ ├ chico/
│ ├ harpo/
│ ├ groucho/
│ └ +error.svelte
└ +error.svelte
```

```js
/// file: src/routes/marx-brothers/[...path]/+page.js
import { error } from '@sveltejs/kit';

/** @type {import('./$types').PageLoad} */
export function load(event) {
	error(404, 'Not Found');
}
```

> [!NOTE] إذا لم تعالج حالات 404، فستظهر في [`handleError`](hooks#handleError) على أنها [أخطاء إطار العمل (framework)](errors#Framework-errors)، مع `kind: 'framework'`. أما إذا عالجتها، فستظهر مع `kind: 'app'`.

## الـ optional parameters [#Optional-parameters]

يحتوي المسار `[lang]/home` على param اسمه `lang`، وهو مطلوب. في بعض الأحيان يكون من المفيد جعل هذه الـ params اختيارية، بحيث يشير كل من `home` و`en/home` في هذا المثال إلى الصفحة نفسها. يمكنك ذلك بلفّ الـ param بزوج آخر من الأقواس المعقوفة: `[[lang]]/home`

لاحظ أن الـ optional parameter لا يمكن أن يأتي بعد rest parameter (`[...rest]/[[optional]]`)، لأن الـ params تُطابَق بطريقة «شرهة» (greedy)، فلن يُستخدم الـ optional parameter أبدًا.

## المطابقة [#Matching]

سيطابق المسار `src/routes/fruits/[page]` الرابط `/fruits/apple`، لكنه سيطابق أيضًا `/fruits/rocketship`، وهذا ما لا نريده. يمكنك التأكد من أن الـ params في الـ route سليمة الصياغة بإضافة _matcher_ إلى الملف `src/params.js` (أو `src/params.ts`)...

```js
/// file: src/params.js
import { defineParams } from '@sveltejs/kit/params';

export const params = defineParams({
	fruit: (param) => {
		if (param !== 'apple' && param !== 'orange') return;
		return param;
	}
});
```

...ثم تعديل الـ routes:

```
src/routes/fruits/[page+++=fruit+++]
```

إذا لم يطابق الـ pathname، فسيحاول SvelteKit مطابقة routes أخرى (بحسب ترتيب الأولوية المحدد أدناه) قبل أن يُرجع في النهاية الخطأ 404. أما إذا طابق، فتُمرَّر القيمة التي يُرجعها الـ matcher قيمةً للـ param.

يمكنك أيضًا استخدام [Standard Schema](https://standardschema.dev)، مثلًا مع [Valibot](https://valibot.dev):

```js
/// file: src/params.js
import { defineParams } from '@sveltejs/kit/params';
import * as v from 'valibot';

export const params = defineParams({
	number: v.pipe(v.string(), v.toNumber())
});
```

إذا فشل التحقق (validation)، فلا يُطابَق الـ route. وإذا نجح، فيُحدَّد نوع (type) الـ param بنوع المخرجات في الـ schema، ويجب أن يكون هذا النوع امتدادًا لأحد الأنواع `string` أو `boolean` أو `number` (كما في المثال أعلاه) أو `bigint`:

```js
/// file: src/routes/items/[id=number]/+page.js
/** @type {import('./$types').PageLoad} */
export function load({ params }) {
	console.log(typeof params.id); // 'number'
}
```

يجب أن تكون التحويلات _متناظرة_: فإذا حوّلت القيمة إلى رقم، فاستدعاء `toString()` على هذا الرقم ينبغي أن يُرجع السلسلة النصية (string) الأصلية. وهذا يتيح للدالة [`resolve`]($app-paths#resolve) بناء الـ pathname بشكل صحيح:

```js
import { resolve } from '$app/paths';

resolve('/blog/[id=number]', { id: 1 });
```

> [!NOTE] تعمل الـ matchers على الخادم وفي المتصفح معًا.

> [!NOTE] قبل SvelteKit 3، كان عليك تعريف كل param matcher في ملف مستقل، تُوضع كلها تحت مجلد `params` (مثل `src/params/foo.js` مع `export const match = (param) => param === 'foo';`)، وكان تحديد المطابقة يعتمد على ما إذا كان الـ matcher يُرجع قيمة truthy أم لا (أي إنه لم يحدث أي تحويل للقيمة).

## الترتيب [#Sorting]

من الممكن أن تطابق عدة routes مسارًا معينًا. فمثلًا، كل واحد من الـ routes التالية سيطابق `/foo-abc`:

```sh
src/routes/[...catchall]/+page.svelte
src/routes/[[a=x]]/+page.svelte
src/routes/[b]/+page.svelte
src/routes/foo-[c]/+page.svelte
src/routes/foo-abc/+page.svelte
```

يحتاج SvelteKit إلى معرفة أي route هو المطلوب، ولذلك يرتّبها وفق القواعد التالية...

- الـ routes الأكثر تحديدًا لها أولوية أعلى (فمثلًا الـ route الذي لا يحتوي على params أكثر تحديدًا من الذي يحتوي على param ديناميكي (dynamic) واحد، وهكذا)
- الـ params التي لها [matchers](#Matching) (`[name=type]`) أعلى أولوية من التي بلا matchers (`[name]`)
- تُتجاهل الـ params من النوع `[[optional]]` و`[...rest]` ما لم تكن الجزء الأخير من الـ route، وفي هذه الحالة تُعامل بأدنى أولوية. وبعبارة أخرى، يُعامل `x/[[y]]/z` معاملة `x/z` لأغراض الترتيب
- تُحسم حالات التعادل أبجديًا

...فينتج هذا الترتيب، أي أن `/foo-abc` سيستدعي `src/routes/foo-abc/+page.svelte`، وأن `/foo-def` سيستدعي `src/routes/foo-[c]/+page.svelte` بدلًا من الـ routes الأقل تحديدًا:

```sh
src/routes/foo-abc/+page.svelte
src/routes/foo-[c]/+page.svelte
src/routes/[[a=x]]/+page.svelte
src/routes/[b]/+page.svelte
src/routes/[...catchall]/+page.svelte
```

## الترميز [#Encoding]

هناك أحرف لا يمكن استخدامها في نظام الملفات: `/` على Linux وMac، و`\ / : * ? " < > |` على Windows. ولكل من الحرفين `#` و`%` معنى خاص في الـ URL، وللأحرف `[ ] ( )` معنى خاص في SvelteKit، فلا يمكن استخدام هذه الأحرف مباشرةً في الـ route أيضًا.

لاستخدام هذه الأحرف في الـ routes، يمكنك الاستعانة بتسلسلات الهروب السداسية عشرية (hexadecimal escape sequence)، وصيغتها `[x+nn]` حيث `nn` رمز الحرف بالنظام السداسي عشر:

- `\` — `[x+5c]`
- `/` — `[x+2f]`
- `:` — `[x+3a]`
- `*` — `[x+2a]`
- `?` — `[x+3f]`
- `"` — `[x+22]`
- `<` — `[x+3c]`
- `>` — `[x+3e]`
- `|` — `[x+7c]`
- `#` — `[x+23]`
- `%` — `[x+25]`
- `[` — `[x+5b]`
- `]` — `[x+5d]`
- `(` — `[x+28]`
- `)` — `[x+29]`

فمثلًا، لإنشاء route باسم `/smileys/:-)`، أنشئ الملف `src/routes/smileys/[x+3a]-[x+29]/+page.svelte`.

يمكنك معرفة الرمز السداسي عشري لأي حرف باستخدام JavaScript:

```js
':'.charCodeAt(0).toString(16); // '3a', hence '[x+3a]'
```

يمكنك أيضًا استخدام تسلسلات الهروب الخاصة بـ Unicode. وغالبًا لن تحتاج إليها لأنك تستطيع استخدام الحرف مباشرةً دون ترميز، لكن إذا تعذّر عليك لسبب ما أن يكون اسم الملف محتويًا على emoji مثلًا، فيمكنك استخدام الأحرف المرمَّزة. بعبارة أخرى، المساران التاليان متكافئان:

```
src/routes/[u+d83e][u+dd2a]/+page.svelte
src/routes/🤪/+page.svelte
```

صيغة تسلسل الهروب الخاص بـ Unicode هي `[u+nnnn]` حيث `nnnn` قيمة صالحة بين `0000` و`10ffff`. (وخلافًا للهروب في السلاسل النصية (string) في JavaScript، لا حاجة إلى استخدام أزواج بديلة (surrogate pair) لتمثيل نقاط الرموز (code point) التي تتجاوز `ffff`.) وللمزيد عن ترميزات Unicode، راجع [Programming with Unicode](https://unicodebook.readthedocs.io/unicode_encodings.html).

> [!NOTE] بما أن TypeScript [يعاني](https://github.com/microsoft/TypeScript/issues/13399) مع المجلدات التي يبدأ اسمها بنقطة `.`، فقد تجد من المفيد ترميز هذا الحرف عند إنشاء routes مثل [`.well-known`](https://en.wikipedia.org/wiki/Well-known_URI): `src/routes/[x+2e]well-known/...`

## الـ layouts المتقدمة [#Advanced-layouts]

افتراضيًا، يعكس _التسلسل الهرمي للـ layouts_ _التسلسل الهرمي للـ routes_. وفي بعض الحالات قد لا يكون هذا ما تريده.

### (group)

ربما لديك routes هي routes «التطبيق» ينبغي أن يكون لها layout واحد (مثل `/dashboard` أو `/item`)، وأخرى هي routes «التسويق» ينبغي أن يكون لها layout مختلف (مثل `/about` أو `/testimonials`). يمكننا تجميع هذه الـ routes في مجلد يُكتب اسمه بين قوسين. وخلافًا للمجلدات العادية، لا يؤثر `(app)` و`(marketing)` في الـ pathname الخاص بالـ routes الموجودة بداخلهما:

```tree
src/routes/
+++│ (app)/+++
│ ├ dashboard/
│ ├ item/
│ └ +layout.svelte
+++│ (marketing)/+++
│ ├ about/
│ ├ testimonials/
│ └ +layout.svelte
├ admin/
└ +layout.svelte
```

يمكنك أيضًا وضع `+page` مباشرةً داخل `(group)`، مثلًا إذا كان ينبغي أن تكون `/` صفحة من صفحات `(app)` أو `(marketing)`.

### الخروج من الـ layouts [#Breaking-out-of-layouts]

يُطبَّق الـ root layout على كل صفحات تطبيقك، وإذا لم تنشئه فسيكون محتواه الافتراضي `{@render children()}`. وإذا أردت أن يكون لبعض الصفحات تسلسل layouts هرمي مختلف عن البقية، فضع تطبيقك كله داخل group واحد أو أكثر _باستثناء_ الـ routes التي لا ينبغي أن ترث الـ layouts المشتركة.

في المثال أعلاه، لا يرث الـ route `/admin` أيًّا من الـ layouts `(app)` أو `(marketing)`.

### +page@

يمكن للصفحات أن تخرج من التسلسل الهرمي الحالي للـ layouts، وذلك لكل route على حدة. لنفترض أن لدينا الـ route `/item/[id]/embed` داخل group باسم `(app)` من المثال السابق:

```tree
src/routes/
├ (app)/
│ ├ item/
│ │ ├ [id]/
│ │ │ ├ embed/
+++│ │ │ │ └ +page.svelte+++
│ │ │ └ +layout.svelte
│ │ └ +layout.svelte
│ └ +layout.svelte
└ +layout.svelte
```

في العادة سيرث هذا الـ route الـ root layout والـ layout الخاص بـ `(app)` والـ layout الخاص بـ `item` والـ layout الخاص بـ `[id]`. ويمكننا الرجوع إلى أحد هذه الـ layouts بإلحاق `@` متبوعة باسم الجزء من المسار، أو بسلسلة نصية (string) فارغة للـ root layout. في هذا المثال يمكننا الاختيار من بين ما يلي:

- `+page@[id].svelte` - يرث من `src/routes/(app)/item/[id]/+layout.svelte`
- `+page@item.svelte` - يرث من `src/routes/(app)/item/+layout.svelte`
- `+page@(app).svelte` - يرث من `src/routes/(app)/+layout.svelte`
- `+page@.svelte` - يرث من `src/routes/+layout.svelte`

```tree
src/routes/
├ (app)/
│ ├ item/
│ │ ├ [id]/
│ │ │ ├ embed/
+++│ │ │ │ └ +page@(app).svelte+++
│ │ │ └ +layout.svelte
│ │ └ +layout.svelte
│ └ +layout.svelte
└ +layout.svelte
```

### +layout@

مثل الصفحات، يمكن للـ layouts أن تخرج _بنفسها_ من التسلسل الهرمي لـ layouts الأب (parent)، بالأسلوب نفسه. فمثلًا، سيعيد الـ component المسمّى `+layout@.svelte` ضبط التسلسل الهرمي لكل الـ routes الابنة (child) له.

```
src/routes/
├ (app)/
│ ├ item/
│ │ ├ [id]/
│ │ │ ├ embed/
│ │ │ │ └ +page.svelte  // uses (app)/item/[id]/+layout.svelte
│ │ │ ├ +layout.svelte  // inherits from (app)/item/+layout@.svelte
│ │ │ └ +page.svelte    // uses (app)/item/+layout@.svelte
│ │ └ +layout@.svelte   // inherits from root layout, skipping (app)/+layout.svelte
│ └ +layout.svelte
└ +layout.svelte
```

### متى تستخدم الـ layout groups [#When-to-use-layout-groups]

ليست كل حالات الاستخدام مناسبة للتجميع في layout groups، ولا ينبغي أن تشعر بأنك ملزم باستخدامها. فقد تؤدي حالتك إلى تداخل معقد بين الـ groups، أو قد لا ترغب في إضافة `(group)` من أجل route واحد شاذ. ولا بأس إطلاقًا في استخدام وسائل أخرى مثل التركيب (composition)، أي دوال `load` القابلة لإعادة الاستخدام أو الـ components في Svelte، أو عبارات الشرط (if) لتحقيق ما تريد. يوضح المثال التالي layout يعود إلى الـ root layout ويعيد استخدام components ودوال (function) يمكن لـ layouts أخرى استخدامها أيضًا:

```svelte
<!--- file: src/routes/nested/route/+layout@.svelte --->
<script>
	import ReusableLayout from '#lib/ReusableLayout.svelte';
	let { data, children } = $props();
</script>

<ReusableLayout {data}>
	{@render children()}
</ReusableLayout>
```

```js
/// file: src/routes/nested/route/+layout.js
// @filename: ambient.d.ts
declare module "#lib/reusable-load-function.js" {
	export function reusableLoad(event: import('@sveltejs/kit').LoadEvent): Promise<Record<string, any>>;
}
// @filename: index.js
// ---cut---
import { reusableLoad } from '#lib/reusable-load-function.js';

/** @type {import('./$types').PageLoad} */
export function load(event) {
	// Add additional logic here, if needed
	return reusableLoad(event);
}
```

## قراءة إضافية [#Further-reading]

- [الدليل التفاعلي: الـ routing المتقدم](/tutorial/kit/optional-params)
