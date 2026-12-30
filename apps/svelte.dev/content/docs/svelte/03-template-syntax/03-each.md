---
title: {#each ...}
tags: template-each
---

```svelte
<!--- copy: false  --->
{#each expression as name}...{/each}
```

```svelte
<!--- copy: false  --->
{#each expression as name, index}...{/each}
```

يمكن التكرار على القيم باستخدام كتلة (block) each. وقد تكون هذه القيم مصفوفات (array)، أو كائنات (object) شبيهة بالمصفوفات (أي كل ما له خاصية (property) `length`)، أو iterables مثل `Map` و`Set`. (داخليًا تُحوَّل إلى مصفوفات بالدالة [`Array.from`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/from).)

وإذا كانت القيمة `null` أو `undefined`، فتُعامل معاملة المصفوفة الفارغة (وهذا يؤدي إلى عرض [كتل else](#Else-blocks) حيثما وُجدت).

```svelte
<h1>Shopping list</h1>
<ul>
	{#each items as item}
		<li>{item.name} x {item.qty}</li>
	{/each}
</ul>
```

يمكن لكتلة each أيضًا أن تحدّد _فهرسًا_ (index)، وهو يعادل الوسيط (argument) الثاني في الـ callback الخاص بـ `array.map(...)`:

```svelte
{#each items as item, i}
	<li>{i + 1}: {item.name} x {item.qty}</li>
{/each}
```

## كتل each ذات المفتاح [#Keyed-each-blocks]

```svelte
<!--- copy: false  --->
{#each expression as name (key)}...{/each}
```

```svelte
<!--- copy: false  --->
{#each expression as name, index (key)}...{/each}
```

إذا وُفّر تعبير (expression) _مفتاح_ — ويجب أن يحدد كل عنصر في القائمة تحديدًا فريدًا — فسيستخدمه Svelte لتحديث القائمة بذكاء عند تغيّر البيانات، فيُدرج العناصر وينقلها ويحذفها، بدلًا من إضافة العناصر أو إزالتها في النهاية وتحديث الحالة (state) في المنتصف.

يمكن أن يكون المفتاح (key) أي كائن (object)، لكن يُوصى باستخدام السلاسل النصية (string) والأرقام لأنها تُبقي هوية العنصر ثابتة حتى لو تغيّرت الكائنات نفسها.

```svelte
{#each items as item (item.id)}
	<li>{item.name} x {item.qty}</li>
{/each}

<!-- or with additional index value -->
{#each items as item, i (item.id)}
	<li>{i + 1}: {item.name} x {item.qty}</li>
{/each}
```

يمكنك استخدام التفكيك (destructuring) وأنماط (pattern) الـ rest بحرية داخل كتل (block) each.

```svelte
{#each items as { id, name, qty }, i (id)}
	<li>{i + 1}: {name} x {qty}</li>
{/each}

{#each objects as { id, ...rest }}
	<li><span>{id}</span><MyComponent {...rest} /></li>
{/each}

{#each items as [id, ...rest]}
	<li><span>{id}</span><MyComponent values={rest} /></li>
{/each}
```

## كتل each بلا عنصر [#Each-blocks-without-an-item]

```svelte
<!--- copy: false  --->
{#each expression}...{/each}
```

```svelte
<!--- copy: false  --->
{#each expression, index}...{/each}
```

إذا أردت فقط عرض شيء ما `n` مرة، فيمكنك حذف الجزء `as`:

<!-- codeblock:start {"title":"Chess board"} -->
```svelte
<!--- file: App.svelte --->
<div class="chess-board">
	{#each { length: 8 }, rank}
		{#each { length: 8 }, file}
			<div class={{ black: (rank + file) % 2 === 1 }}></div>
		{/each}
	{/each}
</div>

<style>
	.chess-board {
		display: grid;
		grid-template-columns: repeat(8, 1fr);
		grid-template-rows: repeat(8, 1fr);
		border: 1px solid black;
		aspect-ratio: 1;

		.black {
			background: black;
		}
	}
</style>
```
<!-- codeblock:end -->

## كتل else [#Else-blocks]

```svelte
<!--- copy: false  --->
{#each expression as name}...{:else}...{/each}
```

يمكن أيضًا أن تحتوي كتلة (block) each على جملة `{:else}`، وتُعرض هذه الجملة إذا كانت القائمة فارغة.

```svelte
{#each todos as todo}
	<p>{todo.text}</p>
{:else}
	<p>No tasks today!</p>
{/each}
```
