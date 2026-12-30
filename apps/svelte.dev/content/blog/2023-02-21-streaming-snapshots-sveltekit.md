---
title: "الـ streaming والـ snapshots وميزات جديدة أخرى منذ SvelteKit 1.0"
description: تحسينات مثيرة في أحدث إصدار من SvelteKit
author: Geoff Rich, Rich Harris
authorURL: https://bsky.app/profile/geoffrich.net, https://bsky.app/profile/rich-harris.dev
---

يعمل فريق Svelte بجد منذ إصدار SvelteKit 1.0. دعونا نتحدث عن بعض الميزات الرئيسية الجديدة التي صدرت منذ الإطلاق: [الـ streaming للبيانات غير الأساسية](/docs/kit/load#Streaming-with-promises)، و[الـ snapshots](/docs/kit/snapshots)، و[الإعدادات على مستوى الـ route](/docs/kit/page-options#config).

## الـ streaming للبيانات غير الأساسية في الـ load functions [#Stream-non-essential-data-in-load-functions]

يستخدم SvelteKit [الـ load functions](/docs/kit/load) لجلب البيانات الخاصة بـ route معيّن. وعند التنقّل (navigation) بين الصفحات، يجلب البيانات أولًا، ثم يعرض الصفحة بالنتيجة. وقد يكون هذا مشكلة إذا استغرق تحميل بعض بيانات الصفحة وقتًا أطول من غيرها، خاصة إن لم تكن هذه البيانات أساسية، إذ لا يرى المستخدم أي جزء من الصفحة الجديدة قبل أن تصبح كل البيانات جاهزة.

كانت هناك طرق للالتفاف على ذلك. فيمكنك مثلًا أن تجلب البيانات البطيئة داخل الـ component نفسه، فيُعرض أولًا بالبيانات القادمة من `load` ثم يبدأ جلب البيانات البطيئة. لكن هذا لم يكن مثاليًا: فالبيانات تتأخر أكثر لأن الجلب لا يبدأ إلا بعد أن يعرض العميل (client) الصفحة، كما تضطر إلى الخروج عن اصطلاح `load` في SvelteKit.

والآن، في SvelteKit 1.8، لدينا حل جديد: يمكنك أن ترجع promise متداخلًا (nested) من server load function، فيبدأ SvelteKit عرض الصفحة قبل أن يكتمل. وعندما يكتمل، تُرسَل النتيجة إلى الصفحة عبر [الـ streaming](https://developer.mozilla.org/en-US/docs/Web/API/Streams_API).

لنأخذ مثلًا الـ `load` function التالي:

```ts
// @errors: 2304
export const load: PageServerLoad = () => {
	return {
		post: fetchPost(),
		streamed: {
			comments: fetchComments()
		}
	};
};
```

سينتظر SvelteKit استدعاء `fetchPost` تلقائيًا قبل أن يبدأ عرض الصفحة، لأنه في المستوى الأعلى. أما استدعاء `fetchComments` المتداخل فلن ينتظر اكتماله: ستُعرض الصفحة، وسيكون `data.streamed.comments` عبارة عن promise يكتمل عند انتهاء الطلب (request). ويمكننا إظهار حالة تحميل في الملف `+page.svelte` المقابل باستخدام [كتلة (block) await](/docs/svelte/await) في Svelte:

```svelte
<script lang="ts">
	import type { PageData } from './$types';
	export let data: PageData;
</script>

<article>
	{data.post}
</article>

{#await data.streamed.comments}
	Loading...
{:then value}
	<ol>
		{#each value as comment}
			<li>{comment}</li>
		{/each}
	</ol>
{/await}
```

لا شيء مميزًا في الخاصية (property) `streamed` هنا، فكل ما يلزم لتفعيل هذا السلوك هو promise خارج المستوى الأعلى للكائن (object) المُرجَع.

لن يتمكن SvelteKit من عمل streaming للاستجابات (response) إلا إذا كانت منصة استضافة تطبيقك تدعم ذلك. وبوجه عام، لا تدعم الـ streaming أي منصة مبنية حول AWS Lambda (مثل serverless functions)، بينما تدعمه أي خوادم Node.js تقليدية أو بيئات تشغيل (runtime) قائمة على الـ edge. راجع توثيق مزوّد الاستضافة للتأكد.

وإذا كانت منصتك لا تدعم الـ streaming، فستبقى البيانات متاحة، لكن الاستجابة ستُخزَّن مؤقتًا بالكامل (buffered) ولن تبدأ الصفحة بالظهور حتى تُجلب كل البيانات.

## كيف يعمل؟ [#How-does-it-work]

لكي تصل البيانات من server `load` function إلى المتصفح، علينا عمل _serialization_ لها. ويستخدم SvelteKit مكتبة اسمها [devalue](https://github.com/Rich-Harris/devalue)، وهي تشبه `JSON.stringify` لكنها أفضل: فهي تتعامل مع قيم لا يستطيعها JSON — مثل التواريخ والتعبيرات (expression) النمطية — ويمكنها عمل serialization لكائنات (object) تحتوي على نفسها (أو تظهر عدة مرات في البيانات) دون أن تفقد هويتها، وتحميك من [ثغرات (vulnerability) XSS](https://github.com/rich-harris/devalue#xss-mitigation).

عندما نعرض صفحة على الخادم، نطلب من devalue أن تحوّل الـ promises إلى استدعاءات دوال (function) تنشئ كائنًا _مؤجَّلًا_ (deferred). وهذه نسخة مبسّطة من الشيفرة التي يضيفها SvelteKit إلى الصفحة:

```js
// @errors: 2339 7006
const deferreds = new Map();

window.defer = (id) => {
	return new Promise((fulfil, reject) => {
		deferreds.set(id, { fulfil, reject });
	});
};

window.resolve = (id, data, error) => {
	const deferred = deferreds.get(id);
	deferreds.delete(id);

	if (error) {
		deferred.reject(error);
	} else {
		deferred.fulfil(data);
	}
};

// devalue converts your data into a JavaScript expression
const data = {
	post: {
		title: 'My cool blog post',
		content: '...'
	},
	streamed: {
		comments: window.defer(1)
	}
};
```

تُرسَل هذه الشيفرة، مع بقية HTML المعروض من الخادم، إلى المتصفح فورًا، لكن الاتصال يبقى مفتوحًا. وبعد ذلك، عندما يكتمل الـ promise، يدفع SvelteKit جزءًا إضافيًا من HTML إلى المتصفح:

```html
<script>
	window.resolve(1, {
		data: [{ comment: 'First!' }]
	});
</script>
```

أما في client-side navigation فنستخدم آلية مختلفة قليلًا. تُحوَّل البيانات القادمة من الخادم إلى [JSON مفصول بأسطر جديدة](https://dataprotocols.org/ndjson/) (newline delimited JSON)، ويعيد SvelteKit بناء القيم، بآلية deferred مشابهة، باستخدام `devalue.parse`:

```json
// this is generated immediately — note the ["Promise",1]...
[{"post":1,"streamed":4},{"title":2,"content":3},"My cool blog post","...",{"comments":5},["Promise",6],1]

// ...then this chunk is sent to the browser once the promise resolves
[{"id":1,"data":2},1,[3],{"comment":4},"First!"]
```

وبما أن الـ promises مدعومة أصلًا بهذه الطريقة، يمكنك وضعها في أي مكان من البيانات التي ترجعها `load` (عدا المستوى الأعلى، لأننا ننتظرها تلقائيًا نيابةً عنك)، ويمكنها أن تكتمل بأي نوع من البيانات تدعمه devalue، بما في ذلك promises أخرى!

وهناك تنبيه واحد: تحتاج هذه الميزة إلى JavaScript. ولذلك نوصي بأن تعمل stream للبيانات غير الأساسية فقط، حتى يبقى جوهر التجربة متاحًا لجميع المستخدمين.

لمزيد من التفاصيل عن هذه الميزة، انظر [التوثيق](/docs/kit/load#Streaming-with-promises). ويمكنك مشاهدة مثال على [sveltekit-on-the-edge.vercel.app](https://sveltekit-on-the-edge.vercel.app/edge) (بيانات الموقع الجغرافي مؤخَّرة عمدًا وتصل عبر stream)، أو [انشر نسختك الخاصة على Vercel](https://vercel.com/templates/svelte/sveltekit-edge-functions) حيث يعمل الـ streaming في كل من Edge Functions وServerless Functions.

نحن ممتنون للإلهام الذي استمددناه من تطبيقات سابقة لهذه الفكرة، ومنها Qwik وRemix وSolid وMarko وReact وغيرها كثير.

## الـ snapshots [#Snapshots]

في السابق، في تطبيق SvelteKit، إذا انتقلت بعيدًا بعد أن بدأت تعبئة نموذج (form)، فإن العودة لم تكن تستعيد حالة (state) النموذج، بل كان يُعاد إنشاؤه بقيمه الافتراضية. وبحسب السياق، قد يكون هذا مزعجًا للمستخدمين. ومنذ SvelteKit 1.5 صار لدينا حل مدمج لهذا: الـ snapshots.

يمكنك الآن أن تصدّر كائنًا (object) اسمه `snapshot` من `+page.svelte` أو `+layout.svelte`. وله دالتان (function): `capture` و`restore`. تحدد الدالة `capture` الحالة التي تريد حفظها عندما يغادر المستخدم الصفحة. ثم يربط SvelteKit هذه الحالة بعنصر السجل (history entry) الحالي. وإذا عاد المستخدم إلى الصفحة، تُستدعى الدالة `restore` بالحالة التي كنت قد حفظتها سابقًا.

وهذا مثال على كيفية حفظ قيمة textarea واستعادتها:

```svelte
<script lang="ts">
	import type { Snapshot } from './$types';

	let comment = '';

	export const snapshot: Snapshot = {
		capture: () => comment,
		restore: (value) => (comment = value)
	};
</script>

<form method="POST">
	<label for="comment">Comment</label>
	<textarea id="comment" bind:value={comment} />
	<button>Post comment</button>
</form>
```

وقيم حقول الإدخال (input) وموضع التمرير أمثلة شائعة، لكن يمكنك أن تحفظ في الـ snapshot أي بيانات قابلة للتحويل إلى JSON تريدها. وتُخزَّن بيانات الـ snapshot في [sessionStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/sessionStorage)، فتبقى حتى عند إعادة تحميل الصفحة، أو إذا انتقل المستخدم إلى موقع آخر تمامًا. ولأنها في `sessionStorage`، لن تتمكن من الوصول إليها أثناء server-side rendering.

لمزيد من التفاصيل، انظر [التوثيق](/docs/kit/snapshots).

## الإعدادات على مستوى الـ route للنشر [#Route-level-deployment-configuration]

يستخدم SvelteKit [adapters](/docs/kit/adapters) خاصة بكل منصة لتحويل شيفرة تطبيقك استعدادًا لنشره في الإنتاج. وحتى الآن كان عليك ضبط إعدادات النشر على مستوى التطبيق كله. فكان بإمكانك مثلًا نشر تطبيقك كـ edge function أو كـ serverless function، لكن ليس كليهما. وهذا جعل الاستفادة من الـ edge في أجزاء من تطبيقك مستحيلة: فإذا احتاج أي route إلى Node APIs، لم تستطع نشر أي جزء من التطبيق على الـ edge. والأمر نفسه ينطبق على جوانب أخرى من إعدادات النشر، مثل المناطق والذاكرة المخصصة: كان عليك اختيار قيمة واحدة تسري على كل الـ routes في تطبيقك.

والآن يمكنك أن تصدّر كائن `config` في ملفاتك `+server.js` و`+page(.server).js` و`+layout(.server).js` للتحكم في كيفية نشر هذه الـ routes. وإذا فعلت ذلك في `+layout.js` فستُطبَّق الإعدادات على كل الصفحات الفرعية. ونوع (type) `config` خاص بكل adapter، لأنه يعتمد على البيئة التي تنشر عليها.

```ts
// @errors: 2307
import type { Config } from 'some-adapter';

export const config: Config = {
	runtime: 'edge'
};
```

تُدمج الإعدادات على المستوى الأعلى، فيمكنك تجاوز القيم المحددة في layout للصفحات الأدنى في الشجرة. وللمزيد من التفاصيل، انظر [التوثيق](/docs/kit/page-options#config).

إذا كنت تنشر على Vercel، فيمكنك الاستفادة من هذه الميزة بتثبيت أحدث إصدارات SvelteKit والـ adapter. وهذا يتطلب ترقية الـ adapter إلى إصدار major جديد، لأن الـ adapters التي تدعم الإعدادات على مستوى الـ route تتطلب SvelteKit 1.5 أو أحدث.

```bash
npm i @sveltejs/kit@latest
npm i @sveltejs/adapter-auto@latest # or @sveltejs/adapter-vercel@latest
```

حاليًا، [الـ adapter الخاص بـ Vercel](/docs/kit/adapter-vercel#Deployment-configuration) وحده ينفّذ الإعدادات الخاصة بكل route، لكن اللبنات الأساسية موجودة لتنفيذ ذلك لمنصات أخرى. وإذا كنت تكتب adapter، فاطّلع على التغييرات في [الـ PR](https://github.com/sveltejs/kit/pull/8740) لتعرف المطلوب.

## الـ incremental static regeneration على Vercel [#Incremental-static-regeneration-on-Vercel]

وقد فتحت الإعدادات على مستوى الـ route الباب أيضًا أمام ميزة أخرى كثر طلبها: يمكنك الآن استخدام [incremental static regeneration](/docs/kit/adapter-vercel#Incremental-Static-Regeneration) (ISR) مع تطبيقات SvelteKit المنشورة على Vercel. يجمع الـ ISR بين مزايا الأداء والتكلفة للمحتوى الذي عُمل له prerender ومرونة المحتوى المعروض ديناميكيًا.

ولإضافة ISR إلى route، أدرج الخاصية `isr` في كائن `config`:

```ts
export const config = {
	isr: {
		// see Vercel adapter docs for the required options
	}
};
```

## والمزيد... [#And-much-more]

- صارت [طريقة OPTIONS (OPTIONS method)](/docs/kit/routing#server) مدعومة في ملفات `+server.js`
- رسائل خطأ أفضل عندما [تصدّر شيئًا مكانه ملف آخر](https://github.com/sveltejs/kit/pull/9055) أو [تنسى وضع slot](https://github.com/sveltejs/kit/pull/8475) في ملف +layout.svelte.
- يمكنك الآن [الوصول إلى متغيرات البيئة العامة في app.html](/docs/kit/project-structure#Project-files-src)
- [الـ helper الجديد text](/docs/kit/@sveltejs-kit#text) لإنشاء الاستجابات (response)
- وعدد كبير من إصلاحات الأخطاء، انظر [الـ changelog](https://github.com/sveltejs/kit/blob/master/packages/kit/CHANGELOG.md) للاطلاع على ملاحظات الإصدار كاملة.

شكرًا لكل من ساهم في SvelteKit واستخدمه في مشاريعه. قلناها من قبل، لكن Svelte مشروع مجتمعي، وما كان ليكون ممكنًا لولا ملاحظاتكم ومساهماتكم.
