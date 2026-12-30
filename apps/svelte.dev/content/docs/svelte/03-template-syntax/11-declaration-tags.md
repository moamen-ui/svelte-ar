---
title: {let/const ...}
---

تعرّف الـ declaration tags متغيرات (variable) محلية داخل الـ markup باستخدام `const` أو `let`:

<!-- codeblock:start {"title":"Declaration tags"} -->
```svelte
<!--- file: App.svelte --->
<script>
	let boxes = [{ width: 10, height: 10 }, { width: 15, height: 15 }];
</script>

{#each boxes as box}
	{const area = box.width * box.height}
	{const label = `${box.width} × ${box.height} = ${area}`}

	<p>{label}</p>
{/each}
```
<!-- codeblock:end -->

> [!NOTE] الـ declaration tags متاحة منذ Svelte 5.56.

> [!NOTE] تُعدّ صياغة [`{@const ...}`](@const) قديمة (legacy) — استخدم الـ declaration tags بدلًا منها.

وعندما تريد أن تكون القيم تفاعلية (reactive)، يمكنك استخدام `$state` و`$derived`:

<!-- codeblock:start {"title":"Reactive declaration tags"} -->
```svelte
<!--- file: App.svelte --->
<script>
	let user = $state({ name: 'Svelte' });
	let editing = $state(false);
</script>

<p>Hello {user.name}</p>
<button onclick={() => editing = true}>edit name</button>

{#if editing}
	{let name = $state(user.name)}
	{const greeting = $derived(`Hello ${name}`)}

	<hr>
	<input bind:value={name} />
	<p>{greeting}</p>

	<button onclick={() => {
		user.name = name;
		editing = false;
	}}>save</button>
{/if}
```
<!-- codeblock:end -->

يمكن استخدام الـ declaration tags في أي موضع داخل الـ component. ويمكنها الإشارة إلى قيم مصرّح عنها خارجها (مثل الوسم `<script>` أو كتل `{#each ...}`)، وهي «مرئية» لكل ما يقع في النطاق المعجمي (lexical scope) نفسه، أي العناصر الشقيقة (sibling) وأبناء تلك العناصر:

<!-- codeblock:start {"title":"Declaration tag scope"} -->
```svelte
<!--- file: App.svelte --->
{const hello = 'hello'}
{hello} <!-- 'hello' -->
<div>
	{const hello = 'hi'}
	{hello} <!-- 'hi' -->
	<div>
		{hello} <!-- 'hi' -->
	</div>
</div>
{hello} <!-- 'hello' -->
```
<!-- codeblock:end -->

> [!NOTE] ولأن الـ declaration tags تعمل قبل عرض بقية الكتلة، يمكنك وضعها بعد التعبيرات (expression) التي تستخدمها (مع أن الأفضل ألا تفعل ذلك حفاظًا على وضوح الشيفرة).
