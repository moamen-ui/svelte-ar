---
title: "المصادقة"
---

تشير المصادقة والتفويض إلى حاجتين شائعتين عند بناء تطبيق ويب. المصادقة تعني التحقق من أن المستخدم هو من يدّعي أنه هو، اعتمادًا على بيانات الاعتماد التي قدّمها. أما التفويض فيعني تحديد الإجراءات المسموح له بتنفيذها.

## الجلسات مقابل الـ tokens [#Sessions-vs-tokens]

بعد أن يقدّم المستخدم بيانات اعتماده، مثل اسم المستخدم وكلمة المرور، نريد أن نتيح له استخدام التطبيق دون أن يضطر إلى تقديمها من جديد مع كل طلب (request) لاحق. وغالبًا ما يُصادَق على المستخدمين في الطلبات اللاحقة إما بمعرّف session وإما بـ token موقّع مثل JSON Web Token (JWT).

تُخزَّن معرّفات الـ session في الغالب في قاعدة بيانات. ويمكن إبطالها فورًا، لكنها تتطلب استعلامًا عن قاعدة البيانات مع كل طلب.

في المقابل، لا يُتحقَّق من الـ JWT عادةً بالرجوع إلى مخزن بيانات، أي أنه لا يمكن إبطاله فورًا. وميزة هذه الطريقة هي تحسّن زمن التأخير (latency) وانخفاض الحمل على مخزن البيانات لديك.

## نقاط التكامل [#Integration-points]

يمكن فحص [الـ cookies](@sveltejs-kit#Cookies) الخاصة بالمصادقة داخل الـ hook المسمّى [`handle`](hooks#handle). وإذا وُجد مستخدم يطابق بيانات الاعتماد المقدَّمة، فيمكن تخزين معلوماته في [`locals`](hooks#handle-locals):

```js
/// file: src/hooks.server.js
// @filename: ambient.d.ts
type User = {
	name: string;
};

declare namespace App {
	interface Locals {
		user: User | null;
	}
}

const getUserInformation: (cookie: string | void) => Promise<User | null>;

// @filename: index.js
// ---cut---
/** @type {import('@sveltejs/kit/hooks').Handle} */
export async function handle({ event, resolve }) {
	event.locals.user = await getUserInformation(event.cookies.get('sessionid'));

	return resolve(event);
}
```

يمكنك بعد ذلك استخدام [`getRequestEvent`]($app-server#getRequestEvent) لقراءة `locals.user` والتحقق من أن المستخدم مصادَق عليه. ويمكن أن يوجد هذا الفحص في helper مشترك، يُعاد استخدامه في كل load function، كما في [هذا المثال](load#Using-getRequestEvent).

> [!NOTE] فضّل دائمًا إجراء الفحوص في `+page.server.js` بدلًا من `+layout.server.js` — انظر [تبعات ذلك على المصادقة](load#Implications-for-authentication)

### حماية عدة routes [#Protecting-multiple-routes]

لحماية الـ routes الخاصة بك، أضف حارس مصادقة يفحص الطلب (request) مقابل قائمة بالـ routes العامة المسموح بها، وذلك في الـ hook المسمّى `handle`:

```js
/// file: src/hooks.server.js
// @filename: ambient.d.ts
type User = {
	name: string;
};

declare namespace App {
	interface Locals {
		user: User | null;
	}
}

const getUserInformation: (cookie: string | void) => Promise<User | null>;

// @filename: index.js
// ---cut---
import { redirect } from '@sveltejs/kit';

const PUBLIC_ROUTES = new Set(['/', '/login', '/signup']);

/** @type {import('@sveltejs/kit/hooks').Handle} */
export async function handle({ event, resolve }) {
	event.locals.user = await getUserInformation(event.cookies.get('sessionid'));

	if (!event.locals.user && !PUBLIC_ROUTES.has(event.route.id ?? '')) {
		redirect(303, '/login');
	}

	return resolve(event);
}
```

يُفضَّل كلما أمكن أن تعتمد في المطابقة على `event.route.id` بدلًا من `event.url.pathname`، لأن `event.route.id` هو الـ route الفعلي الذي طابقه الـ router في SvelteKit، ولذلك فهو يمثّل المحتوى الذي سيُقدَّم إن سُمح للطلب بالمتابعة. أما الفحوص النصية البسيطة على مسار الـ URL فقد تواجه مشكلات كثيرة — فمثلًا يمكن أن يكون مسار الـ URL [مُرمَّزًا](advanced-routing#Encoding)، ولذلك يمكن تجاوز فحص مثل `event.url.pathname.startsWith('/admin')` بالمكافئ المرمَّز `/%61dmin`. وإذا اضطررت إلى المطابقة على أي جزء خام من الـ URL، فتأكد من فك الترميز فكًّا صحيحًا واكتب اختبارات شاملة.

> [!NOTE] تُقدَّم الصفحات التي عُمل لها prerender والـ assets الثابتة (static) دون استدعاء `handle`، لذلك لا يمكن حمايتها بهذه الطريقة.

### الـ remote functions [#Remote-functions]

إذا كنت تستخدم [الـ remote functions](remote-functions)، فإنه _يجب_ أن تجري فحص المصادقة داخل الدالة (function) نفسها مباشرةً — انظر [تبعات ذلك على المصادقة](remote-functions#Implications-for-authentication).

## المكتبات [#Libraries]

يتيح [الـ Svelte CLI](/docs/cli) خيار [إعداد Better Auth](/docs/cli/better-auth) مع مشروع جديد، أو إضافته إلى مشروع قائم.

## أدلة [#Guides]

إذا أردت تنفيذ نظام مصادقة خاص بك، فيوفّر [Pilcrow's Auth Book](https://auth.pilcrowonpaper.com/) مرجعًا للمصادقة في تطبيقات الويب المعتمدة على الـ session. وهناك أيضًا [مثال بسيط](https://github.com/lucia-auth/lucia/blob/main/code/auth_session.ts) لكيفية تنفيذ ذلك بصورة عامة.
