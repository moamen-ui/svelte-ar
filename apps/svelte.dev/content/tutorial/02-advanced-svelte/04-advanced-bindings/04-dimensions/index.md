---
title: "الأبعاد"
---

يمكنك إضافة الـ bindings المسمّاة `clientWidth` و`clientHeight` و`offsetWidth` و`offsetHeight` إلى أي عنصر (element)، وسيحدّث Svelte القيم المرتبطة باستخدام [`ResizeObserver`](https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserver):

```svelte
/// file: App.svelte
<div +++bind:clientWidth={w} bind:clientHeight={h}+++>
	<span style="font-size: {size}px" contenteditable>edit this text</span>
	<span class="size">{w} x {h}px</span>
</div>
```

هذه الـ bindings للقراءة فقط، أي أن تغيير قيمتي `w` و`h` لن يؤثر في العنصر.

> [!NOTE] العناصر ذات `display: inline` ليس لها عرض ولا ارتفاع (باستثناء العناصر ذات الأبعاد «الجوهرية»، مثل `<img>` و`<canvas>`)، ولا يمكن مراقبتها بـ `ResizeObserver`. ستحتاج إلى تغيير نمط `display` لهذه العناصر إلى قيمة أخرى مثل `inline-block`.
