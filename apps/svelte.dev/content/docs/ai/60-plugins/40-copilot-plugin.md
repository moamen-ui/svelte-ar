---
title: GitHub Copilot CLI
---

إن [المستودع](https://github.com/sveltejs/ai-tools) مفتوح المصدر الذي يحتوي على شيفرة الـ MCP server هو أيضًا [plugin marketplace](https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/plugins-finding-installing) لـ GitHub Copilot CLI.

يتيح لك الـ marketplace تثبيت الـ plugin المسمّى `svelte`، وهو يوفّر لك الـ MCP server المحلي عبر stdio، و[الـ skills](skills) التي تعلّم الـ LLM كيف يكتب شيفرة Svelte 5 كتابة صحيحة، و agent متخصصًا في تحرير ملفات Svelte.

نوصي، إن أمكن، بأن تطلب من الـ LLM تنفيذ استدعاءات الـ MCP عبر الـ agent (يمكنك ذكر الـ agent صراحةً في رسالتك لتفويض العمل إليه) عند إنشاء ملفات `.svelte` أو الـ modules من النوع `.svelte.ts`/`.svelte.js` أو تحريرها، فهذا يوفّر السياق لأنه يعالج المهام الخاصة بـ Svelte بكفاءة أكبر.

## التثبيت [#Installation]

في VS Code، شغّل الأمر «Install plugin from source» واستخدم عنوان المستودع:

```text
https://github.com/sveltejs/ai-tools
```

يمكنك أيضًا إضافة المستودع بوصفه marketplace من Copilot CLI:

```bash
copilot plugin marketplace add sveltejs/ai-tools
```

ثم ثبّت الـ plugin الخاص بـ Svelte:

```bash
copilot plugin install svelte@ai-tools
```

ويمكنك تشغيل الأوامر نفسها من جلسة تفاعلية في Copilot CLI:

```bash
/plugin marketplace add sveltejs/ai-tools
/plugin install svelte@ai-tools
```
