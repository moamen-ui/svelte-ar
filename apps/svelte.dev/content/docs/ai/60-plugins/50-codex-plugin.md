---
title: Codex CLI
---

إن [المستودع](https://github.com/sveltejs/ai-tools) مفتوح المصدر الذي يحتوي على شيفرة الـ MCP server هو أيضًا [plugin marketplace](https://developers.openai.com/codex/plugins) لـ Codex CLI.

يتيح لك الـ marketplace تثبيت الـ plugin المسمّى `svelte`، وهو يوفّر لك الـ MCP server المحلي عبر stdio، و[الـ skills](skills) التي تعلّم الـ LLM كيف يكتب شيفرة Svelte 5 كتابة صحيحة، و agent متخصصًا في تحرير ملفات Svelte.

نوصي، إن أمكن، بأن تطلب من الـ LLM تنفيذ استدعاءات الـ MCP عبر الـ agent (يمكنك ذكر الـ agent صراحةً في رسالتك لتفويض العمل إليه) عند إنشاء ملفات `.svelte` أو الـ modules من النوع `.svelte.ts`/`.svelte.js` أو تحريرها، فهذا يوفّر السياق لأنه يعالج المهام الخاصة بـ Svelte بكفاءة أكبر.

## التثبيت [#Installation]

أضف المستودع بوصفه marketplace من Codex CLI:

```bash
codex plugin marketplace add sveltejs/ai-tools
```

ثم افتح دليل الـ plugins من جلسة تفاعلية في Codex CLI:

```bash
codex
/plugins
```

اختر الـ marketplace الخاص بـ Svelte، ثم حدّد الـ plugin المسمّى `svelte` وثبّته.

يستطيع Codex قراءة ملف الـ marketplace المسمّى `.claude-plugin/marketplace.json` في المستودع، وهو متوافق مع الصيغة القديمة، لذا يصلح مصدر الـ marketplace نفسه لكل من Claude Code وCodex CLI.
