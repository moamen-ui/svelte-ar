---
title: "حقول textarea"
---

يتصرف العنصر (element) `<textarea>` في Svelte مثل حقل النص: استخدم `bind:value`:

```svelte
/// file: App.svelte
<textarea +++bind:value=+++{value}></textarea>
```

وفي حالات كهذه، حيث يتطابق الاسمان، يمكننا أيضًا استخدام صيغة مختصرة (shorthand):

```svelte
/// file: App.svelte
<textarea +++bind:value+++></textarea>
```

وينطبق ذلك على كل الـ bindings، لا على `<textarea>` وحده.
