---
title: "الـ bindings في كتل each"
---

يمكنك عمل bind لخصائص (property) داخل كتلة (block) `each`.

```svelte
/// file: App.svelte
{#each todos as todo}
	<li class={{ done: todo.done }}>
		<input
			type="checkbox"
			+++bind:+++checked={todo.done}
		/>

		<input
			type="text"
			placeholder="What needs to be done?"
			+++bind:+++value={todo.text}
		/>
	</li>
{/each}
```
