---
title: "الأخطاء"
tags: errors
---

الأخطاء أمر لا مفرّ منه في تطوير البرمجيات. يتعامل SvelteKit مع الأخطاء بطرق مختلفة بحسب موضع حدوثها ونوعها وطبيعة الطلب الوارد.

## كائنات الأخطاء [#Error-objects]

يمر كل خطأ عبر الـ hook المسمّى [`handleError`](hooks#handleError) — الذي يمكنه تسجيله وتخصيصه — قبل عرضه. وتحدد الخاصية `kind` في الـ hook مصدر الخطأ: تطبيقك (`'app'`)، أو SvelteKit (`'framework'`)، أو التحقّق من وسيط (argument) الـ [remote function](remote-functions) (`'validation'`)، أو مصدر غير معروف (`'unknown'`). وتُمثَّل جميعها افتراضيًا ككائنات (object) بسيطة على الصورة `{ status: number, message: string }`.

يمكنك إضافة خصائص (property) أخرى، مثل `code` أو `id` للتتبّع، كما في الأمثلة أدناه. (عند استخدام TypeScript يتطلب ذلك إعادة تعريف النوع `Error` كما هو موضح في [أمان الأنواع](errors#Type-safety) أدناه).

## أخطاء التطبيق [#App-errors]

خطأ التطبيق هو خطأ يُرمى من شيفرة تطبيقك باستخدام الدالة (function) [`error`](@sveltejs-kit#error) المستوردة من `@sveltejs/kit`:

```js
/// file: src/routes/blog/[slug]/+page.server.js
// @filename: ambient.d.ts
declare module '#lib/server/database.js' {
	export function getPost(slug: string): Promise<{ title: string, content: string } | undefined>
}

// @filename: index.js
// ---cut---
import { error } from '@sveltejs/kit';
import * as db from '#lib/server/database.js';

/** @type {import('./$types').PageServerLoad} */
export async function load({ params }) {
	const post = await db.getPost(params.slug);

	if (!post) {
		error(404, 'Not found');
	}

	return { post };
}
```

يرمي هذا استثناءً يلتقطه SvelteKit، فيضبط status code الاستجابة (response) على 404 ويعرض component [`+error.svelte`](routing#error)، حيث `error` كائن (object) `App.Error` يحمل `status` و`message` اللذين مرّرتهما.

وفي طريقه إلى هناك، يمر الخطأ عبر الـ hook المسمّى [`handleError`](hooks#handleError) مع `kind: 'app'`. ولأن شكل الخطأ يحدده تطبيقك، فهو يُعدّ آمنًا للكشف، ويمكن للـ hook تمريره دون تغيير.

```svelte
<!--- file: src/routes/+error.svelte --->
<script>
	let { error } = $props();
</script>

<h1>{error.message}</h1>
```

يمكنك إضافة خصائص (property) إضافية إلى كائن الخطأ عند الحاجة:

```js
// @filename: ambient.d.ts
declare global {
	namespace App {
		interface Error {
			message: string;
			code: string;
		}
	}
}
export {}

// @filename: index.js
import { error } from '@sveltejs/kit';
// ---cut---
error(404, 'Not found', {
	+++code: 'NOT_FOUND'+++
});
```

> [!NOTE] [في SvelteKit 1.x](migrating-to-sveltekit-2#redirect-and-error-are-no-longer-thrown-by-you) كان عليك أن تعمل `throw` للـ `error` بنفسك

## أخطاء الإطار [#Framework-errors]

تُنشأ بعض الأخطاء بواسطة SvelteKit نفسه لا بواسطة شيفرتك — مثل طلب (request) لا يطابق أي route (404)، أو طلب `POST` إلى صفحة ليس لها actions (405)، أو جسم طلب يتجاوز الحد المسموح (413)، وغير ذلك.

وهذه أيضًا تمر عبر `handleError` مع `kind: 'framework'`. والـ `error` الذي تستقبله كائن `{ status, message }` تكون `message` فيه وصفًا موجزًا لكنه آمن لما حدث، مثل `'Not Found'`، ولذلك يمكن عرضه للمستخدمين كما هو.

إذا كنت تسجّل الأخطاء داخل `handleError`، فتذكّر أن أخطاء الإطار مثل 404 أمر معتاد — وفي الغالب ستفضّل ألا تسجّلها.

## أخطاء التحقّق [#Validation-errors]

تحدث أخطاء التحقّق (validation) عندما تُستدعى [remote function](remote-functions) ببيانات غير صالحة. وعند تمريرها إلى `handleError` تصحبها مصفوفة (array) من `issues`. انظر [معالجة أخطاء التحقّق](remote-functions#Handling-validation-errors) لمزيد من التفاصيل.

## الأخطاء غير المعروفة [#Unknown-errors]

الخطأ _غير المعروف_ (unknown) هو أي استثناء آخر يحدث أثناء معالجة طلب (request). ولأن هذه الأخطاء قد تحتوي على معلومات حساسة، فلا تُكشف رسائلها ولا تتبّعات المكدّس (stack trace) الخاصة بها للمستخدمين.

افتراضيًا تُطبع الأخطاء غير المعروفة في الطرفية (أو في سجلات الخادم في الإنتاج)، بينما يكون للخطأ الذي يُعرض للمستخدم شكل عام:

```json
{ "status": 500, "message": "Internal Error" }
```

تمر الأخطاء غير المعروفة عبر الـ hook المسمّى [`handleError`](hooks#handleError) مع `kind: 'unknown'`، لأن SvelteKit لا يعرف ما الذي حدث. وهناك يمكنك إضافة معالجتك الخاصة للأخطاء، كإرسالها إلى خدمة تقارير، أو إرجاع كائن (object) خطأ مخصص يصبح الـ prop المسمّى `error` الممرَّر إلى `+error.svelte`. والقيمة التي تستقبلها هي القيمة التي رُميت كما هي، ولا يُكشف شيء منها ما لم تقرّر أنت كشفه.

كل ما تُرجعه يتجاوز القيم الافتراضية، فيمكنك — مثلًا — استخدام نوع الخطأ المرمي لتحديد HTTP status code المستخدم في الاستجابة:

```js
/// file: src/hooks.server.js
// Assuming you have this ...
class NotFound extends Error {}

/** @type {import('@sveltejs/kit/hooks').HandleServerError} */
export function handleError({ kind, error, event }) {
	if (kind === 'unknown') {
		// ... you can do this
		if (error instanceof NotFound) {
			return {
				status: 404,
				message: 'Not found'
			};
		}

		return { message: 'Something went wrong' };
	}

	// app and framework errors are already safe to expose
	return error;
}
```

## الـ error boundaries [#Error-boundaries]

الأخطاء التي تحدث أثناء `load` أو العرض (مثلًا داخل كتلة `<script>` في component أو داخل الـ template) تصعد إلى أقرب component `+error.svelte`. ولمعالجة الأخطاء على نحو أدق، يمكنك استخدام [`<svelte:boundary>`](../svelte/svelte-boundary):

```svelte
<svelte:boundary>
	...
	{#snippet failed(error: App.Error)}
		<!-- error went through the `handleError` hook and is of type `App.Error` -->
		{error.message}
	{/snippet}
</svelte:boundary>
```

## الاستجابات [#Responses]

إذا حدث خطأ داخل `handle` أو داخل معالج طلب في [`+server.js`](routing#server)، فسيستجيب SvelteKit إما بصفحة خطأ احتياطية وإما بتمثيل JSON لكائن (object) الخطأ، بحسب الـ header المسمّى `Accept` في الطلب.

يمكنك تخصيص صفحة الخطأ الاحتياطية بإضافة الملف `src/error.html`:

```html
<!DOCTYPE html>
<html lang="en">
	<head>
		<meta charset="utf-8" />
		<title>%sveltekit.error.message%</title>
	</head>
	<body>
		<h1>My custom error page</h1>
		<p>Status: %sveltekit.status%</p>
		<p>Message: %sveltekit.error.message%</p>
	</body>
</html>
```

سيستبدل SvelteKit كلًّا من `%sveltekit.status%` و`%sveltekit.error.message%` بقيمته المقابلة.

أما إذا حدث الخطأ داخل دالة `load` أثناء عرض صفحة، فسيعرض SvelteKit الـ component المسمّى [`+error.svelte`](routing#error) الأقرب إلى موضع الخطأ. وإذا حدث الخطأ داخل دالة `load` في `+layout(.server).js`، فإن أقرب error boundary في الشجرة هو ملف `+error.svelte` _أعلى_ ذلك الـ layout (لا بجانبه).

والاستثناء هو أن يحدث الخطأ داخل `+layout.js` أو `+layout.server.js` الجذريين، لأن الـ layout الجذري هو الذي يحتوي عادةً على الـ component المسمّى `+error.svelte`. وفي هذه الحالة يستخدم SvelteKit صفحة الخطأ الاحتياطية.

## أمان الأنواع [#Type-safety]

إذا كنت تستخدم TypeScript وتحتاج إلى تخصيص شكل الأخطاء، فيمكنك ذلك بالتصريح عن واجهة (interface) باسم `App.Error` في تطبيقك (والعُرف أن تكون في `src/app.d.ts`، مع أنها تصلح في أي مكان يستطيع TypeScript «رؤيته»):

```ts
/// file: src/app.d.ts
declare global {
	namespace App {
		interface Error {
+++			code: string;
			id: string;+++
		}
	}
}

export {};
```

تتضمن هذه الواجهة دائمًا الخاصيتين `status: number` و`message: string`.

## قراءة إضافية [#Further-reading]

- [الدليل التفاعلي: الأخطاء وإعادات التوجيه](/tutorial/kit/error-basics)
- [الدليل التفاعلي: الـ hooks](/tutorial/kit/handle)
