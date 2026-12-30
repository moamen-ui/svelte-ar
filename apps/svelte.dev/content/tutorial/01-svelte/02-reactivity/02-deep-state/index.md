---
title: "الـ deep state"
---

كما رأينا في التمرين السابق، تتفاعل الحالة (state) مع _إعادة الإسناد (reassignment)_. لكنها تتفاعل أيضًا مع _التعديلات (mutation)_، ونسمّي هذا الـ _deep reactivity_.

اجعل `numbers` مصفوفة (array) تفاعلية (reactive):

```js
/// file: App.svelte
let numbers = +++$state([1, 2, 3, 4])+++;
```

والآن، حين نغيّر المصفوفة...

```js
/// file: App.svelte
function addNumber() {
	+++numbers[numbers.length] = numbers.length + 1;+++
}
```

...يتحدّث الـ component. أو الأفضل من ذلك أن نستدعي `push` على المصفوفة بدلًا من ذلك:

```js
/// file: App.svelte
function addNumber() {
	+++numbers.push(numbers.length + 1);+++
}
```

> [!NOTE] يُنفَّذ الـ deep reactivity باستخدام [الـ proxies](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Proxy)، ولا تؤثر التعديلات على الـ proxy في الكائن (object) الأصلي.
