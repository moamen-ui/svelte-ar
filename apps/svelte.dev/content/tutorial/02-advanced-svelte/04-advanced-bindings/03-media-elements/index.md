---
title: "عناصر الوسائط"
---

يمكنك عمل bind لخصائص (property) العنصرين (element) `<audio>` و`<video>`، مما يسهّل بناء واجهة مستخدم مخصصة للمشغّل، مثل `AudioPlayer.svelte`.

أضف أولًا العنصر `<audio>` مع الـ bindings الخاصة به، وسنستخدم الصيغة المختصرة (shorthand) مع `src` و`duration` و`paused`:

```svelte
/// file: AudioPlayer.svelte
<div class={['player', { paused }]}>
+++	<audio
		{src}
		bind:currentTime={time}
		bind:duration
		bind:paused
	></audio>+++

	<button
		class="play"
		aria-label={paused ? 'play' : 'pause'}
	></button>
```

ثم أضف معالج حدث (event handler) إلى الزر `<button>` يبدّل قيمة `paused`:

```svelte
/// file: AudioPlayer.svelte
<button
	class="play"
	aria-label={paused ? 'play' : 'pause'}
	+++onclick={() => paused = !paused}+++
></button>
```

صار لمشغّل الصوت الآن وظائفه الأساسية. لنضف إمكانية الانتقال إلى جزء معيّن من المقطع بسحب شريط التمرير. داخل معالج `pointerdown` الخاص بالشريط توجد دالة (function) باسم `seek`، وفيها نحدّث `time`:

```js
/// file: AudioPlayer.svelte
function seek(e) {
	const { left, width } = div.getBoundingClientRect();

	let p = (e.clientX - left) / width;
	if (p < 0) p = 0;
	if (p > 1) p = 1;

	+++time = p * duration;+++
}
```

وعندما ينتهي المقطع، فلنحسن صنيعًا ونعيده إلى بدايته:

```svelte
/// file: AudioPlayer.svelte
<audio
	{src}
	bind:currentTime={time}
	bind:duration
	bind:paused
+++	onended={() => {
		time = 0;
	}}+++
></audio>
```

وهذه هي المجموعة الكاملة من الـ bindings الخاصة بـ `<audio>` و`<video>`: سبعة bindings _للقراءة فقط (readonly)_...

- `duration` — المدة الكلية بالثواني
- `buffered` — مصفوفة (array) من كائنات (object) على الشكل `{start, end}`
- `seekable` — مثل السابق
- `played` — مثل السابق
- `seeking` — قيمة منطقية (boolean)
- `ended` — قيمة منطقية
- `readyState` — رقم بين 0 و4 (شاملًا الطرفين)

...وخمسة _two-way bindings_:

- `currentTime` — الموضع الحالي لرأس التشغيل بالثواني
- `playbackRate` — لتسريع التشغيل أو إبطائه (`1` هي السرعة «العادية»)
- `paused` — وهذا لا يحتاج إلى شرح
- `volume` — قيمة بين 0 و1
- `muted` — قيمة منطقية تعني كتم الصوت حين تكون true

وللفيديو أيضًا الـ bindings `videoWidth` و`videoHeight`، وهما للقراءة فقط.
