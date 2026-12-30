---
title: "الـ bindings مع contenteditable"
---

تدعم العناصر (element) التي لها السمة (attribute) `contenteditable` الـ bindings `textContent` و`innerHTML`:

```svelte
/// file: App.svelte
<div +++bind:innerHTML={html}+++ contenteditable></div>
```
