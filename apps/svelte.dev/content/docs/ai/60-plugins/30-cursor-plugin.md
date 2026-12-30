---
title: Cursor
---

يملك Cursor [نظام plugins](https://cursor.com/docs/plugins) يمكنه تجميع rules وskills وagents وأوامر وMCP servers وhooks.

يمنحك Svelte plugin الـ Svelte MCP server المحلي من نوع stdio، و[الـ skills](skills) خاصة بـ Cursor، وrule مفعّل دائمًا يخبر النموذج كيف يستخدم أدوات Svelte MCP استخدامًا صحيحًا، والـ subagent المسمّى `svelte-file-editor` للعمل على ملفات `.svelte` وmodules من `.svelte.ts`/`.svelte.js`. والشيفرة المصدرية متاحة في مستودع [`sveltejs/ai-tools`](https://github.com/sveltejs/ai-tools/tree/main/plugins/cursor/svelte).

## التثبيت [#Installation]

ثبّت الـ plugin من [Cursor Marketplace](https://cursor.com/marketplace/svelte) بالأمر التالي:

```
/add-plugin svelte
```

يمكن تثبيت الـ plugins للمشروع الحالي أو على مستوى المستخدم.

بعد التثبيت، يكتشف Cursor أجزاء الـ plugin تلقائيًا:

- يُضاف الـ Svelte MCP server من ملف `.mcp.json` الخاص بالـ plugin
- تظهر الـ rules والـ skills في صفحة الـ rules في Cursor
- يصبح الـ agent المسمّى `svelte-file-editor` متاحًا في المحادثة

> [!NOTE] لا يدعم Cursor CLI الـ plugins بعد. والدعم في [Cloud Agents](https://cursor.com/docs/cloud-agent) مقتصر على الـ MCP servers.
