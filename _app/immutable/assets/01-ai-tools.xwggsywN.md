---
title: "أدوات الذكاء الاصطناعي"
---

يمكن لـ [أدوات Svelte للذكاء الاصطناعي](/docs/ai/overview) أن تساعد الـ LLM على كتابة شيفرة Svelte أفضل.

## الاستخدام [#Usage]

```sh
npx sv add ai-tools
```

## ما الذي تحصل عليه [#What-you-get]

يمكنك إضافة هذه الأدوات عبر الـ plugin الرسمي لـ Svelte، أو بوصفها أدوات منفردة.

- يضم الـ plugin الخاص بـ Svelte كل شيء (الـ MCP server والـ [skills](https://svelte.dev/docs/ai/skills) والـ subagents) ويحدّث نفسه بنفسه. وهو متاح لـ Claude Code وOpenCode وPi. ويُفعَّل في Claude Code عبر ملف `.claude/settings.json` المضمَّن في الـ commit، فتُسأل عند فتح المشروع أول مرة هل تثق بمساحة العمل، ثم يُثبَّت تلقائيًا (دون الحاجة إلى `/plugin install`).
- أدوات منفردة، للعملاء الذين لا يتوفر لهم plugin (أو حين تريد اختيار ما تضيفه بدقة):
  - إعدادات MCP للإعداد [المحلي](https://svelte.dev/docs/ai/local-setup) أو [عن بُعد](https://svelte.dev/docs/ai/remote-setup)
  - [ملف README موجّه للـ agents](https://agents.md/) يساعدك على استخدام الـ MCP server بفعالية
  - الـ [skills](https://svelte.dev/docs/ai/skills) للعملاء الذين يدعمونها
  - الـ subagents للعملاء الذين يدعمونها

## الخيارات [#Options]

### ide

العميل أو العملاء الذين تريد استخدامهم، مثل `'claude-code'` و`'cursor'` و`'gemini'` و`'opencode'` و`'pi'` و`'vscode'` و`'other'`.

```sh
npx sv add ai-tools="ide:cursor,vscode"
```

### delivery

طريقة إضافة الأدوات: `'plugin'` (الـ plugin الخاص بـ Svelte، وهو الموصى به) أو `'tools'` (أدوات منفردة). لا يُسأل عنه إلا إذا كان أحد العملاء المحددين يدعم الـ plugin.

```sh
npx sv add ai-tools="ide:claude-code+delivery:plugin"
```

### tools

الأدوات المنفردة التي تريد إضافتها عند عدم استخدام الـ plugin، مثل `'mcp'` و`'svelte-code-writer'` و`'svelte-core-bestpractices'` و`'svelte-file-editor'`.

```sh
npx sv add ai-tools="ide:cursor+delivery:tools+tools:mcp,svelte-file-editor"
```

### mcpSetup

إعداد الـ MCP الذي تريد استخدامه (`'local'` أو `'remote'`). لا صلة له إلا عند إضافة الـ MCP server بوصفه أداة منفردة.

```sh
npx sv add ai-tools="mcpSetup:local"
```

### agentsMd

هل يُضاف [ملف README موجّه للـ agents](https://agents.md/) (وهو `AGENTS.md`، أو `GEMINI.md` لـ Gemini، إضافةً إلى `.claude/CLAUDE.md` يشير إلى `AGENTS.md` في Claude Code). القيمة الافتراضية `true`. لا يُسأل عنه إذا لم يكن بين العملاء المحددين من سيحصل عليه، لأن الـ plugin الخاص بـ Svelte (Claude Code مع `delivery:plugin`، وOpenCode وPi) يغطي ذلك أصلًا.

```sh
npx sv add ai-tools="ide:cursor+agentsMd:no"
```

### optInSkills

الـ [skills](https://svelte.dev/docs/ai/skills) الاختيارية التي تريد إضافتها، مثل `'svelte-mcp-feedback'` (يبلّغ مستودع [ai-tools](https://github.com/sveltejs/ai-tools) بأخطاء Svelte التي تصحّحها، ليتمكن الـ autofixer في الـ MCP من اكتشافها). لا يُضاف منها شيء افتراضيًا. هذه الـ skills الاختيارية غير مضمَّنة في الـ plugin الخاص بـ Svelte، ولذلك يُطرح هذا السؤال لكل عميل يدعم الـ skills حتى لو اخترت الـ plugin. ويُتخطى السؤال إذا كان كل عميل محدد قادرًا أصلًا على تحميل الـ skills الاختيارية من أحد مجلدات الـ skills لديه (فمثلًا يحمّل Cursor أيضًا `.claude/skills`، ويحمّل Pi أيضًا `.agents/skills`). ولا تُكتب الـ skills إلا للعملاء الذين لا يستطيعون تحميلها بعد، فلا يضيف `sv` نسخة ثانية لعميل يرى نسخة موجودة.

```sh
npx sv add ai-tools="ide:claude-code+delivery:plugin+optInSkills:svelte-mcp-feedback"
```
