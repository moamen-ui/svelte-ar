---
title: svelte/action
---

يوفّر هذا الـ module أنواعًا (type) للـ [actions](use)، التي حلّت محلها [الـ attachments](@attach).

## Action

<blockquote class="tag deprecated note">

استخدم `Attachment` من `svelte/attachments` بدلًا منه. انظر [الـ attachments](/docs/svelte/@attach).

</blockquote>

الـ actions دوال (function) تُستدعى عند إنشاء العنصر (element). يمكنك استخدام هذه الواجهة (interface) لتحديد أنواع هذه الـ actions.
يعرّف المثال التالي action يعمل على عناصر `<div>` فقط،
ويقبل اختياريًا معاملًا (parameter) له قيمة افتراضية:
```ts
export const myAction: Action<HTMLDivElement, { someProperty: boolean } | undefined> = (node, param = { someProperty: true }) => {
	// ...
}
```
كلٌّ من `Action<HTMLDivElement>` و`Action<HTMLDivElement, undefined>` يدل على أن الـ action لا يقبل معاملات.

يمكنك أن تُرجع من الدالة كائنًا (object) يحوي الدالتين `update` و`destroy`، وأن تحدد أنواع السمات (attribute) والأحداث (event) الإضافية التي يتيحها.
لمزيد من التفاصيل انظر الواجهة `ActionReturn`.

<div class="ts-block">

```dts
interface Action<
	Element = HTMLElement,
	Parameter = undefined,
	Attributes extends Record<string, any> = Record<
		never,
		any
	>
> {/*…*/}
```

<div class="ts-block-property">

```dts
<Node extends Element>(
	...args: undefined extends Parameter
		? [node: Node, parameter?: Parameter]
		: [node: Node, parameter: Parameter]
): void | ActionReturn<Parameter, Attributes>;
```

<div class="ts-block-property-details"></div>
</div></div>

## ActionReturn

<blockquote class="tag deprecated note">

استخدم [الـ attachments](/docs/svelte/@attach) بدلًا منه. فهي تستطيع أن تُرجع دالة التنظيف (cleanup) مباشرةً.

</blockquote>

يمكن للـ actions أن تُرجع كائنًا (object) يحوي الخاصيتين (property) المعرّفتين في هذه الواجهة، وكلتاهما اختيارية.
- update: قد يكون للـ action معامل (parameter). تُستدعى هذه الدالة كلما تغيّر ذلك المعامل،
	مباشرةً بعد أن يطبّق Svelte التحديثات على الـ markup. كلٌّ من `ActionReturn` و`ActionReturn<undefined>`
	يعني أن الـ action لا يقبل معاملات.
- destroy: دالة تُستدعى بعد أن يعمل Svelte unmount للعنصر (element).

بالإضافة إلى ذلك، يمكنك تحديد السمات (attribute) والأحداث (event) الإضافية التي يتيحها الـ action على العنصر الذي يُطبَّق عليه.
ينطبق هذا على تعريفات TypeScript فقط، ولا أثر له وقت التشغيل (runtime).

مثال على الاستخدام:
```ts
interface Attributes {
	newprop?: string;
	'on:event': (e: CustomEvent<boolean>) => void;
}

export function myAction(node: HTMLElement, parameter: Parameter): ActionReturn<Parameter, Attributes> {
	// ...
	return {
		update: (updatedParameter) => {...},
		destroy: () => {...}
	};
}
```

<div class="ts-block">

```dts
interface ActionReturn<
	Parameter = undefined,
	Attributes extends Record<string, any> = Record<
		never,
		any
	>
> {/*…*/}
```

<div class="ts-block-property">

```dts
update?: (parameter: Parameter) => void;
```

<div class="ts-block-property-details"></div>
</div>

<div class="ts-block-property">

```dts
destroy?: () => void;
```

<div class="ts-block-property-details"></div>
</div></div>
