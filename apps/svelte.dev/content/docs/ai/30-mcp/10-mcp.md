---
title: "نظرة عامة"
---

يمكن لـ Svelte MCP server (من Model Context Protocol، أي [بروتوكول سياق النموذج](https://modelcontextprotocol.io/docs/getting-started/intro)) أن يساعد الـ agent الخاص بك على كتابة شيفرة Svelte أفضل. فهو يوفّر التوثيق المناسب، ويحلّل الشيفرة المولَّدة تحليلًا ساكنًا ليقترح إصلاحات وأفضل الممارسات.

## الإعداد [#Setup]

يختلف الإعداد بحسب نسخة الـ MCP التي تفضّلها — عن بُعد أو محلية — وبحسب الـ MCP client الذي اخترته (مثل Claude Code أو Codex CLI أو GitHub Copilot):

- [الإعداد المحلي](local-setup) باستخدام `@sveltejs/mcp`
- [الإعداد عن بُعد](remote-setup) باستخدام `https://mcp.svelte.dev/mcp`

## الاستخدام [#Usage]

إن كان الـ MCP client الخاص بك يدعم ذلك، فنوصي أيضًا باستخدام الـ prompt المسمّى [svelte-task](prompts#svelte-task) لإرشاد الـ LLM إلى أفضل طريقة لاستخدام الـ MCP server.
