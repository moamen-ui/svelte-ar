---
title: "مشاركة الشيفرة"
---

في جميع الأمثلة التي رأيناها حتى الآن، تحتوي كتلة (block) `<script>` على شيفرة تعمل عند تهيئة كل نسخة (instance) من الـ component. وهذا كل ما ستحتاج إليه في الغالبية العظمى من الـ components.

وفي حالات نادرة جدًا، ستحتاج إلى تشغيل شيفرة خارج أي نسخة بعينها من الـ component. مثال ذلك أن نعود إلى مشغّل الصوت المخصص من [تمرين سابق](media-elements)، حيث يمكنك تشغيل المقاطع الأربعة في الوقت نفسه. سيكون من الأفضل أن يؤدي تشغيل أحدها إلى إيقاف البقية.

يمكننا فعل ذلك بالتصريح عن كتلة `<script module>`. تعمل الشيفرة الموجودة داخلها مرة واحدة، عند أول تقييم للـ module، لا عند إنشاء نسخة من الـ component. ضع هذه الكتلة في أعلى `AudioPlayer.svelte` (لاحظ أنها وسم script _منفصل_):

```svelte
/// file: AudioPlayer.svelte
+++<script module>
	let current;
</script>+++
```

صار بإمكان الـ components الآن «التحدث» إلى بعضها دون أي إدارة للحالة (state):

```svelte
/// file: AudioPlayer.svelte
<audio
	src={src}
	bind:currentTime={time}
	bind:duration
	bind:paused
+++	onplay={(e) => {
		const audio = e.currentTarget;

		if (audio !== current) {
			current?.pause();
			current = audio;
		}
	}}+++
	onended={() => {
		time = 0;
	}}
/>
```
