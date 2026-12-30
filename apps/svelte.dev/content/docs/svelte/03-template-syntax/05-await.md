---
title: {#await ...}
tags: template-await
---

> [!NOTE] عند تفعيل `experimental.async`، تصبح كتل `{#await ...}` مهملة (deprecated). استخدم الـ [`await` expressions](await-expressions) بدلًا منها.

```svelte
<!--- copy: false  --->
{#await expression}...{:then name}...{:catch name}...{/await}
```

```svelte
<!--- copy: false  --->
{#await expression}...{:then name}...{/await}
```

```svelte
<!--- copy: false  --->
{#await expression then name}...{/await}
```

```svelte
<!--- copy: false  --->
{#await expression catch name}...{/await}
```

تتيح كتلة (block) await التفرّع بحسب الحالات (state) الثلاث الممكنة لـ [`Promise`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise): قيد الانتظار (pending)، أو الاكتمال (fulfilled)، أو الفشل (rejected).

```svelte
{#await promise}
	<!-- promise is pending -->
	<p>waiting for the promise to resolve...</p>
{:then value}
	<!-- promise was fulfilled or not a Promise -->
	<p>The value is {value}</p>
{:catch error}
	<!-- promise was rejected -->
	<p>Something went wrong: {error.message}</p>
{/await}
```

> [!NOTE] أثناء الـ server-side rendering، لا يُعرض سوى فرع الانتظار.
>
> وإذا لم يكن التعبير (expression) المُمرَّر `Promise`، فلن يُعرض سوى الفرع `:then`، بما في ذلك أثناء الـ server-side rendering.

يمكن حذف الكتلة `catch` إذا لم تكن بحاجة إلى عرض أي شيء عندما يفشل الـ promise (أو عندما لا يكون حدوث خطأ ممكنًا).

```svelte
{#await promise}
	<!-- promise is pending -->
	<p>waiting for the promise to resolve...</p>
{:then value}
	<!-- promise was fulfilled -->
	<p>The value is {value}</p>
{/await}
```

وإذا لم تكن تهتم بحالة الانتظار، فيمكنك أيضًا حذف الكتلة الأولى.

```svelte
{#await promise then value}
	<p>The value is {value}</p>
{/await}
```

وبالمثل، إذا أردت عرض حالة الخطأ فقط، فيمكنك حذف الكتلة `then`.

```svelte
{#await promise catch error}
	<p>The error is {error}</p>
{/await}
```

> [!NOTE] يمكنك استخدام `#await` مع [`import(...)`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/import) لعرض الـ components بـ lazy loading:
>
> ```svelte
> {#await import('./Component.svelte') then { default: Component }}
> 	<Component />
> {/await}
> ```
