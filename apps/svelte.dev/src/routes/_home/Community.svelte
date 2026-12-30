<script>
	import { Section } from '@sveltejs/site-kit/components';
	import { link } from '@sveltejs/site-kit/site';
</script>

<Section --max-width="200rem">
	<h2>انضم إلى مجتمعنا الودود</h2>
	<p>
		تنظّم المنظمة الشقيقة <a href="https://www.sveltesociety.dev/">Svelte Society</a> فعاليات في
		أنحاء العالم. ابحث عن فرعها القريب منك، وانضم إلينا في <a href={link('/chat')}>خادم Discord</a>.
	</p>
	<p>
		تدعم شركة <a href="https://vercel.com">Vercel</a> و<a href="https://opencollective.com/svelte">
			متبرعون لا يُحصَون
		</a>
		مشروع Svelte، ويطوّره مشرفون (maintainer) بدوام كامل وجزئي، فهو باقٍ. وهو
		<a href="https://github.com/sveltejs/svelte">برنامج حر ومفتوح المصدر</a> صادر برخصة MIT.
	</p>
</Section>

<style>
	h2,
	p {
		text-align: center;
	}

	p {
		max-width: 38em;
		margin-inline: auto;
	}
</style>
