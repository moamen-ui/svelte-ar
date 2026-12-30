---
title: "الـ spread props"
---

في هذا التمرين نسينا في `App.svelte` أن نمرّر الـ prop المسمّى `name` الذي يتوقعه `PackageInfo.svelte`، ما يعني أن العنصر (element) `<code>` فارغ وأن رابط npm معطّل.

كان بإمكاننا إصلاح ذلك بإضافة الـ prop...

```svelte
/// file: App.svelte
<PackageInfo
	+++name={pkg.name}+++
	version={pkg.version}
	description={pkg.description}
	website={pkg.website}
/>
```

...لكن بما أن خصائص (property) `pkg` تطابق الـ props التي يتوقعها الـ component، فيمكننا بدلًا من ذلك أن نعمل لها spread على الـ component:

```svelte
/// file: App.svelte
<PackageInfo +++{...pkg}+++ />
```

> [!NOTE] وعلى العكس، يمكنك في `PackageInfo.svelte` الحصول على كائن (object) يحتوي على كل الـ props التي مُرّرت إلى الـ component باستخدام الـ rest property...
>
> ```js
> let { name, ...stuff } = $props();
> ```
>
> ...أو بالاستغناء كليًا عن [التفكيك (destructuring)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Destructuring_assignment):
>
> ```js
> let stuff = $props();
> ```
>
> ...وفي هذه الحالة يمكنك الوصول إلى الخصائص عبر مسارات الكائن:
>
> ```js
> console.log(stuff.name, stuff.version, stuff.description, stuff.website);
> ```
