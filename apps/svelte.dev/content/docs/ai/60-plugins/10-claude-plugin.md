---
title: Claude Code
---

[المستودع](https://github.com/sveltejs/ai-tools) المفتوح المصدر الذي يحوي شيفرة الـ MCP server هو أيضًا [plugin marketplace](https://code.claude.com/docs/en/discover-plugins) لـ Claude Code.

يتيح لك الـ marketplace تثبيت الـ plugin المسمّى `svelte`، وهو يمنحك الـ MCP server المحلي من نوع stdio، و[الـ skills](skills) تعلّم الـ LLM كيف يكتب شيفرة Svelte 5 كتابة صحيحة، وagent متخصصًا في تعديل ملفات Svelte.

وإن أمكن، نوصي بأن تطلب من الـ LLM تنفيذ استدعاءات الـ MCP عبر هذا الـ agent (يمكنك أن تذكره صراحةً في رسالتك لتفوّض إليه العمل) عند إنشاء ملفات `.svelte` أو modules من `.svelte.ts`/`.svelte.js` أو تعديلها — فهذا يوفّر السياق لأنه يعالج المهام الخاصة بـ Svelte بكفاءة أكبر.

## التثبيت [#Installation]

لإضافة المستودع بوصفه marketplace، شغّل Claude Code واكتب ما يلي:

```bash
/plugin marketplace add sveltejs/ai-tools
```

ثم ثبّت الـ Svelte plugin:

```bash
/plugin install svelte
```
