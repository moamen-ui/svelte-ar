---
title: "معايير الويب"
---

ستجد في هذا التوثيق إشارات كثيرة إلى [Web APIs](https://developer.mozilla.org/en-US/docs/Web/API) القياسية التي يبني عليها SvelteKit. فبدلًا من إعادة اختراع العجلة، نحن _نستخدم المنصة_، أي أن مهاراتك الحالية في تطوير الويب تنفعك مباشرةً في SvelteKit. وبالمقابل، فإن الوقت الذي تقضيه في تعلّم SvelteKit سيجعلك مطور ويب أفضل في أي مكان آخر.

تتوفر هذه الـ APIs في كل المتصفحات الحديثة وفي بيئات كثيرة غير المتصفحات مثل Cloudflare Workers وDeno وVercel Functions. وستعتاد بوجه خاص على ما يلي:

## Fetch APIs

يستخدم SvelteKit الدالة (function) [`fetch`](https://developer.mozilla.org/en-US/docs/Web/API/fetch) لجلب البيانات من الشبكة. وهي متاحة في الـ [hooks](hooks) وفي [server routes](routing#server) وكذلك في المتصفح.

> [!NOTE] تتوفر نسخة خاصة من `fetch` في الـ [`load`](load) functions وفي [server hooks](hooks) و[API routes](routing#server) و[remote functions](remote-functions)، تستدعي الـ endpoints مباشرةً أثناء الـ server-side rendering دون إجراء استدعاء HTTP، مع الحفاظ على بيانات الاعتماد (credentials). ولإجراء طلبات fetch بـ credentials في شيفرة الخادم (server) خارج `load`، يجب أن تمرّر الـ headers المسمّاة `cookie` و/أو `authorization` صراحةً. كما تتيح لك هذه النسخة إرسال طلبات نسبية، بينما يتطلب `fetch` على الخادم عادةً عنوان URL كاملًا.

إضافةً إلى `fetch` نفسها، تتضمن [Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API) الواجهات (interface) التالية:

### Request

يمكن الوصول إلى نسخة (instance) من [`Request`](https://developer.mozilla.org/en-US/docs/Web/API/Request) في الـ [hooks](hooks) وفي [server routes](routing#server) بالاسم `event.request`. وتحتوي على دوال (function) مفيدة مثل `request.json()` و`request.formData()` للحصول على البيانات المرسلة إلى الـ endpoint.

### Response

يُرجع `await fetch(...)` نسخة (instance) من [`Response`](https://developer.mozilla.org/en-US/docs/Web/API/Response)، وكذلك الـ handlers في ملفات `+server.js`. وجوهر تطبيق SvelteKit أنه آلة تحوّل `Request` إلى `Response`.

### Headers

تتيح لك الواجهة (interface) [`Headers`](https://developer.mozilla.org/en-US/docs/Web/API/Headers) قراءة `request.headers` الواردة وتعيين `response.headers` الصادرة. فمثلًا، يمكنك الحصول على `request.headers` كما هو موضح أدناه، واستخدام [`Response.json`](https://developer.mozilla.org/en-US/docs/Web/API/Response/json_static) لإرسال `response.headers` المعدّلة:

```js
// @errors: 2461
/// file: src/routes/what-is-my-user-agent/+server.js
/** @type {import('./$types').RequestHandler} */
export function GET({ request }) {
	// log all headers
	console.log(...request.headers);

	// create a JSON Response using a header we received
	return Response.json({
		// retrieve a specific header
		userAgent: request.headers.get('user-agent')
	}, {
		// set a header on the response
		headers: { 'x-custom-header': 'potato' }
	});
}
```

## FormData

عند التعامل مع عمليات إرسال النماذج (form) الأصلية في HTML، ستعمل مع كائنات (object) [`FormData`](https://developer.mozilla.org/en-US/docs/Web/API/FormData).

```js
// @errors: 2461
/// file: src/routes/hello/+server.js
/** @type {import('./$types').RequestHandler} */
export async function POST(event) {
	const body = await event.request.formData();

	// log all fields
	console.log([...body]);

	return Response.json({
		// get a specific field's value
		name: body.get('name') ?? 'world'
	});
}
```

## Stream APIs

في أغلب الأحيان تُرجع الـ endpoints بياناتها كاملة، كما في المثال `userAgent` أعلاه. لكنك قد تحتاج أحيانًا إلى إرجاع استجابة (response) أكبر من أن تتسع في الذاكرة دفعة واحدة، أو تُسلَّم على دفعات، ولهذا الغرض توفّر المنصة الـ [streams](https://developer.mozilla.org/en-US/docs/Web/API/Streams_API) — [ReadableStream](https://developer.mozilla.org/en-US/docs/Web/API/ReadableStream) و[WritableStream](https://developer.mozilla.org/en-US/docs/Web/API/WritableStream) و[TransformStream](https://developer.mozilla.org/en-US/docs/Web/API/TransformStream).

## URL APIs

تُمثَّل عناوين URL بالواجهة (interface) [`URL`](https://developer.mozilla.org/en-US/docs/Web/API/URL)، التي تتضمن خصائص (property) مفيدة مثل `origin` و`pathname` (و`hash` في المتصفح). وتظهر هذه الواجهة في أماكن متعددة — منها `event.url` في الـ [hooks](hooks) وفي [server routes](routing#server)، و[`page.url`]($app-state) في [الصفحات](routing#page)، و`from` و`to` في [`beforeNavigate` و`afterNavigate`]($app-navigation)، وغيرها.

### URLSearchParams

أينما صادفت URL، يمكنك الوصول إلى معاملات الاستعلام (query parameter) عبر `url.searchParams`، وهي نسخة (instance) من [`URLSearchParams`](https://developer.mozilla.org/en-US/docs/Web/API/URLSearchParams):

```js
// @filename: ambient.d.ts
declare global {
	const url: URL;
}

export {};

// @filename: index.js
// ---cut---
const foo = url.searchParams.get('foo');
```

## Web Crypto

تتوفر [Web Crypto API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Crypto_API) عبر المتغير (variable) العام `crypto`. ويستخدمها SvelteKit داخليًا لإنشاء headers الخاصة بـ [Content Security Policy](@sveltejs-kit-vite#csp)، ويمكنك استخدامها أيضًا لأمور مثل توليد UUIDs:

```js
const uuid = crypto.randomUUID();
```
