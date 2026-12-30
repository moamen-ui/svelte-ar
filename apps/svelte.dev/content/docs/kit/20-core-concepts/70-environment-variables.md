---
title: "متغيرات البيئة"
tags: env
---

متغيرات البيئة (environment variable) هي قيم يحتاجها تطبيقك وتوجد منفصلة عن الشيفرة المصدرية له. تتيح لك استخدام معلومات حساسة مثل مفاتيح الـ API وبيانات اعتماد قاعدة البيانات دون تخزينها في نظام التحكم في الإصدارات.

أثناء التطوير، ووقت البناء (build time)، تُضاف المتغيرات (variable) المعرَّفة في ملف `.env` أو `.env.local` إلى البيئة:

```env
/// file: .env.local
API_KEY=19f401ba-e8b0-48c4-8c77-b0ebb26d97fe
```

وبعد اتباع خطوات الإعداد أدناه، يمكنك استيرادها عبر الـ modules التالية:

- [`$app/env/private`]($app-env-private)
- [`$app/env/public`]($app-env-public)

> [!LEGACY]
> أُهملت الـ modules `$env/*` مع `$app/environment` في SvelteKit 3 (وستُزال في SvelteKit 4) لصالح متغيرات البيئة الصريحة التي أُضيفت في SvelteKit 2.62 كخيار تجريبي (experimental).

## الإعداد [#Setup]

أضف ملف `src/env.ts` (أو `src/env.js`) يصدّر كائنًا (object) اسمه `variables`:

```ts
/// file: src/env.ts
import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	// ...
});
```

كل قيمة في الكائن الممرَّر إلى [`defineEnvVars`](@sveltejs-kit-env#defineEnvVars) هي كائن [`EnvVarConfig`](@sveltejs-kit-env#EnvVarConfig) يضبط متغير البيئة المعني.

> [!NOTE] تُرجع `defineEnvVars` الوسيط (argument) الذي مُرّر إليها كما هو دون تغيير — فهي موجودة فقط للمساعدة في أمان الأنواع (type safety).

## المتغيرات الخاصة [#Private-variables]

تُعدّ كل المتغيرات (variable) خاصة افتراضيًا. فمثلًا، لا تريد أن تكشف قيمة `API_KEY`:

```ts
/// file: src/env.ts
import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	+++API_KEY: {}+++
});
```

> [!NOTE] بما أن هذا المتغير لا يحتاج إلى أي ضبط، يمكننا استخدام كائن (object) فارغ (`{}`).

الآن وقد عُرِّف `API_KEY`، يمكن استيراده إلى شيفرة التطبيق عبر `$app/env/private`:

```js
import { API_KEY } from '$app/env/private';
```

لا يمكن استيراد الـ module المسمّى `$app/env/private` إلى شيفرة تعمل في المتصفح، حتى لا تكشف أسرارك عن طريق الخطأ داخل JavaScript bundle.

## المتغيرات العامة [#Public-variables]

بعض المتغيرات (variable) آمنة تمامًا، بل ضرورية أحيانًا، لكشفها للمتصفح. لهذه المتغيرات نحدد `public: true`:

```ts
/// file: src/env.ts
import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	GOOGLE_ANALYTICS_ID: {
		+++public: true+++
	}
});
```

يمكن الآن استيراد `GOOGLE_ANALYTICS_ID` من `$app/env/public`، أو استخدامه في الـ template الخاص بالملف `app.html` بالصيغة `%sveltekit.env.GOOGLE_ANALYTICS_ID%`:

```html
<!--- file: src/app.html --->
<!doctype html>
<html lang="en">
	<head>
		<meta charset="utf-8" />
		<link rel="icon" href="%sveltekit.assets%/favicon.png" />
		<meta name="viewport" content="width=device-width, initial-scale=1" />
		%sveltekit.head%

		<script
			async
			src="https://www.googletagmanager.com/gtag/js?id=+++%sveltekit.env.GOOGLE_ANALYTICS_ID%+++"
		></script>

		<script>
			window.dataLayer ??= [];
			function gtag(){dataLayer.push(arguments)}
			gtag('js', new Date());
			gtag('config', +++'%sveltekit.env.GOOGLE_ANALYTICS_ID%'+++);
		</script>
	</head>
	<body data-sveltekit-preload-data="hover">
		<div style="display: contents">%sveltekit.body%</div>
	</body>
</html>
```

## التحقّق [#Validation]

يمكنك تحديد أداة تحقّق (validator) تتبع [Standard Schema](https://standardschema.dev/)، مثل [Zod](https://zod.dev/) أو [Valibot](https://valibot.dev/)، لفحص صحة قيمة متغير البيئة:

```ts
/// file: src/env.ts
import { defineEnvVars } from '@sveltejs/kit/env';
+++import * as v from 'valibot';+++

export const variables = defineEnvVars({
	GOOGLE_ANALYTICS_ID: {
		public: true,
		+++schema: v.pipe(v.string(), v.regex(/G-[A-Z0-9]+/))+++
	}
});
```

وإن لم ترغب في إضافة مكتبة schema، فيمكنك تمرير دالة (function) تُرجع القيمة (وقد تحوّلها)، أو ترمي خطأ يشرح المشكلة:

```ts
/// file: src/env.ts
import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	GOOGLE_ANALYTICS_ID: {
		public: true,
		schema: (value) => {
			if (!value?.startsWith('G-')) throw new Error('expected a Google Analytics ID');
			return value;
		}
	}
});
```

إذا كانت إحدى القيم غير صالحة، فلن يبدأ تشغيل التطبيق (أو لن يكتمل بناؤه). لاستثناء إحدى الحالتين، استخدم [`building`]($app-env#building) من `$app/env` مع أداة تحقّق تقبل قيمة اختيارية:

```ts
/// file: src/env.ts
import { defineEnvVars } from '@sveltejs/kit/env';
+++import { building } from '$app/env'+++
import * as v from 'valibot';

export const variables = defineEnvVars({
	SECRET: {
		// optional when building but required when starting the app
		+++schema: building ? v.optional(v.string()) : v.string()+++
	}
});
```

يمكنك استخدام أدوات التحقّق لجعل القيم اختيارية، أو لتحويلها — مثل تحويل سلسلة نصية (string) إلى قيمة منطقية (boolean)، أو تحليل JSON. راجع توثيق مكتبة التحقّق التي تستخدمها لمعرفة الطريقة.

## المتغيرات الثابتة [#Static-variables]

المتغيرات ديناميكية (dynamic) افتراضيًا. أما إذا ضُبط متغير بـ `static: true`، فستُدمج قيمته مباشرة في شيفرة تطبيقك، مما يتيح تحسينات مثل حذف الشيفرة غير المستخدمة (dead-code elimination):

```ts
/// file: src/env.ts
import { defineEnvVars } from '@sveltejs/kit/env';
import * as v from 'valibot';

export const variables = defineEnvVars({
	SHOW_DEBUG_OVERLAY: {
		public: true,
		+++static: true,+++

		// coerce to true/false
		schema: v.pipe(
			v.optional(v.string(), ''),
			v.transform((str) => str !== '')
		)
	}
});
```

ولأن هذا المتغير `static`، فلن يدخل الـ component المسمّى `<DebugOverlay>` الظاهر هنا في JavaScript bundle إلا إذا كانت قيمة `SHOW_DEBUG_OVERLAY` truthy:

```svelte
<script>
	import { SHOW_DEBUG_OVERLAY } from '$app/env/public';
	import DebugOverlay from '#lib/components/DebugOverlay.svelte';
</script>

{#if SHOW_DEBUG_OVERLAY}
	<DebugOverlay />
{/if}
```

لكن إذا ضُبط المتغير قبل بناء التطبيق...

```bash
SHOW_DEBUG_OVERLAY=true npm run build
```

...فسيُضمَّن الـ component ويظهر.

## توثيق المتغيرات [#Documenting-variables]

يمكنك توثيق الغرض من متغير البيئة بإضافة `description`:

```ts
/// file: src/env.ts
import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	CACHE_TTL_SECONDS: {
		description: 'How long to cache responses, in seconds'
	}
});
```

وعند تمرير المؤشر فوق `CACHE_TTL_SECONDS` في شيفرة تطبيقك، سيظهر الوصف.
