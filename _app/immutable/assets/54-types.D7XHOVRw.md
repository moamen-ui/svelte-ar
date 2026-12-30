---
title: "الأنواع"
---

## الأنواع المولَّدة [#Generated-types]

يقبل النوعان `RequestHandler` و`Load` كلاهما وسيطًا (argument) اسمه `Params`، يتيح لك تحديد نوع الكائن (object) `params`. فمثلًا، يتوقع هذا الـ endpoint وجود `foo` و`bar` و`baz` ضمن الـ params:

```js
/// file: src/routes/[foo]/[bar]/[baz]/+server.js
// @errors: 2355 2322 1360
/**
 * @type {import('@sveltejs/kit').RequestHandler<{
 *   foo: string;
 *   bar: string;
 *   baz: string
 * }>}
 */
export async function GET({ params }) {
	// ...
}
```

وغني عن القول إن كتابة هذا بنفسك مرهقة، وإنه أقل قابلية للنقل (فلو غيّرت اسم المجلد `[foo]` إلى `[qux]` لما عاد النوع يعكس الواقع).

ولحل هذه المشكلة يولّد SvelteKit ملفات `.d.ts` لكل endpoint وصفحة في تطبيقك:

```ts
/// file: .svelte-kit/types/src/routes/[foo]/[bar]/[baz]/$types.d.ts
import type * as Kit from '@sveltejs/kit';

type RouteParams = {
	foo: string;
	bar: string;
	baz: string;
};

export type RequestHandler = Kit.RequestHandler<RouteParams>;
export type PageLoad = Kit.Load<RouteParams>;
```

ويمكن استيراد هذه الملفات داخل الـ endpoints والصفحات بوصفها ملفات شقيقة (sibling)، بفضل الخيار [`rootDirs`](https://www.typescriptlang.org/tsconfig#rootDirs) في إعدادات TypeScript:

```js
/// file: src/routes/[foo]/[bar]/[baz]/+server.js
// @filename: $types.d.ts
import type * as Kit from '@sveltejs/kit';

type RouteParams = {
	foo: string;
	bar: string;
	baz: string;
}

export type RequestHandler = Kit.RequestHandler<RouteParams>;

// @filename: index.js
// @errors: 2355 2322
// ---cut---
/** @type {import('./$types').RequestHandler} */
export async function GET({ params }) {
	// ...
}
```

```js
/// file: src/routes/[foo]/[bar]/[baz]/+page.js
// @filename: $types.d.ts
import type * as Kit from '@sveltejs/kit';

type RouteParams = {
	foo: string;
	bar: string;
	baz: string;
}

export type PageLoad = Kit.Load<RouteParams>;

// @filename: index.js
// @errors: 2355
// ---cut---
/** @type {import('./$types').PageLoad} */
export async function load({ params, fetch }) {
	// ...
}
```

وتتوفر أنواع القيم التي تُرجعها الـ load functions عبر الـ module المسمّى `$types` بالاسمين `PageData` و`LayoutData` على التوالي، أما اتحاد (union) القيم التي تُرجعها جميع `Actions` فيتوفر باسم `ActionData`.

ابتداءً من الإصدار 2.16.0 يتوفر نوعان إضافيان من الـ helper types: يعرّف `PageProps` الخاصية `data: PageData`، إضافةً إلى `form: ActionData` عند وجود actions معرَّفة، بينما يعرّف `LayoutProps` الخاصية `data: LayoutData`، إضافةً إلى `children: Snippet`.

```svelte
<!--- file: src/routes/+page.svelte --->
<script>
	/** @type {import('./$types').PageProps} */
	let { data, form } = $props();
</script>
```

> [!LEGACY]
> قبل الإصدار 2.16.0:
> ```svelte
> <!--- file: src/routes/+page.svelte --->
> <script>
> 	/** @type {{ data: import('./$types').PageData, form: import('./$types').ActionData }} */
> 	let { data, form } = $props();
> </script>
> ```
>
> عند استخدام Svelte 4:
> ```svelte
> <!--- file: src/routes/+page.svelte --->
> <script>
>   /** @type {import('./$types').PageData} */
>   export let data;
>   /** @type {import('./$types').ActionData} */
>   export let form;
> </script>
> ```

> [!NOTE] لكي يعمل هذا، يجب أن يمتد ملف `tsconfig.json` أو `jsconfig.json` الخاص بك من `$app/types` المولَّد:
>
> `{ "extends": "$app/tsconfig" }`

## app.d.ts

يحتضن الملف `app.d.ts` الأنواع المحيطة (ambient) لتطبيقك، أي الأنواع المتاحة دون استيرادها صراحةً.

ويكون فضاء الأسماء (namespace) المسمّى `App` جزءًا دائمًا من هذا الملف، وهو يحتوي على عدة أنواع تؤثر في شكل بعض ميزات SvelteKit التي تتعامل معها.

يمكنك أن تخبر SvelteKit بأنواع الكائنات (object) داخل تطبيقك بالتصريح عن فضاء الأسماء المسمّى `App`. وبصورة افتراضية يحتوي المشروع الجديد على ملف `src/app.d.ts` فيه ما يلي:

```ts
declare global {
	namespace App {
		// interface Error {}
		// interface Locals {}
		// interface PageData {}
		// interface PageState {}
		// interface Platform {}
	}
}

export {};
```

سبب وجود السطر `export {}` أن الملف من دونه يُعامَل بوصفه _module محيطًا_، وهذا يمنعك من إضافة تصريحات (declaration) `import`.
وإذا احتجت إلى إضافة تصريحات `declare module` محيطة، ففعل ذلك في ملف منفصل مثل `src/ambient.d.ts`.

وبملء هذه الواجهات (interface) تحصل على أمان الأنواع (type safety) عند استخدام `event.locals` و`event.platform` و`data` القادمة من الـ load functions.

## Error

يعرّف الشكل المشترك للأخطاء المتوقعة وغير المتوقعة. تُرمى الأخطاء المتوقعة باستخدام الدالة (function) `error`. ويمر كل خطأ عبر الـ hooks المسمّاة `handleError`، التي يجب أن تُرجع هذا الشكل (مع جعل `status` و`message` اختيارَين، لأن قيمتيهما الافتراضيتين تؤخذان من الخطأ الذي جرى التقاطه).

<div class="ts-block">

```dts
interface Error {/*…*/}
```

<div class="ts-block-property">

```dts
status: number;
```

<div class="ts-block-property-details"></div>
</div>

<div class="ts-block-property">

```dts
message: string;
```

<div class="ts-block-property-details"></div>
</div></div>

## Locals

الواجهة (interface) التي تعرّف `event.locals`، ويمكن الوصول إليها في الـ [hooks](/docs/kit/hooks) الخاصة بالخادم (`handle` و`handleError`)، وفي الـ load functions الخاصة بالخادم، وفي ملفات `+server.js`.

<div class="ts-block">

```dts
interface Locals {}
```

</div>

## PageData

يعرّف الشكل المشترك لـ [حالة page.data](/docs/kit/$app-state#page)، أي البيانات المشتركة بين جميع الصفحات.
وسيجري تضييق نوعَي الدالتين (function) `Load` و`ServerLoad` في `./$types` وفقًا لذلك.
استخدم خصائص (property) اختيارية للبيانات التي لا توجد إلا في صفحات معينة، ولا تضف index signature (`[key: string]: any`).

<div class="ts-block">

```dts
interface PageData {}
```

</div>

## PageState

شكل الكائن `page.state`، الذي يمكن التعامل معه باستخدام [`goto`](/docs/kit/$app-navigation#goto).

<div class="ts-block">

```dts
interface PageState {}
```

</div>

## Platform

إذا كان الـ adapter الخاص بك يوفّر [سياقًا خاصًا بالمنصة](/docs/kit/adapters#Platform-specific-context) عبر `event.platform`، فيمكنك تحديد شكله هنا.

<div class="ts-block">

```dts
interface Platform {}
```

</div>
