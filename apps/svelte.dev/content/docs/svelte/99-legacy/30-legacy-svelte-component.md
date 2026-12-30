---
title: <svelte:component>
---

في الـ runes mode، يعيد `<MyComponent>` عرض نفسه إذا تغيرت قيمة `MyComponent`. انظر [دليل الـ migration إلى Svelte 5](/docs/svelte/v5-migration-guide#svelte:component-is-no-longer-necessary) للاطلاع على مثال.

أما في الـ legacy mode، فلا يحدث ذلك — ويجب أن نستخدم `<svelte:component>`، الذي يعمل destroy لنسخة الـ component (instance) ويعيد إنشاءها عندما تتغير قيمة التعبير (expression) `this` الخاص به:

```svelte
<svelte:component this={MyComponent} />
```

وإذا كانت قيمة `this` falsy، فلا يُعرض أي component.
