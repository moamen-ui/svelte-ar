---
title: أمان الأنواع دون أي جهد
description: راحة وصحة أكبر، وشيفرة متكررة أقل
author: Simon Holthausen
authorURL: https://bsky.app/profile/dummdidumm.bsky.social
---

بإضافة توضيحات الأنواع (type annotation) هنا وهناك في تطبيقات SvelteKit، تحصل على أمان الأنواع (type safety) الكامل عبر الشبكة: فالخاصية `data` في صفحتك لها نوع (type) يُستنتج من القيم التي تُرجعها الـ `load` functions التي أنتجت تلك البيانات، دون أن تصرّح بشيء صراحةً. إنه من الأشياء التي تتساءل بعد تجربتها كيف عشت بدونها.

لكن ماذا لو لم نحتج حتى إلى هذه التعليقات؟ فما دام `load` و`data` جزأين من إطار العمل (framework)، ألا يستطيع إطار العمل أن يكتب أنواعهما بدلًا عنا؟ هذا في النهاية ما وُجدت الحواسيب من أجله: أن تتولى الأجزاء المملة لنتفرغ نحن للجانب الإبداعي.

واعتبارًا من اليوم، نعم، يستطيع.

<video src="https://sveltejs.github.io/assets/video/zero-config-types.mp4" controls muted playsinline></video>

إذا كنت تستخدم VSCode، فكل ما عليك هو ترقية إضافة Svelte إلى أحدث إصدار، ولن تضطر بعد ذلك إلى كتابة أنواع الـ `load` functions أو الـ props المسمّاة `data` بنفسك. كما يمكن لإضافات المحررات الأخرى الاستفادة من هذه الميزة، ما دامت تدعم Language Server Protocol والـ plugins الخاصة بـ TypeScript. وهي تعمل أيضًا مع أحدث إصدار من أداة التشخيص عبر سطر الأوامر `svelte-check`!

قبل أن نتعمق، لنراجع أولًا كيف يعمل أمان الأنواع في SvelteKit.

## الأنواع المولَّدة [#Generated-types]

في SvelteKit، تحصل على بيانات الصفحة داخل الـ `load` function. ويمكنك أن تحدد نوع الحدث (event) باستخدام `ServerLoadEvent` من `@sveltejs/kit`:

```ts
const database = {
	getPost(slug: string | undefined): Promise<string> {
		return Promise.resolve('hello world');
	}
};
// ---cut---
/// file: src/routes/blog/[slug]/+page.server.ts
import type { ServerLoadEvent } from '@sveltejs/kit';

export async function load(event: ServerLoadEvent) {
	return {
		post: await database.getPost(event.params.post)
	};
}
```

يعمل هذا، لكن يمكننا أن نفعل ما هو أفضل. لاحظ أننا كتبنا `event.params.post` عن غير قصد، مع أن اسم الـ param هو `slug` (بسبب `[slug]` في اسم الملف) وليس `post`. يمكنك تحديد نوع `params` بنفسك بإضافة وسيط نوع عام (generic) إلى `ServerLoadEvent`، لكن هذا الحل هش.

وهنا يأتي دور التوليد التلقائي للأنواع. فكل مجلد route يحتوي على ملف مخفي اسمه `$types.d.ts` فيه أنواع خاصة بذلك الـ route:

```js
/// file: src/routes/blog/[slug]/+page.server.ts
const database = {
	getPost(slug: string | undefined): Promise<string> {
		return Promise.resolve('hello world');
	}
};
// ---cut---
---import type { ServerLoadEvent } from '@sveltejs/kit';---
+++import type { PageServerLoadEvent } from './$types';+++

export async function load(event: PageServerLoadEvent) {
	return {
		---post: await database.getPost(event.params.post)---
		+++post: await database.getPost(event.params.slug)+++
	};
}
```

الآن ينكشف الخطأ المطبعي، إذ يظهر خطأ عند الوصول إلى الخاصية (property) `params.post`. وإلى جانب تضييق أنواع الـ params، يضيّق هذا الملف أيضًا أنواع `await event.parent()` والـ `data` التي تُمرَّر من الـ server load function إلى الـ universal load function. لاحظ أننا نستخدم الآن `PageServerLoadEvent` لتمييزه عن `LayoutServerLoadEvent`.

وبعد أن نحمّل بياناتنا، نريد عرضها في `+page.svelte`. وتضمن آلية توليد الأنواع نفسها أن يكون نوع `data` صحيحًا:

```svelte
/// file: src/routes/blog/[slug]/+page.svelte
<script lang="ts">
	import type { PageData } from './$types';

	export let data: PageData;
</script>

<h1>{data.post.title}</h1>

<div>{@html data.post.content}</div>
```

## الملفات الافتراضية [#Virtual-files]

عند تشغيل الـ dev server أو البناء، تُولَّد الأنواع تلقائيًا. وبفضل الـ routing القائم على نظام الملفات، يستطيع SvelteKit أن يستنتج أمورًا مثل الـ params الصحيحة أو بيانات الأب (parent) بالمرور على شجرة الـ routes. ويُكتب الناتج في ملف `$types.d.ts` واحد لكل route، ويبدو تقريبًا هكذا:

```ts
// @errors: 2344 2694 2307
/// file: $types.d.ts
import type * as Kit from '@sveltejs/kit';

// types inferred from the routing tree
type RouteParams = { slug: string };
type RouteId = '/blog/[slug]';
type PageParentData = {};

// PageServerLoad type extends the generic Load type and fills its generics with the info we have
export type PageServerLoad = Kit.ServerLoad<RouteParams, PageParentData, RouteId>;

// The input parameter type of the load function
export type PageServerLoadEvent = Parameters<PageServerLoad>[0];

// The return type of the load function
export type PageData = Kit.ReturnType<
	typeof import('../src/routes/blog/[slug]/+page.server.js').load
>;
```

نحن في الحقيقة لا نكتب `$types.d.ts` داخل مجلد `src` في مشروعك، فهذا يسبب فوضى، ولا أحد يحب الشيفرة الفوضوية. بدلًا من ذلك نستخدم ميزة في TypeScript اسمها [`rootDirs`](https://www.typescriptlang.org/tsconfig#rootDirs)، تتيح لنا ربط مجلدات «افتراضية» بمجلدات حقيقية. فإذا ضبطنا `rootDirs` على جذر المشروع (وهو الافتراضي)، وأضفنا إليه `.svelte-kit/types` (المجلد الذي تُكتب فيه كل الأنواع المولَّدة)، ثم عكسنا بنية الـ routes داخله، حصلنا على السلوك المطلوب:

```tree
// on disk:
.svelte-kit/
├ types/
│ ├ src/
│ │ ├ routes/
│ │ │ ├ blog/
│ │ │ │ ├ [slug]/
│ │ │ │ │ └ $types.d.ts
src/
├ routes/
│ ├ blog/
│ │ ├ [slug]/
│ │ │ ├ +page.server.ts
│ │ │ └ +page.svelte
```

```tree
// what TypeScript sees:
src/
├ routes/
│ ├ blog/
│ │ ├ [slug]/
│ │ │ ├ $types.d.ts
│ │ │ ├ +page.server.ts
│ │ │ └ +page.svelte
```

## أمان الأنواع دون كتابة الأنواع [#Type-safety-without-types]

بفضل التوليد التلقائي للأنواع نحصل على أمان أنواع متقدم. لكن أليس من الرائع أن نستغني عن كتابة الأنواع تمامًا؟ اعتبارًا من اليوم يمكنك ذلك:

```js
// @errors: 7006
/// file: src/routes/blog/[slug]/+page.server.ts
const database = {
	getPost(slug: string | undefined): Promise<string> {
		return Promise.resolve('hello world');
	}
};
// ---cut---
---import type { PageServerLoadEvent } from './$types';---

export async function load(event---: PageServerLoadEvent---) {
	return {
		post: await database.getPost(event.params.post)
	};
}
```

```svelte
/// file: src/routes/blog/[slug]/+page.svelte
<script lang="ts">
	---import type { PageData } from './$types';---
	---export let data: PageData;---
	+++export let data;+++
</script>
```

ورغم أن هذا مريح للغاية، فالأمر ليس مجرد راحة، بل هو أيضًا مسألة _صحة_: عند نسخ الشيفرة ولصقها يسهل أن تخلط عن غير قصد بين `PageServerLoadEvent` و`LayoutServerLoadEvent` أو `PageLoadEvent`، وهي أنواع متشابهة بينها اختلافات دقيقة. وكانت الفكرة الجوهرية في Svelte أنه بكتابة الشيفرة بأسلوب تصريحي (declarative) يمكننا أن نجعل الآلة تؤدي معظم العمل بدلًا عنا، بشكل صحيح وفعّال. والأمر هنا لا يختلف، فباستثمار أعراف قوية في إطار العمل (framework) مثل ملفات `+page`، نجعل فعل الصواب أسهل من فعل الخطأ.

وتعمل هذه الميزة مع كل ما يُصدَّر من ملفات SvelteKit (`+page` و`+layout` و`+server` و`hooks` و`params` وغيرها)، ومع الخصائص `data` و`form` و`snapshot` في ملفات `+page/layout.svelte`.

لاستخدام هذه الميزة مع VS Code، ثبّت أحدث إصدار من إضافة Svelte for VS Code. أما في بقية الـ IDEs، فاستخدم أحدث إصدارات الـ Svelte language server والـ Svelte TypeScript plugin. وخارج المحرر، تعرف أداة سطر الأوامر `svelte-check` أيضًا كيف تضيف هذه التعليقات منذ الإصدار 3.1.1.

## كيف تعمل؟ [#How-does-it-work]

تطلّب تنفيذ ذلك تعديلات في الـ language server (الذي يشغّل الـ IntelliSense في ملفات Svelte) وفي الـ TypeScript plugin (الذي يجعل TypeScript يفهم ملفات Svelte من داخل ملفات `.ts/js`). وفي كليهما نُدرج الأنواع الصحيحة تلقائيًا في المواضع الصحيحة، ونطلب من TypeScript أن يستخدم ملفنا الافتراضي المعزَّز بدلًا من الملف الأصلي الخالي من الأنواع. وهذا، مع ربط المواضع المولَّدة بالأصلية في الاتجاهين، يعطي النتيجة المطلوبة. ولأن `svelte-check` يعيد استخدام أجزاء من الـ language server داخليًا، فهو يحصل على هذه الميزة مجانًا دون أي تعديل إضافي.

نود أن نشكر فريق Next.js على [إلهامنا](https://twitter.com/shuding_/status/1625263297573400578) هذه الميزة.

## ما التالي [#What's-next]

نريد مستقبلًا أن ندرس جعل مجالات أخرى في SvelteKit آمنة الأنواع، مثل الروابط، سواء في HTML أو عبر استدعاء `goto` برمجيًا.

يلتهم TypeScript عالم JavaScript، ونحن معه في ذلك! نهتم كثيرًا بأمان الأنواع من الدرجة الأولى في SvelteKit، ونوفّر لك الأدوات التي تجعل التجربة سلسة قدر الإمكان، تجربة تتسع أيضًا بشكل رائع لقواعد شيفرة Svelte الأكبر، سواء استخدمت TypeScript أو JavaScript المزوَّدة بأنواع عبر JSDoc.
