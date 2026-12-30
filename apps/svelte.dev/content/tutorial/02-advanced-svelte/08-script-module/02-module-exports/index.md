---
title: "الـ exports"
---

كل ما يُصدَّر من كتلة (block) script من النوع `module` يصبح export من الـ module نفسه. لنصدّر دالة (function) باسم `pauseAll`:

```svelte
/// file: AudioPlayer.svelte
<script module>
	let current;

+++	export function pauseAll() {
		current?.pause();
	}+++
</script>
```

يمكننا الآن استيراد الدالة `pauseAll` في `App.svelte`...

```svelte
/// file: App.svelte
<script>
	import AudioPlayer, +++{ pauseAll }+++ from './AudioPlayer.svelte';
	import { tracks } from './tracks.js';
</script>
```

...واستخدامها في معالج حدث (event handler):

```svelte
/// file: App.svelte
<div class="centered">
	{#each tracks as track}
		<AudioPlayer {...track} />
	{/each}

+++	<button onclick={pauseAll}>
		pause all
	</button>+++
</div>
```

> [!NOTE] لا يمكن أن يكون لديك default export، لأن الـ component _هو_ الـ default export.
