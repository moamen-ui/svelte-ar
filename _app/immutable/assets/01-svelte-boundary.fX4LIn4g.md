---
title: <svelte:boundary>
---

```svelte
<svelte:boundary onerror={handler}>...</svelte:boundary>
```

> [!NOTE]
> أُضيفت هذه الميزة في الإصدار 5.3.0

تتيح لك الـ boundaries «عزل» أجزاء من تطبيقك، بحيث يمكنك:

- توفير واجهة مستخدم تظهر أثناء انتظار اكتمال تعبيرات (expression) [`await`](await-expressions) لأول مرة
- معالجة الأخطاء التي تحدث أثناء الـ render أو أثناء تشغيل الـ effects، وتوفير واجهة مستخدم تُعرض عند حدوث خطأ

إذا عالج الـ boundary خطأً (بـ snippet مسمّى `failed`، أو بمعالج `onerror`، أو بالاثنين معًا) فإن محتواه الحالي يُزال.

> [!NOTE] الأخطاء التي تحدث خارج عملية الـ render (مثل الأخطاء داخل معالجات الأحداث (event handler) أو بعد `setTimeout` أو عمل غير متزامن (asynchronous)) _لا_ تلتقطها الـ error boundaries.

## الخصائص [#Properties]

لكي يؤدي الـ boundary أي وظيفة، يجب توفير واحدة أو أكثر من الخصائص (property) التالية.

### `pending`

يظهر هذا الـ snippet عند إنشاء الـ boundary أول مرة، ويبقى ظاهرًا حتى تكتمل كل تعبيرات (expression) [`await`](await-expressions) داخل الـ boundary ([مثال](/playground/untitled#H4sIAAAAAAAAE21QQW6DQAz8ytY9BKQVpFdKkPqDHnorPWzAaSwt3tWugUaIv1eE0KpKD5as8YxnNBOw6RAKKOOAVrA4up5bEy6VGknOyiO3xJ8qMnmPAhpOZDFC8T6BXPyiXADQ258X77P1FWg4moj_4Y1jQZZ49W0CealqruXUcyPkWLVozQXbZDC2R606spYiNo7bqA7qab_fp2paFLUElD6wYhzVa3AdRUySgNHZAVN1qDZaLRHljTp0vSTJ9XJjrSbpX5f0eZXN6zLXXOa_QfmurIVU-moyoyH5ib87o7XuYZfOZe6vnGWmx1uZW7lJOq9upa-sMwuUZdkmmfIbfQ1xZwwaBL8ECgk9zh8axJAdiVsoTsZGnL8Bg4tX_OMBAAA=)):

```svelte
<svelte:boundary>
	<p>{await delayed('hello!')}</p>

	{#snippet pending()}
		<p>loading...</p>
	{/snippet}
</svelte:boundary>
```

لا يظهر الـ snippet المسمّى `pending` عند التحديثات اللاحقة غير المتزامنة (asynchronous). وللتعامل معها يمكنك استخدام [`$effect.pending()`]($effect#$effect.pending).

> [!NOTE] أثناء الـ server-side rendering، يعمل render للـ snippet المسمّى `pending` في أي boundary يملكه، ويُتجاهل بقية محتوى هذا الـ boundary. انظر [الـ server-side rendering](await-expressions#Server-side-rendering).

### `failed`

إذا وُفّر snippet مسمّى `failed`، فإنه يُعرض عندما يُرمى خطأ داخل الـ boundary، ويستقبل `error` ودالة (function) `reset` تعيد إنشاء المحتوى ([مثال](/playground/hello-world#H4sIAAAAAAAAE3VRy26DMBD8lS2tFCIh6JkAUlWp39Cq9EBg06CAbdlLArL87zWGKk8ORnhmd3ZnrD1WtOjFXqKO2BDGW96xqpBD5gXerm5QefG39mgQY9EIWHxueRMinLosti0UPsJLzggZKTeilLWgLGc51a3gkuCjKQ7DO7cXZotgJ3kLqzC6hmex1SZnSXTWYHcrj8LJjWTk0PHoZ8VqIdCOKayPykcpuQxAokJaG1dGybYj4gw4K5u6PKTasSbjXKgnIDlA8VvUdo-pzonraBY2bsH7HAl78mKSHZpgIcuHjq9jXSpZSLixRlveKYQUXhQVhL6GPobXAAb7BbNeyvNUs4qfRg3OnELLj5hqH9eQZqCnoBwR9lYcQxuVXeBzc8kMF8yXY4yNJ5oGiUzP_aaf_waTRGJib5_Ad3P_vbCuaYxzeNpbU0eUMPAOKh7Yw1YErgtoXyuYlPLzc10_xo_5A91zkQL_AgAA)):

```svelte
<svelte:boundary>
	<FlakyComponent />

	{#snippet failed(error, reset)}
		<button onclick={reset}>oops! try again</button>
	{/snippet}
</svelte:boundary>
```

> [!NOTE]
> كما هو الحال مع [الـ snippets التي تُمرَّر إلى الـ components](snippet#Passing-snippets-to-components)، يمكن تمرير الـ snippet المسمّى `failed` صراحةً بوصفه خاصية (property)...
>
> ```svelte
> <svelte:boundary {failed}>...</svelte:boundary>
> ```
>
> ...أو ضمنيًا بالتصريح عنه مباشرةً داخل الـ boundary، كما في المثال أعلاه.

### `onerror`

إذا وُفّرت الدالة (function) `onerror` فإنها تُستدعى بالوسيطين (argument) نفسيهما: `error` و`reset`. وهذا مفيد لتتبّع الخطأ عبر خدمة لتقارير الأخطاء...

```svelte
<svelte:boundary onerror={(e) => report(e)}>
	...
</svelte:boundary>
```

...أو لاستخدام `error` و`reset` خارج الـ boundary نفسه:

```svelte
<script>
	let error = $state(null);
	let reset = $state(() => {});

	function onerror(e, r) {
		error = e;
		reset = r;
	}
</script>

<svelte:boundary {onerror}>
	<FlakyComponent />
</svelte:boundary>

{#if error}
	<button onclick={() => {
		error = null;
		reset();
	}}>
		oops! try again
	</button>
{/if}
```

وإذا حدث خطأ داخل الدالة `onerror` (أو أعدتَ رمي الخطأ)، فسيعالجه الـ boundary الأب إن وُجد.

## استخدام `transformError` [#Using-transformError]

افتراضيًا لا تؤثر الـ error boundaries في الخادم (server): فإذا حدث خطأ أثناء الـ render فسيفشل الـ render كله.

ومنذ الإصدار 5.51 يمكنك التحكم في هذا السلوك للـ boundaries التي لها snippet مسمّى `failed`، وذلك باستدعاء [`render(...)`](imperative-component-api#render) مع دالة `transformError`.

> [!NOTE] إذا كنت تستخدم Svelte عبر إطار عمل (framework) مثل SvelteKit، فمن المرجح ألا تملك وصولًا مباشرًا إلى استدعاء `render(...)`؛ إذ يجب أن يضبط إطار العمل `transformError` نيابةً عنك. وسيضيف SvelteKit دعمًا لذلك قريبًا عبر الـ hook المسمّى [`handleError`](../kit/hooks#handleError).

يجب أن تُرجع الدالة `transformError` كائنًا (object) قابلًا للتحويل إلى JSON، وسيُستخدم لعمل render للـ snippet المسمّى `failed`. ويخضع هذا الكائن للـ serialization ثم يُستخدم لعمل hydrate للـ snippet في المتصفح:

```js
import { render } from 'svelte/server';
import App from './App.svelte';

const { head, body } = await render(App, {
	transformError: (error) => {
		// log the original error, with the stack trace...
		console.error(error);

		// ...and return a sanitized user-friendly error
		// to display in the `failed` snippet
		return {
			message: 'An error occurred!'
		};
	}
});
```

وإذا رمت `transformError` خطأً (أو أعادت رميه)، فسيفشل `render(...)` كله بذلك الخطأ.

> [!NOTE] قد تحتوي الأخطاء التي تحدث أثناء الـ server-side rendering على معلومات حساسة في `message` و`stack`. ننصح بحجب هذه المعلومات بدلًا من إرسالها إلى المتصفح كما هي.

وإذا كان للـ boundary معالج `onerror`، فسيُستدعى عند الـ hydration بالكائن بعد إجراء deserialize له.

كما تقبل الدالتان [`mount`](imperative-component-api#mount) و[`hydrate`](imperative-component-api#hydrate) الخيار `transformError`، وقيمته الافتراضية دالة الهوية (identity function). وكما في `render`، تحوّل هذه الدالة الخطأ الذي وقع أثناء الـ render قبل تمريره إلى الـ snippet المسمّى `failed` أو إلى معالج `onerror`.
